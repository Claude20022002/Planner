// Rôle : fichiers d'un événement (EDT S1, lot 13g) : liste lue et nettoyée, adresse d'un rang, route de l'aperçu, copie gardée et téléchargement entier, point d'entrée unique que le lot 13i enrichira (reprise, données mobiles).
import { Directory, File, Paths } from 'expo-file-system';
import { entetesAuthentifies, planner } from '../api/client';
import { apiPlanner } from '../config';
import { formatDe, formatTaille } from '../documents/fichiers';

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

const dossierApercu = () => {
  const dossier = new Directory(Paths.cache, 'apercu');
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** La copie gardée : un fichier remplacé (autre taille) ne rouvre pas l'ancienne copie. */
export const copieFichierEvenement = (id, rang, taille) => new File(dossierApercu(), `evenement-${id}-${rang}-${Number(taille) || 0}`);

/**
 * Téléchargement du fichier entier. Une coupure efface le morceau, la copie complète reste.
 * Seul point d'entrée : le lot 13i y ajoutera la reprise (Range, If-Range) et le choix sur données mobiles.
 */
export const telechargerFichierEvenement = async (id, rang, taille) => {
  const final = copieFichierEvenement(id, rang, taille);
  const morceau = new File(dossierApercu(), `evenement-${id}-${rang}.part`);
  let reponse;
  try {
    reponse = await fetch(adresseFichier(id, rang), { headers: entetesAuthentifies() });
  } catch {
    if (morceau.exists) morceau.delete();
    throw new Error('coupe');
  }
  if (!reponse.ok) throw new Error('statut');
  const octets = new Uint8Array(await reponse.arrayBuffer());
  if (!octets.length) throw new Error('vide');
  if (morceau.exists) morceau.delete();
  await morceau.write(octets);
  if (final.exists) final.delete();
  morceau.moveSync(final);
  return final;
};

/**
 * L'affiche, lue depuis la copie gardée, sinon téléchargée une fois par le point d'entrée unique.
 * `<Image source={{ headers }}>` partait sans le jeton sur Android (401) : l'image s'affiche donc depuis le fichier local.
 */
export const obtenirAffiche = async (id, affiche) => {
  const garde = copieFichierEvenement(id, affiche.rang, affiche.taille);
  if (garde.exists) return garde;
  return telechargerFichierEvenement(id, affiche.rang, affiche.taille);
};
