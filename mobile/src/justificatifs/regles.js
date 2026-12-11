// Rôle : règles pures du justificatif (cases, plafond, motif, refus, envoi). Aucun accès réseau.

export const PLAFOND = 30;
export const TAILLE_MAX = 5 * 1024 * 1024;

const PAR_CODE = {
  PDF_ACTIF: 'pdfActif',
  DELAI_DEPASSE: 'delai',
  ABSENCE_NON_JUSTIFIABLE: 'nonJustifiable',
  SEANCES_INVALIDES: 'seances',
  SEANCES_TROP_NOMBREUSES: 'plafond',
  PERIODE_INVALIDE: 'periode',
  DATE_INVALIDE: 'periode',
  ABSENCE_DEJA_JUSTIFIEE: 'deja',
  TROP_DE_DEPOTS: 'tropDepots',
  DEJA_TRAITE: 'dejaTraite',
  ABSENCE_INTROUVABLE: 'absenceIntrouvable',
  JUSTIFICATIF_INTROUVABLE: 'justificatifIntrouvable',
  DROIT_REQUIS: 'droit',
};

/** Une absence se coche seulement si le serveur autorise le dépôt. */
export const cochable = (absence) => Boolean(absence?.peut_deposer);

/** Ajoute ou retire une absence. Une absence non déposable et la 31e ne bougent pas. */
export const ajouterSelection = (ids, id, absence) => {
  const liste = Array.isArray(ids) ? ids : [];
  if (!cochable(absence) || !Number.isInteger(id) || id <= 0) return liste;
  if (liste.includes(id)) return liste.filter((courant) => courant !== id);
  if (liste.length >= PLAFOND) return liste;
  return [...liste, id];
};

/** « 12,13 » ou un tableau : entiers positifs, sans doublon. */
export const idsDe = (valeur) => {
  const brut = Array.isArray(valeur) ? valeur.join(',') : String(valeur ?? '');
  const ids = [];
  for (const morceau of brut.split(',')) {
    const id = Number(morceau);
    if (Number.isInteger(id) && id > 0 && !ids.includes(id)) ids.push(id);
  }
  return ids;
};

/** Le motif n'est montré que pour une absence refusée, et seulement s'il est rendu. */
export const motifAffiche = (absence) => (
  absence?.etat === 'refusee' && absence.motif_refus ? String(absence.motif_refus) : ''
);

/** 404 sans code : la fonction n'est pas ouverte. Un 404 avec code est un autre refus. */
export const fonctionEteinte = (erreur) => Number(erreur?.statut) === 404 && !erreur?.code;

/** L'écran ne relance pas une fonction éteinte. */
export const peutReessayer = (eteinte) => eteinte !== true;

export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Raison qui désactive Envoyer, ou null. Hors connexion d'abord :
 * le choix et le fichier restent, rien ne part.
 */
export const envoiBloque = ({ ids, fichier, coupe }) => {
  if (coupe) return 'horsLigne';
  const liste = Array.isArray(ids) ? ids : [];
  if (liste.length > PLAFOND) return 'plafond';
  if (!liste.length) return 'choix';
  if (!fichier?.uri) return 'fichier';
  if (Number(fichier.octets) > TAILLE_MAX) return 'taille';
  return null;
};

/** Clé de phrase pour un refus. Le français de la phrase est celui du serveur. */
export const cleErreur = (erreur) => {
  if (fonctionEteinte(erreur)) return 'eteinte';
  if (erreur?.code && PAR_CODE[erreur.code]) return PAR_CODE[erreur.code];
  if (erreur?.statut === 413) return 'taille';
  if (erreur?.statut === 415) return 'type';
  if (erreur?.statut === 429) return 'heure';
  if (erreur?.statut === 400 && erreur?.message === 'Fichier vide') return 'videFichier';
  if (erreur?.statut === 400) return 'contenu';
  if (erreur?.code === 'RESEAU' || erreur?.statut === 0) return 'horsLigne';
  return 'refus';
};

export const poidsDe = (octets, langue) => {
  const en = String(langue || '').startsWith('en');
  const uniteKo = en ? 'KB' : 'Ko';
  const uniteMo = en ? 'MB' : 'Mo';
  const n = Number(octets) || 0;
  if (n >= 1048576) {
    const sep = en ? '.' : ',';
    return `${(n / 1048576).toFixed(1).replace('.', sep)} ${uniteMo}`;
  }
  if (!n) return `0 ${uniteKo}`;
  return `${Math.max(1, Math.round(n / 1024))} ${uniteKo}`;
};
