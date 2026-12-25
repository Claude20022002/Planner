/**
 * Règles et phrases des justificatifs d'absence sur le site (VSC-03a, lot 3). Logique pure, sans écran :
 * le serveur décide de tout (délais, droits, type du fichier) ; ici on ne fait qu'afficher, garder la
 * saisie après un refus et choisir la clé de traduction d'une erreur. Jamais un code HTTP à l'écran.
 */

export const TAILLE_MAX_OCTETS = 5 * 1024 * 1024;
export const SEANCES_MAX = 30;
export const MOTIF_MAX = 300;
export const TYPES_ACCEPTES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

/** État d'une absence → icône (nom, choisi par le composant), couleur, clé de texte. Jamais la couleur seule (RI-03). */
export const ETATS = {
  a_justifier: { icone: 'aJustifier', couleur: 'warning' },
  en_attente: { icone: 'enAttente', couleur: 'info' },
  justifiee: { icone: 'justifiee', couleur: 'success' },
  refusee: { icone: 'refusee', couleur: 'error' },
  delai_depasse: { icone: 'delaiDepasse', couleur: 'default' },
};

/** Un état inconnu du site (serveur plus récent) s'affiche comme « à justifier » plutôt que de casser la liste. */
export const etatDe = (absence) => ETATS[absence?.etat] ?? ETATS.a_justifier;

/** La case d'une absence : seulement celles que le serveur dit déposables. */
export const cochable = (absence) => absence?.peut_deposer === true;

/** Ajoute ou retire une absence de la sélection ; au-delà de 30, rien ne change. */
export const basculer = (selection, id, max = SEANCES_MAX) => {
  if (selection.includes(id)) return selection.filter((x) => x !== id);
  return selection.length >= max ? selection : [...selection, id];
};

/** « tropLourd », « typeRefuse », « vide », ou null si le fichier peut partir (une image trop grosse sera réduite). */
export const avisFichier = (fichier) => {
  if (!fichier) return null;
  if (!fichier.size) return 'vide';
  if (!TYPES_ACCEPTES.includes(fichier.type)) return 'typeRefuse';
  if (fichier.type === 'application/pdf' && fichier.size > TAILLE_MAX_OCTETS) return 'tropLourd';
  return null;
};

const PAR_CODE = {
  DELAI_DEPASSE: 'delaiDepasse',
  ABSENCE_DEJA_JUSTIFIEE: 'dejaJustifiee',
  TROP_DE_DEPOTS: 'tropDeDepots',
  PDF_ACTIF: 'pdfActif',
  ABSENCE_NON_JUSTIFIABLE: 'nonJustifiable',
  ABSENCE_INTROUVABLE: 'introuvable',
  JUSTIFICATIF_INTROUVABLE: 'introuvable',
  ETUDIANT_INTROUVABLE: 'etudiantIntrouvable',
  DEJA_TRAITE: 'dejaTraite',
  MOTIF_REQUIS: 'motifRequis',
  MOTIF_TROP_LONG: 'motifTropLong',
  SEANCES_INVALIDES: 'seancesInvalides',
  SEANCES_TROP_NOMBREUSES: 'seancesTropNombreuses',
  SEANCES_INCONNUES: 'seancesInvalides',
  FICHIER_EFFACE: 'fichierEfface',
  DROIT_REQUIS: 'droitRequis',
  RECHERCHE_COURTE: 'rechercheCourte',
};
const PAR_STATUT = { 0: 'reseau', 400: 'refuse', 403: 'droitRequis', 404: 'introuvable', 409: 'dejaTraite', 410: 'fichierEfface', 413: 'tropLourd', 415: 'typeRefuse', 429: 'tropDeDemandes' };

/** Clé de traduction (sous « justificatifs.erreurs ») d'une erreur de l'API : son `code` d'abord, son statut ensuite. */
export const cleErreur = (erreur) => PAR_CODE[erreur?.response?.data?.code] ?? PAR_STATUT[erreur?.status] ?? 'echec';

/** Une fonction éteinte côté serveur répond 404 sans code : l'écran le dit au lieu de répéter l'appel. */
export const fonctionFermee = (erreur) => erreur?.status === 404 && !erreur?.response?.data?.code;

/** Les absences de la sélection, dans l'ordre de la liste (pas celui des clics). */
export const dansLOrdre = (absences, selection) => absences.filter((a) => selection.includes(a.id_affectation)).map((a) => a.id_affectation);

/** Décision : toutes les absences du dépôt cochées par défaut (acceptées). */
export const cochesParDefaut = (depot) => (depot?.seances ?? []).map((s) => s.id_affectation);

/** Un motif est obligatoire dès qu'une absence est refusée (décochée). */
export const motifRequis = (coches, depot) => coches.length < (depot?.seances?.length ?? 0);

/** null si la décision peut partir, sinon la clé de l'erreur à montrer ; l'envoi n'est jamais tenté. */
export const verifierDecision = (coches, motif, depot) => {
  const texte = String(motif ?? '').trim();
  if (texte.length > MOTIF_MAX) return 'motifTropLong';
  if (motifRequis(coches, depot) && !texte) return 'motifRequis';
  return null;
};

/** Corps de la décision : le motif ne part que s'il y a un refus (le serveur ne le garde pas sinon). */
export const corpsDecision = (coches, motif, depot) => ({
  seances_acceptees: coches,
  ...(motifRequis(coches, depot) ? { motif: String(motif ?? '').trim() } : {}),
});

/** Droit nommé de l'ADM-01 porté par le compte (/auth/me rend `droits`). */
export { aDroit } from '../../utils/droits.js';

/** « 2026-12-02 » ou un instant ISO → date lisible dans la langue de l'écran. */
export const jourAffiche = (valeur, langue) => {
  if (!valeur) return '';
  const texte = String(valeur);
  const date = new Date(texte.length === 10 ? `${texte}T12:00:00` : texte);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(langue || undefined, { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Poids lisible (« 1,2 Mo »), avec les unités traduites par l'écran. */
export const poidsLisible = (octets, unites) => {
  const n = Number(octets);
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1024 * 1024) return `${Math.max(n === 0 ? 0 : 1, Math.round(n / 1024))} ${unites.ko}`;
  return `${(n / 1024 / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unites.mo}`;
};
