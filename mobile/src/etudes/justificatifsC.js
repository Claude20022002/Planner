// Rôle : compléments de la version C pour les absences (tuile, diagrammes, hors connexion).
// La logique du dépôt est celle de main (mobile/src/justificatifs/).
import { ErreurApi } from '../api/client';
import { lireAbsences, mesDepots } from '../justificatifs/api';
import { SEANCES_MAX, TAILLE_MAX_OCTETS, fonctionFermee } from '../justificatifs/regles';
import { textesEtudes } from './textes';

const SUPPLEMENT = {
  fr: {
    titre: 'Absences',
    parCours: 'Par cours',
    parSemaine: 'Par semaine',
    seance: 'Séance',
    listeHorsLigne: 'Pas de connexion. Vos absences s’afficheront dès votre retour en ligne.',
    traite: 'Justificatif examiné',
    fichier: 'Choisissez une photo ou un PDF.',
  },
  en: {
    titre: 'Absences',
    parCours: 'By course',
    parSemaine: 'By week',
    seance: 'Class',
    listeHorsLigne: 'No connection. Your absences will appear when you are back online.',
    traite: 'Absence note reviewed',
    fichier: 'Choose a photo or a PDF.',
  },
};

/** Phrases que la version C ajoute aux clés de main. Français ou anglais. */
export const supplementJustificatifs = (langue) => (
  String(langue || '').startsWith('en') ? SUPPLEMENT.en : SUPPLEMENT.fr
);

/**
 * Phrases de l'écran C : le vocabulaire des absences vient de `textes.js`,
 * le dépôt (photo, PDF, retrait) reste sur les clés de main.
 */
export const phrasesEcran = (t, langue) => {
  const plus = supplementJustificatifs(langue);
  const abs = textesEtudes(langue).absences;
  return {
    ...plus,
    titre: abs.titre,
    listeHorsLigne: abs.listeHorsLigne,
    traite: abs.traite,
    envoye: abs.envoye,
    eteinte: abs.eteinte,
    chargement: abs.chargement,
    echec: abs.echec,
    reessayer: t('app.justificatifs.reessayer'),
    horsLigne: abs.horsLigneDepot,
    vide: abs.vide,
    joindre: abs.deposer,
    envoyer: t('app.justificatifs.depot.envoyer'),
    prendre: t('app.justificatifs.depot.photo'),
    choisirPhoto: t('app.justificatifs.depot.galerie'),
    choisirPdf: t('app.justificatifs.depot.pdf'),
    retirer: t('app.justificatifs.retirer'),
    garder: t('app.justificatifs.garder'),
    retirerConfirme: t('app.justificatifs.confirmerRetrait'),
    mesDepots: t('app.justificatifs.mesJustificatifs'),
    aucunDepot: abs.aucunDepot,
    enAttente: abs.enAttente,
    choix: t('app.justificatifs.aucuneChoisie'),
    plafond: t('app.justificatifs.erreurs.seancesInvalides'),
    taille: t('app.justificatifs.erreurs.tropLourd'),
    etats: abs.etats,
  };
};

/** Le motif n'est montré que pour une absence refusée, et seulement s'il est rendu. */
export const motifAffiche = (absence) => (
  absence?.etat === 'refusee' && absence.motif_refus ? String(absence.motif_refus) : ''
);

/** L'écran ne relance pas une fonction éteinte. */
export const peutReessayer = (eteinte) => eteinte !== true;

/** Vrai quand le téléphone dit qu'il n'y a pas de réseau. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Raison qui désactive Envoyer, ou null. Hors connexion d'abord :
 * le choix et le fichier restent, rien ne part.
 */
export const envoiBloque = ({ ids, fichier, coupe }) => {
  if (coupe) return 'horsLigne';
  const liste = Array.isArray(ids) ? ids : [];
  if (liste.length > SEANCES_MAX) return 'plafond';
  if (!liste.length) return 'choix';
  if (!fichier?.uri) return 'fichier';
  if (Number(fichier.octets) > TAILLE_MAX_OCTETS) return 'taille';
  return null;
};

/** Vrai si toutes ces absences ont déjà un justificatif déposé : l'envoi est arrivé, même arrêté. */
export const depotRecu = (absences, ids) => ids.length > 0 && ids.every((id) => (absences || []).some(
  (absence) => Number(absence.id_affectation) === id && (absence.etat === 'en_attente' || absence.etat === 'justifiee')
));

/**
 * Tout ce que l'écran montre : { depotOuvert, absences, depots }. Si l'école éteint le dépôt entre les
 * deux lectures, les absences sont relues : elles restent lisibles, sans le dépôt.
 */
export const lireEcranAbsences = async (periode) => {
  const lu = await lireAbsences(periode);
  if (!lu.depotOuvert) return { ...lu, depots: [] };
  try {
    return { ...lu, depots: await mesDepots() };
  } catch (erreur) {
    if (!fonctionFermee(erreur)) throw erreur;
  }
  const relu = await lireAbsences(periode);
  if (relu.depotOuvert) throw new ErreurApi(503, 'Dépôt en cours de changement', 'DEPOT_INSTABLE');
  return { ...relu, depots: [] };
};

/**
 * Une seule lecture pour la tuile. 404 sans code : la tuile disparaît.
 * Tout autre résultat la laisse. Aucun second essai.
 */
export const sonderAbsences = async () => {
  try {
    await lireAbsences();
    return true;
  } catch (erreur) {
    return !fonctionFermee(erreur);
  }
};
