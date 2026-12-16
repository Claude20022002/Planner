// Rôle : fichiers d'un événement (EDT S1, lot 13g) : liste lue et nettoyée, adresse d'un rang, route de l'aperçu, copie gardée isolée par école et par compte, point d'entrée unique de téléchargement, avec reprise par plage (lot 13i).
import { entetesAuthentifies, planner, renouvelerJetons } from '../api/client';
import { dossierApercu } from '../apercu/dossier';
import { apiPlanner } from '../config';
import { dejaTelecharge, formatDe, formatTaille, telecharger } from '../documents/fichiers';

/** Rang 0 : l'affiche ; rangs 1 à 5 : les pièces jointes (docs/api/evenements.md). */
export const RANG_AFFICHE = 0;
const RANG_PIECE_MAX = 5;

const VIDE = Object.freeze({ affiche: null, pieces: [] });

const valide = (f) =>
  Boolean(f) && Number.isInteger(f.rang) && typeof f.nom === 'string' && f.nom.trim() !== '' && Number(f.taille) > 0;

const estImage = (type) => typeof type === 'string' && type.startsWith('image/');

/** Réponse du serveur → `{ affiche, pieces }` ; toute forme inattendue donne la liste vide. */
export const lireFichiers = (reponse) => {
  if (!reponse || typeof reponse !== 'object') return VIDE;
  const a = reponse.affiche;
  const affiche = valide(a) && a.rang === RANG_AFFICHE && estImage(a.type) ? a : null;
  const pieces = Array.isArray(reponse.pieces_jointes)
    ? reponse.pieces_jointes.filter((p) => valide(p) && p.rang >= 1 && p.rang <= RANG_PIECE_MAX).sort((x, y) => x.rang - y.rang)
    : [];
  return { affiche, pieces };
};

/** La liste des fichiers ; un 404 veut dire « aucun fichier », les autres erreurs remontent. */
export const chargerFichiersEvenement = (id) =>
  planner(`/evenements/${encodeURIComponent(id)}/fichiers`).then(lireFichiers, (erreur) => {
    if (Number(erreur?.statut) === 404) return VIDE;
    throw erreur;
  });

export const adresseFichier = (id, rang) => `${apiPlanner()}/evenements/${encodeURIComponent(id)}/fichiers/${rang}`;

/** « PDF, 1 Ko » : le type et le poids, montrés avant l'ouverture. */
export const detailFichier = (fichier) => [formatDe(fichier.type).format, formatTaille(Number(fichier.taille))].filter(Boolean).join(', ');

/** L'aperçu commun, source `evenement`. */
export const routeApercu = (id, fichier) => ({
  pathname: '/apercu',
  params: {
    source: 'evenement',
    id: String(id),
    rang: String(fichier.rang),
    titre: fichier.nom,
    nom: fichier.nom,
    mime: fichier.type ?? '',
    taille: String(fichier.taille ?? ''),
  },
});

/** Le document vu par le moteur de reprise : la copie va dans le dossier isolé de l'aperçu (lot 13i). */
const docEvenement = (id, rang, taille, mime) => ({
  id: `evenement-${id}-${rang}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

/**
 * La copie gardée (`evenement-<id>-<rang>-<taille>.<ext>`), ou null : un fichier remplacé (autre taille)
 * n'ouvre pas l'ancienne copie ; hors session, rien n'est relu.
 */
export const copieFichierEvenement = (id, rang, taille, mime) => dejaTelecharge(docEvenement(id, rang, taille, mime));

/**
 * Seul point d'entrée : téléchargement par morceaux, avec la session, `Range` et `If-Range` (le serveur sert
 * les plages, docs/api/evenements.md). Une coupure garde le `.part`, la reprise part de l'octet gardé ;
 * un jeton expiré est renouvelé une fois. Rend `{ promesse, annuler, interrompre }`, comme `lancerLien`.
 */
export const telechargerFichierEvenement = (id, rang, taille, mime, surProgression) =>
  telecharger(docEvenement(id, rang, taille, mime), async () => adresseFichier(id, rang), surProgression, {
    entetes: entetesAuthentifies,
    siPlage: true,
    renouveler: renouvelerJetons,
  });

/**
 * L'affiche, lue depuis la copie gardée, sinon téléchargée une fois par le point d'entrée unique, si `autorisee`.
 * `<Image source={{ headers }}>` partait sans le jeton sur Android (401) : l'image s'affiche donc depuis le fichier local.
 */
export const obtenirAffiche = async (id, affiche, autorisee = true) => {
  const copie = copieFichierEvenement(id, affiche.rang, affiche.taille, affiche.type);
  if (copie) return copie;
  // Sur données mobiles, rien ne part sans appui (chef, 13 déc.)
  if (!autorisee) throw new Error('appui');
  return telechargerFichierEvenement(id, affiche.rang, affiche.taille, affiche.type).promesse;
};
