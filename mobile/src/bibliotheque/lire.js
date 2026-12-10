// Rôle : requête de la Bibliothèque Planner, archives, et poids connu avant tout téléchargement.

export const TYPES_DOCUMENT = ['cours', 'td', 'tp', 'examen', 'exercice', 'article'];

const poser = (params, cle, valeur) => {
  if (valeur === undefined || valeur === null || valeur === '') return;
  params.set(cle, String(valeur));
};

/**
 * Paramètres de GET /bibliotheque/documents. La recherche ne part qu'à partir de deux caractères,
 * comme le contrat. Un type hors de la liste publiée n'est pas envoyé.
 */
export const parametresDocuments = ({ q, type, idFiliere, idCours, page = 1, limit = 20 } = {}) => {
  const params = new URLSearchParams();
  const texte = typeof q === 'string' ? q.trim() : '';
  if (texte.length >= 2) params.set('q', texte.slice(0, 100));
  if (TYPES_DOCUMENT.includes(type)) params.set('type', type);
  poser(params, 'id_filiere', idFiliere);
  poser(params, 'id_cours', idCours);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return params.toString();
};

/** Chemin Planner. Jamais une adresse de l'ancien client. */
export const cheminDocuments = (filtres) => `/bibliotheque/documents?${parametresDocuments(filtres)}`;

/** Dépôts du compte, tous statuts, du plus récent au plus ancien. */
export const cheminDepots = (page = 1) => `/bibliotheque/mes-depots?page=${encodeURIComponent(page)}&limit=20`;

/** Vrai si la liste reçue contient un document d'archive. Sinon la rubrique n'existe pas. */
export const aArchive = (documents) => (documents ?? []).some((document) => document?.type === 'archive');

/** Le poids affiché est un nombre d'octets strictement positif. Absent, vide ou nul : pas de téléchargement. */
export const poidsConnu = (taille) => {
  const n = Number(taille);
  return Number.isFinite(n) && n > 0;
};

/** La Bibliothèque ne télécharge qu'une fois le poids connu. Les autres sources gardent leur règle. */
export const telechargerAutorise = (source, taille) => source !== 'bibliotheque' || poidsConnu(taille);

/** Dernière liste lue, ou une liste vide si aucune copie n'existe. */
export const listeEnCache = (cache) => (Array.isArray(cache?.donnees?.liste) ? cache.donnees.liste : []);
