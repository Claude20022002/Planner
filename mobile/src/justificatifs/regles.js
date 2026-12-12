/**
 * Règles des justificatifs d'absence sur le téléphone (VSC-03a, lot 2). Logique pure, sans écran : le
 * serveur décide de tout (délais, droits, type du fichier), le téléphone ne recalcule rien. On y trouve
 * les états à montrer, la sélection des absences, le fichier acceptable avant l'envoi et la clé de texte
 * d'une erreur (jamais un code HTTP à l'écran).
 */

export const TAILLE_MAX_OCTETS = 5 * 1024 * 1024;
export const SEANCES_MAX = 30;
export const TYPES_ACCEPTES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

/** État d'une absence → icône (MaterialCommunityIcons) et teinte du thème : toujours une icône ET un texte (RI-03). */
export const ETATS = {
  a_justifier: { cle: 'aJustifier', icone: 'alert-circle-outline', teinte: 'reporte' },
  en_attente: { cle: 'enAttente', icone: 'clock-outline', teinte: 'enCours' },
  justifiee: { cle: 'justifiee', icone: 'check-circle-outline', teinte: 'confirme' },
  refusee: { cle: 'refusee', icone: 'close-circle-outline', teinte: 'annule' },
  delai_depasse: { cle: 'delaiDepasse', icone: 'calendar-remove-outline', teinte: 'attenuee' },
};

/** Un état inconnu du téléphone (serveur plus récent) s'affiche comme « à justifier » plutôt que de casser la liste. */
export const etatDe = (absence) => ETATS[absence?.etat] ?? ETATS.a_justifier;

/** La case d'une absence : seulement celles que le serveur dit déposables. */
export const cochable = (absence) => absence?.peut_deposer === true;

/** Ajoute ou retire une absence de la sélection ; au-delà de 30, rien ne change. */
export const basculer = (selection, id, max = SEANCES_MAX) => {
  if (selection.includes(id)) return selection.filter((x) => x !== id);
  return selection.length >= max ? selection : [...selection, id];
};

/** Les absences de la sélection, dans l'ordre de la liste (pas celui des appuis). */
export const dansLOrdre = (absences, selection) => absences.filter((a) => selection.includes(a.id_affectation)).map((a) => a.id_affectation);

/** « 12,13 » (paramètre d'écran) → [12, 13] ; tout ce qui n'est pas un numéro positif est ignoré, 30 au plus. */
export const seancesDeParam = (valeur) => {
  const ids = String(valeur ?? '').split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n > 0);
  return [...new Set(ids)].slice(0, SEANCES_MAX);
};

/** « vide », « typeRefuse », « tropLourd », ou null si le fichier peut partir ({ type, octets }). */
export const avisFichier = (fichier) => {
  if (!fichier) return null;
  if (!fichier.octets) return 'vide';
  if (!TYPES_ACCEPTES.includes(fichier.type)) return 'typeRefuse';
  if (fichier.octets > TAILLE_MAX_OCTETS) return 'tropLourd';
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
  DEJA_TRAITE: 'dejaTraite',
  SEANCES_INVALIDES: 'seancesInvalides',
  SEANCES_TROP_NOMBREUSES: 'seancesInvalides',
  DROIT_REQUIS: 'droitRequis',
  RESEAU: 'reseau',
  LECTURE: 'lecture',
};
const PAR_STATUT = { 0: 'reseau', 400: 'refuse', 403: 'droitRequis', 404: 'introuvable', 409: 'dejaTraite', 413: 'tropLourd', 415: 'typeRefuse', 429: 'tropDeDemandes' };

/** Clé de texte (sous « app.justificatifs.erreurs ») d'une erreur de l'API : son `code` d'abord, son statut ensuite. */
export const cleErreur = (erreur) => PAR_CODE[erreur?.code] ?? PAR_STATUT[erreur?.statut] ?? 'echec';

/** Une fonction éteinte côté serveur répond 404 sans code : l'écran le dit au lieu de répéter l'appel. */
export const fonctionFermee = (erreur) => erreur?.statut === 404 && !erreur?.code;

/** Poids lisible (« 1,2 Mo »), avec les unités traduites par l'écran. */
export const poidsLisible = (octets, unites) => {
  const n = Number(octets);
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1024 * 1024) return `${Math.max(n === 0 ? 0 : 1, Math.round(n / 1024))} ${unites.ko}`;
  return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} ${unites.mo}`;
};

/** « 2026-12-02 » ou un instant ISO → date lisible dans la langue de l'écran. */
export const jourAffiche = (valeur, langue) => {
  if (!valeur) return '';
  const texte = String(valeur);
  const date = new Date(texte.length === 10 ? `${texte}T12:00:00` : texte);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(langue || undefined, { day: 'numeric', month: 'long', year: 'numeric' });
};
