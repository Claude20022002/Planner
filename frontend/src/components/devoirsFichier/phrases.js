/**
 * Phrases et contrôles des devoirs fichier (COU-02, lot b) : aucun code HTTP à l'écran,
 * saisie gardée après un refus, poids lisible, fichier acceptable avant l'envoi.
 */

export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;

const EXTENSIONS = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp', 'doc', 'docx', 'ppt', 'pptx']);

const PAR_STATUT = {
  400: 'refus',
  403: 'classeRefusee',
  404: 'introuvable',
  409: 'dejaNotee',
  413: 'tropLourd',
  415: 'refuse',
};

/** Clé de traduction d'une erreur. Jamais un code HTTP. */
export const cleErreur = (status) => PAR_STATUT[status] || 'echecEnvoi';

/** Les refus d'un fichier gardent le même message depuis le nouveau contrôle serveur. */
export const cleErreurDepot = (statut) => {
  if (statut === 400 || statut === 415) return 'refuse';
  return statut === 409 || statut === 413 ? cleErreur(statut) : 'echecEnvoi';
};

/** Garde tous les champs déjà saisis et pose la clé d'erreur. */
export const appliquerErreur = (saisie, status, cleForcee) => ({ ...saisie, erreur: cleForcee || cleErreur(status) });

/** « tropLourd », « refuse », ou null si le fichier peut être envoyé. */
export const avisFichier = (fichier) => {
  if (!fichier) return null;
  if (fichier.size > TAILLE_MAX_OCTETS) return 'tropLourd';
  const extension = String(fichier.name ?? '').split('.').pop().toLowerCase();
  if (!EXTENSIONS.has(extension)) return 'refuse';
  return null;
};

const MIME = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

/** Type annoncé au serveur, déduit de l'extension. */
export const typeMimeDevoir = (fichier) => MIME[String(fichier?.name ?? '').split('.').pop().toLowerCase()] || 'application/octet-stream';

/** Poids avant dépôt ou téléchargement (N3). */
export const poidsLisible = (octets, unites) => {
  const n = Number(octets);
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1024 * 1024) return `${Math.max(n === 0 ? 0 : 1, Math.round(n / 1024))} ${unites.ko}`;
  return `${(n / 1024 / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unites.mo}`;
};

export const etatListe = ({ chargement, erreur, total, visibles }) => {
  if (chargement) return 'chargement';
  if (erreur) return 'echec';
  if (!total) return 'vide';
  if (!visibles) return 'aucun';
  return 'contenu';
};
