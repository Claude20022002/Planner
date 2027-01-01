/**
 * Phrases et contrôles des devoirs fichier (COU-02, lot b) : aucun code HTTP à l'écran,
 * saisie gardée après un refus, poids lisible, fichier acceptable avant l'envoi.
 */

import { typesDeNature } from '../../../../shared/devoirs/natures.js';

export const TAILLE_MAX_OCTETS = 20 * 1024 * 1024;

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

const EXTENSIONS_ENONCE = Object.keys(MIME);

/** Extensions d'une copie, d'après la table commune avec le serveur : sans nature, toutes sauf les anciens .doc et .ppt. */
const extensionsCopie = (nature) => EXTENSIONS_ENONCE.filter((e) => typesDeNature(nature).includes(MIME[e]));

/** Ce que le sélecteur propose. `nature` : le travail attendu (COU-19), pour une copie. */
export const acceptes = (copie, nature = null) => (copie ? extensionsCopie(nature) : EXTENSIONS_ENONCE).map((e) => `.${e}`).join(',');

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

/** Les refus d'un fichier gardent le même message depuis le nouveau contrôle serveur ; `code` nomme un dépôt fermé. */
export const cleErreurDepot = (statut, code) => {
  if (code === 'DEPOT_FERME') return 'depotFerme';
  if (statut === 400 || statut === 415) return 'refuse';
  return statut === 409 || statut === 413 ? cleErreur(statut) : 'echecEnvoi';
};

/** Notée, ou validée sans note (COU-18). Un serveur plus ancien n'envoie pas `traite` : la note suffit. */
export const estTraite = (rendu) => rendu?.traite === true || (rendu?.note ?? null) !== null;

/** Reçue en fichier, ni notée ni validée. */
export const aTraiter = (copie) => Boolean(copie.fichier) && !estTraite(copie.rendu);

/** Les copies à traiter d'abord ; le reste garde l'ordre reçu. */
export const trierCopies = (copies) => [...copies].sort((a, b) => aTraiter(b) - aTraiter(a));

/** Saisie de la note : `{ note }`, nulle si le champ est vide (validée sans note), ou `{ erreur }`. Une note publiée se corrige, elle ne se retire pas. */
export const lireNote = (saisie, dejaNotee) => {
  const texte = String(saisie ?? '').trim().replace(',', '.');
  if (!texte) return dejaNotee ? { erreur: 'noteARemplacer' } : { note: null };
  const note = Number(texte);
  return Number.isFinite(note) && note >= 0 && note <= 20 ? { note } : { erreur: 'noteIncorrecte' };
};

/** Garde tous les champs déjà saisis et pose la clé d'erreur. */
export const appliquerErreur = (saisie, status, cleForcee) => ({ ...saisie, erreur: cleForcee || cleErreur(status) });

/** « tropLourd », « refuse », « ancienFormat » (copie en .doc ou .ppt), ou null si le fichier peut être envoyé. Un format hors de la nature du devoir est « refuse ». */
export const avisFichier = (fichier, copie = false, nature = null) => {
  if (!fichier) return null;
  if (fichier.size > TAILLE_MAX_OCTETS) return 'tropLourd';
  const extension = String(fichier.name ?? '').split('.').pop().toLowerCase();
  if (!EXTENSIONS_ENONCE.includes(extension)) return 'refuse';
  if (copie && !extensionsCopie(null).includes(extension)) return 'ancienFormat';
  if (copie && !extensionsCopie(nature).includes(extension)) return 'refuse';
  return null;
};

export const REGLES_RETARD = ['accepter', 'delai', 'fermer'];
const DUREE_MAX_MS = 366 * 24 * 3600 * 1000;

/**
 * Lit la date limite, la règle de retard et la fin des dépôts d'une saisie (COU-02, lot 2) : `{ erreurs, donnees }`.
 * `erreurs` : clé de texte par champ ; `donnees` : ce que le serveur attend.
 */
export const lireEcheance = ({ date, regle, fermeture }, maintenant = new Date()) => {
  const erreurs = {};
  const valable = (d) => !Number.isNaN(d.getTime()) && d > maintenant && d - maintenant <= DUREE_MAX_MS;
  const limite = new Date(date);
  if (!valable(limite)) erreurs.date = 'devoirsFichier.dateManquante';
  const donnees = { date_limite: valable(limite) ? limite.toISOString() : null, regle_retard: regle };
  if (regle === 'delai') {
    const fin = new Date(fermeture);
    if (!valable(fin)) erreurs.fermeture = 'devoirsFichier.dateManquante';
    else if (fin <= limite) erreurs.fermeture = 'devoirsFichier.fermetureAvant';
    else donnees.date_fermeture = fin.toISOString();
  }
  return { erreurs, donnees };
};

/** Clé de la règle à écrire sous la date limite, vide si le serveur ne la connaît pas encore. */
export const cleRegle = ({ regle_retard: regle, depot_ouvert: ouvert }) => {
  if (ouvert === false) return 'depotFermeDepuis';
  return REGLES_RETARD.includes(regle) ? `regles.${regle}Dit` : '';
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
