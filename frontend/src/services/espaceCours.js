/**
 * Espace de cours d'une classe (docs/archives/plans/espace-de-cours.md) : sections et supports. Les fichiers
 * vont dans la Bibliothèque (StudyLib) par le serveur de Planner ; le site ne voit que des références.
 */
import { authAPI, ensureCsrfToken, request, telecharger } from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const classe = (idCours, idGroupe) => `/classes/${idCours}/${idGroupe}`;

export const espaceCoursAPI = {
  lire: (idCours, idGroupe) => request(`${classe(idCours, idGroupe)}/supports`),
  // `precisions` : { nature, objectif }, facultatives
  creerSection: (idCours, idGroupe, titre, precisions = {}) => request(`${classe(idCours, idGroupe)}/sections`, { method: 'POST', body: { titre, ...precisions } }),
  ordonnerSections: (idCours, idGroupe, ids) => request(`${classe(idCours, idGroupe)}/sections/ordre`, { method: 'PUT', body: { ids } }),
  // Vers d'autres groupes du même module : rend { creees, completees, laissees, groupes }
  copierSections: (idCours, idGroupe, groupes) => request(`${classe(idCours, idGroupe)}/sections/copie`, { method: 'POST', body: { groupes } }),
  modifierSection: (id, champs) => request(`/sections-cours/${id}`, { method: 'PUT', body: champs }),
  supprimerSection: (id) => request(`/sections-cours/${id}`, { method: 'DELETE' }),
  ajouterLien: (idSection, lien) => request(`/sections-cours/${idSection}/liens`, { method: 'POST', body: lien }),
  // Documents publiés de la Bibliothèque à épingler dans la classe, sans copie (lot E-9)
  chercherBibliotheque: (idCours, idGroupe, q) => request(`${classe(idCours, idGroupe)}/bibliotheque?${new URLSearchParams({ q })}`),
  epingler: (idSection, idDocument) => request(`/sections-cours/${idSection}/bibliotheque`, { method: 'POST', body: { id_document: idDocument } }),
  modifierSupport: (id, champs) => request(`/supports-cours/${id}`, { method: 'PUT', body: champs }),
  retirerSupport: (id) => request(`/supports-cours/${id}`, { method: 'DELETE' }),
  publierSupport: (id) => request(`/supports-cours/${id}/publier`, { method: 'POST' }),
  // Adresse à ouvrir : le lien, ou un lien de téléchargement valable 5 minutes
  ouvrir: (id) => request(`/supports-cours/${id}/ouvrir`),
  mesCours: () => request('/etudiant/cours'),
  // Appel de la classe (lot E-6) : séances et bilan, taux par étudiant, export CSV
  appels: (idCours, idGroupe) => request(`${classe(idCours, idGroupe)}/appels`),
  eleves: (idCours, idGroupe) => request(`${classe(idCours, idGroupe)}/eleves`),
  exporterPresences: (idCours, idGroupe, nom) => telecharger(`${classe(idCours, idGroupe)}/presences.csv`, nom),
  // Sondages de la classe (lot EC-9) : { actif, gere, sondages } ; réponse anonyme et définitive
  sondages: (idCours, idGroupe) => request(`${classe(idCours, idGroupe)}/sondages`),
  creerSondage: (idCours, idGroupe, sondage) => request(`${classe(idCours, idGroupe)}/sondages`, { method: 'POST', body: sondage }),
  repondreSondage: (id, idChoix) => request(`/sondages/${id}/reponse`, { method: 'POST', body: { id_choix: idChoix } }),
  cloreSondage: (id) => request(`/sondages/${id}/cloture`, { method: 'POST' }),
  depouillerPapier: (id, voix) => request(`/sondages/${id}/papier`, { method: 'PUT', body: { voix } }),
  supprimerSondage: (id) => request(`/sondages/${id}`, { method: 'DELETE' }),
};

/** Le serveur rend une erreur au format commun { message } ; sinon un message générique. */
const erreurDe = (xhr) => {
  try {
    const corps = JSON.parse(xhr.responseText);
    return Object.assign(new Error(corps?.message || `Erreur ${xhr.status}`), { status: xhr.status, code: corps?.code });
  } catch {
    return Object.assign(new Error(`Erreur ${xhr.status}`), { status: xhr.status });
  }
};

const adresseDepot = (cible, brouillon) => {
  const chemin = cible.idSection
    ? `/sections-cours/${cible.idSection}/fichiers`
    : `/classes/${cible.idCours}/${cible.idGroupe}/fichiers`;
  return `${API_BASE_URL}${chemin}${brouillon ? '?visible=false' : ''}`;
};

const perdu = () => Object.assign(new Error('Connexion interrompue'), { reseau: true, status: 0 });

const envoyer = (cible, fichier, titre, onProgression, csrf, { brouillon, signal } = {}) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(Object.assign(new Error('arrete'), { name: 'AbortError' }));
      return;
    }
    const donnees = new FormData();
    donnees.append('title', titre);
    donnees.append('file', fichier);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', adresseDepot(cible, brouillon));
    xhr.withCredentials = true;
    if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgression?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status !== 201) {
        reject(erreurDe(xhr));
        return;
      }
      try {
        resolve(JSON.parse(xhr.responseText));
      } catch {
        reject(Object.assign(perdu(), { perdu: true }));
      }
    };
    xhr.onerror = () => reject(perdu());
    xhr.ontimeout = () => reject(perdu());
    xhr.onabort = () => reject(Object.assign(new Error('arrete'), { name: 'AbortError' }));
    const arreter = () => xhr.abort();
    signal?.addEventListener('abort', arreter);
    xhr.send(donnees);
  });

const deposerVers = async (cible, fichier, titre, onProgression, options) => {
  try {
    return await envoyer(cible, fichier, titre, onProgression, await ensureCsrfToken(), options);
  } catch (e) {
    if (e.status !== 401) throw e;
    await authAPI.refreshToken();
    return envoyer(cible, fichier, titre, onProgression, await ensureCsrfToken(), options);
  }
};

/**
 * Dépose un fichier dans une section, avec sa progression (0 à 100). XMLHttpRequest plutôt que
 * fetch : seul lui donne la progression de l'envoi. Jeton d'accès expiré (401) : un
 * renouvellement, puis un second essai. `options.brouillon` ajoute `?visible=false`.
 */
export const deposerFichier = (idSection, fichier, titre, onProgression, options) =>
  deposerVers({ idSection }, fichier, titre, onProgression, options);

/** Premier dépôt d'une classe vide : le serveur crée « Général » et rend `id_section`. */
export const deposerFichierClasse = (idCours, idGroupe, fichier, titre, onProgression, options) =>
  deposerVers({ idCours, idGroupe }, fichier, titre, onProgression, options);

/** Titre proposé pour un fichier : son nom sans extension. */
export const titreDuFichier = (fichier) => String(fichier?.name ?? '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Document';
