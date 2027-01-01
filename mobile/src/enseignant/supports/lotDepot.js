// Rôle : déposer les supports d'un lot (fichiers et liens) un par un, puis leur descriptif, et décider lesquels restent à reprendre.
import { cleRefusDepot, reponsePerdue } from '../../classes/depot';

export const DELAI_ARRET_MS = 10_000;
export const DESCRIPTIF_MAX = 300;

/** Un lot vide, pour la section de départ ; `null` : la première de la classe, ou « Général ». */
export const creerLot = (section = null, titre) => ({ lignes: [], suivante: 0, section, titre, etat: 'pret', pause: null });

const ajouter = (lot, nouvelles) => ({
  ...lot,
  lignes: [...lot.lignes, ...nouvelles.map((ligne, i) => ({ description: '', ...ligne, cle: lot.suivante + i, etat: 'attente' }))],
  suivante: lot.suivante + nouvelles.length,
});

export const ajouterFichiers = (lot, fichiers) => ajouter(lot, fichiers.map((fichier) => ({ nom: fichier.nom, fichier })));
export const ajouterLien = (lot, lien) => ajouter(lot, [{ nom: lien.titre || lien.url, lien }]);

const prochain = (lot) => lot.lignes.some((ligne) => ligne.etat === 'attente');

export const peutReprendre = (lot) =>
  lot.etat === 'pause' && prochain(lot) && !lot.lignes.some((ligne) => ligne.idAMasquer);

/** Tout est arrivé, descriptifs compris : l'écran de dépôt peut se fermer. */
export const toutDepose = (lot) =>
  lot.etat === 'termine' && lot.lignes.length > 0 && lot.lignes.every((ligne) => ['publie', 'brouillon'].includes(ligne.etat) && !ligne.idADecrire);

const classerErreur = (erreur, genre) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  if (erreur?.name === 'BrouillonNonMasque') {
    return { etat: 'aVerifier', raison: 'masqueEchoue', idAMasquer: erreur.id_support };
  }
  if (erreur?.name === 'AbortError') return { etat: 'aVerifier', raison: 'arretEnvoi' };
  if ([408, 429, 503].includes(statut)) return { etat: 'attente', raison: `refus${statut}`, message: erreur.messageServeur };
  if (erreur?.code === 'LECTURE') return { etat: 'refuse', raison: 'fichierIllisible' };
  if (erreur?.code === 'CONFIG_HTTP') return { etat: 'attente', raison: 'depotBloque' };
  if ([400, 413, 415].includes(statut)) return { etat: 'refuse', raison: cleRefusDepot(erreur, genre), message: erreur.messageServeur };
  if (reponsePerdue(erreur) || !statut) return { etat: 'aVerifier', raison: genre === 'lien' ? 'lienIncertain' : 'envoiIncertain' };
  return { etat: 'attente', raison: 'depotBloque', message: erreur.messageServeur };
};

export const remplacerLigne = (lot, cle, suite) => ({
  ...lot,
  lignes: lot.lignes.map((ligne) => ligne.cle === cle ? { ...ligne, ...suite } : ligne),
});

/** Un lien refusé puis corrigé attend de nouveau son tour. */
export const corrigerLien = (lot, cle, lien) => ({
  ...remplacerLigne(lot, cle, { lien, nom: lien.titre || lien.url, etat: 'attente', raison: null, message: null }),
  etat: lot.etat === 'pret' ? 'pret' : 'pause',
});

/** Ce que devient une ligne quand son descriptif n'est pas passé : le support, lui, est déposé. */
export const descriptifRefuse = (id, erreur) => ({
  idADecrire: id, raison: 'descriptifEchoue', message: Number(erreur?.statut ?? erreur?.status) === 400 ? erreur.messageServeur ?? null : null,
});

/** Les lignes incertaines gardent leur état même après une relecture de la classe. `deposer` reçoit la ligne, `decrire` l'identifiant reçu et le texte. */
export const executerLot = async (lot, { deposer, decrire, relire, liberer, modifier, signal, publier, laisserReagir }) => {
  let courant = { ...lot, publier, etat: 'envoi', pause: null };
  const relacher = ({ fichier }) => { if (fichier) liberer(fichier.uri); };
  modifier(courant);
  for (const ligne of lot.lignes) {
    if (ligne.etat !== 'attente') continue;
    if (signal.aborted) {
      courant = { ...courant, pause: 'arretLot' };
      break;
    }
    const avancer = (suite) => {
      courant = remplacerLigne(courant, ligne.cle, suite);
      modifier(courant);
    };
    avancer({ etat: 'envoi', raison: null, message: null, progression: 0 });
    try {
      const support = await deposer(ligne, {
        idSection: courant.section, publier, signal,
        surProgression: (progression) => avancer({ progression }),
      });
      const section = courant.section ?? support?.id_section;
      if (!support?.id_support || section == null) throw new Error('Réponse de dépôt incomplète');
      courant = { ...courant, section };
      relacher(ligne);
      const arrive = { etat: publier ? 'publie' : 'brouillon', fichier: null };
      const refus = ligne.description ? await decrire(support.id_support, ligne.description).then(() => null, (e) => descriptifRefuse(support.id_support, e)) : null;
      avancer({ ...arrive, ...refus });
    } catch (erreur) {
      const suite = classerErreur(erreur, ligne.lien ? 'lien' : 'fichier');
      if (suite.etat === 'refuse' || suite.idAMasquer) {
        relacher(ligne);
        suite.fichier = null;
      }
      if (suite.idAMasquer && courant.section == null && erreur.id_section != null) courant = { ...courant, section: erreur.id_section };
      // Masqué plus tard à la main, ce support garde son descriptif à envoyer
      if (suite.idAMasquer && ligne.description) suite.idADecrire = suite.idAMasquer;
      avancer(suite);
      if (suite.etat !== 'refuse') {
        courant = { ...courant, pause: suite.etat === 'attente' ? 'pauseLot' : null, etat: 'pause' };
        break;
      }
    }
    if (prochain(courant)) await laisserReagir?.();
  }
  courant = {
    ...courant,
    etat: courant.etat === 'pause' || prochain(courant) ? 'pause' : 'termine',
  };
  modifier(courant);
  if (!courant.lignes.every((ligne) => ligne.etat === 'attente' || ligne.etat === 'refuse')) relire();
  return courant;
};
