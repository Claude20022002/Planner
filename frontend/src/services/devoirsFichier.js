/**
 * Appels des devoirs fichier (COU-02, lot b). L'envoi est un corps brut, avec sa progression,
 * parce que la route PUT lit le fichier tel quel. « Arrêter » coupe la requête.
 */
import { NATURE_AUTRE } from '../../../shared/devoirs/natures.js';
import { authAPI, ensureCsrfToken, request } from './api';
import { typeMimeDevoir } from '../components/devoirsFichier/phrases';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const devoirsFichierAPI = {
  lister: () => request('/devoirs/fichiers'),
  detail: (id) => request(`/devoirs/${encodeURIComponent(id)}/fichier`),
  creer: (donnees) => request('/devoirs', { method: 'POST', body: { type: 'fichier', ...donnees } }),
  lienEnonce: (id) => request(`/devoirs/${encodeURIComponent(id)}/enonce`),
  lienCopie: (id, idUser) => request(`/devoirs/${encodeURIComponent(id)}/copies/${encodeURIComponent(idUser)}`),
  maCopie: (id) => request(`/devoirs/${encodeURIComponent(id)}/copie`),
  noter: (id, idUser, donnees) => request(`/devoirs/${encodeURIComponent(id)}/copies/${encodeURIComponent(idUser)}/note`, { method: 'PUT', body: donnees }),
  validerCopies: (id, etudiants) => request(`/devoirs/${encodeURIComponent(id)}/copies/valider`, { method: 'POST', body: { etudiants } }),
  /** Accepte tous les formats d'une copie ; le serveur refuse tout autre changement de nature (COU-19). */
  accepterTousFormats: (id) => request(`/devoirs/${encodeURIComponent(id)}/nature`, { method: 'PUT', body: { nature: NATURE_AUTRE } }),
  /** Points du dernier devoir de cet enseignant dans cette classe, pour préremplir (COU-17). */
  derniersPoints: (idCours, idGroupe) => request(`/devoirs/points-a-verifier?${new URLSearchParams({ id_cours: idCours, ...(idGroupe && { id_groupe: idGroupe }) })}`),
  /** Corrige ou retire des points d'un devoir publié : la liste remplace l'ancienne, vide elle les retire tous. */
  changerPoints: (id, points) => request(`/devoirs/${encodeURIComponent(id)}/points-a-verifier`, { method: 'PUT', body: { points_a_verifier: points.length ? points : null } }),
};

const echecDe = (xhr) => {
  let refus = null;
  try {
    refus = JSON.parse(xhr.responseText);
  } catch {
    refus = null;
  }
  return Object.assign(new Error(refus?.message || 'envoi'), { status: xhr.status || 0, code: refus?.code });
};

const uneFois = (chemin, fichier, onProgression, csrf, etat) =>
  new Promise((resolve, reject) => {
    if (etat.abandonne) {
      reject(Object.assign(new Error('arrete'), { arrete: true, status: 0 }));
      return;
    }
    const xhr = new XMLHttpRequest();
    etat.xhr = xhr;
    const nom = encodeURIComponent(fichier.name || 'fichier');
    xhr.open('PUT', `${API_BASE_URL}${chemin}?nom=${nom}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', typeMimeDevoir(fichier));
    if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgression?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(echecDe(xhr)));
    xhr.onerror = () => reject(Object.assign(new Error('envoi'), { status: 0 }));
    xhr.onabort = () => reject(Object.assign(new Error('arrete'), { arrete: true, status: 0 }));
    xhr.send(fichier);
  });

/**
 * Envoie un fichier. Rend { promesse, arreter }. Un 401 renouvelé est rejoué une fois.
 * @param {(progres: number) => void} [onProgression]
 */
export const preparerEnvoi = (chemin, fichier, onProgression) => {
  const etat = { xhr: null, abandonne: false };
  const promesse = (async () => {
    const essai = async (csrf) => uneFois(chemin, fichier, onProgression, csrf, etat);
    try {
      return await essai(await ensureCsrfToken());
    } catch (erreur) {
      if (erreur.status !== 401 || erreur.arrete || etat.abandonne) throw erreur;
      await authAPI.refreshToken();
      return essai(await ensureCsrfToken());
    }
  })();
  return { promesse, arreter: () => { etat.abandonne = true; etat.xhr?.abort(); } };
};

/** Ouvre un lien signé déjà affiché avec son poids. Le navigateur le reçoit en pièce jointe. */
export const ouvrirLien = (url) => {
  const lien = document.createElement('a');
  lien.href = url;
  lien.rel = 'noopener';
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
};
