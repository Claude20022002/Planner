// Rôle : déposer les supports un par un et décider quels fichiers restent à reprendre.
import { cleRefusDepot, reponsePerdue } from '../../classes/depot';

export const DELAI_ARRET_MS = 10_000;

export const creerLot = (fichiers, section, titre) => ({
  lignes: fichiers.map((fichier, cle) => ({ cle, nom: fichier.nom, fichier, etat: 'attente' })),
  section,
  titre,
  etat: 'pret',
});

const prochain = (lot) => lot.lignes.some((ligne) => ligne.etat === 'attente');

export const peutReprendre = (lot) =>
  lot.etat === 'pause' && prochain(lot) && !lot.lignes.some((ligne) => ligne.idAMasquer);

const classerErreur = (erreur) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  if (erreur?.name === 'BrouillonNonMasque') {
    return { etat: 'aVerifier', raison: 'masqueEchoue', idAMasquer: erreur.id_support };
  }
  if (erreur?.name === 'AbortError') return { etat: 'aVerifier', raison: 'arretEnvoi' };
  if ([408, 429, 503].includes(statut)) return { etat: 'attente', raison: `refus${statut}`, message: erreur.messageServeur };
  if (erreur?.code === 'LECTURE') return { etat: 'refuse', raison: 'fichierIllisible' };
  if (erreur?.code === 'CONFIG_HTTP') return { etat: 'attente', raison: 'depotBloque' };
  if ([400, 413, 415].includes(statut)) return { etat: 'refuse', raison: cleRefusDepot(erreur, 'fichier'), message: erreur.messageServeur };
  if (reponsePerdue(erreur) || !statut) return { etat: 'aVerifier', raison: 'envoiIncertain' };
  return { etat: 'attente', raison: 'depotBloque', message: erreur.messageServeur };
};

export const remplacerLigne = (lot, cle, suite) => ({
  ...lot,
  lignes: lot.lignes.map((ligne) => ligne.cle === cle ? { ...ligne, ...suite } : ligne),
});

/** Les lignes incertaines gardent leur état même après une relecture de la classe. */
export const executerLot = async (lot, { deposer, relire, liberer, modifier, signal, publier, laisserReagir }) => {
  let courant = { ...lot, publier, etat: 'envoi', pause: null };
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
      const support = await deposer(ligne.fichier, {
        idSection: courant.section, publier, signal,
        surProgression: (progression) => avancer({ progression }),
      });
      const section = courant.section ?? support?.id_section;
      if (!support?.id_support || section == null) throw new Error('Réponse de dépôt incomplète');
      courant = { ...courant, section };
      liberer(ligne.fichier.uri);
      avancer({ etat: publier ? 'publie' : 'brouillon', fichier: null });
    } catch (erreur) {
      const suite = classerErreur(erreur);
      if (suite.etat === 'refuse' || suite.idAMasquer) {
        liberer(ligne.fichier.uri);
        suite.fichier = null;
      }
      if (suite.idAMasquer && courant.section == null && erreur.id_section != null) courant = { ...courant, section: erreur.id_section };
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
