// Rôle : lire un document de la Bibliothèque de Planner (Q14). Le poids vient de la vue, le lien du téléchargement.
import { planner } from '../api/client';

const UID = /^[0-9a-f-]{36}$/i;

/** Paramètre `bibliotheque` de la fiche, ou chaîne vide s'il n'est pas un identifiant. */
export const uidBibliotheque = (valeur) => {
  const texte = Array.isArray(valeur) ? valeur[0] : valeur;
  return typeof texte === 'string' && UID.test(texte) ? texte : '';
};

/** Chemin de la vue : le poids y est, aucun octet du fichier. */
export const cheminDocument = (uid) => `/bibliotheque/documents/${encodeURIComponent(uid)}`;

/** Chemin du lien signé. GET, pas le téléchargement StudyLib. */
export const cheminTelechargement = (uid) => `${cheminDocument(uid)}/telechargement`;

/**
 * Fiche du lecteur, à partir de la vue. Le poids est `fichier.taille`.
 * L'auteur et son identifiant ne sont pas recopiés.
 */
export const ficheDepuisVue = (vue) => {
  const taille = Number(vue?.fichier?.taille);
  if (!vue?.uid || !vue.fichier || !Number.isFinite(taille) || taille < 0) return null;
  return {
    id: vue.uid,
    title: vue.titre ?? '',
    description: vue.description ?? '',
    mime_type: vue.fichier.type_mime ?? null,
    file_size: taille,
    year_concern: vue.annee_concernee ?? null,
    type: vue.type ?? null,
    module: vue.cours?.code_cours ? { code: vue.cours.code_cours } : null,
  };
};

/** Vue du document. Le lien n'est pas demandé ici. */
export const chargerDocumentBibliotheque = async (uid) => {
  const fiche = ficheDepuisVue(await planner(cheminDocument(uid)));
  if (!fiche) throw new Error('document');
  return fiche;
};

/** URL https du fichier. Le téléchargement reprend ensuite par la fiche (N3). */
export const lienBibliotheque = async (uid) => {
  const url = (await planner(cheminTelechargement(uid)))?.url;
  if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('lien');
  return url;
};
