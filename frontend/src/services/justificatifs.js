/**
 * Appels des justificatifs d'absence (VSC-03a, lot 3 ; contrat : docs/api/justificatifs.md). Le fichier
 * part en corps brut, sans nom (le serveur n'en reçoit ni n'en garde), avec son type pour seul en-tête.
 * La lecture d'un fichier passe par une requête authentifiée qui rend un Blob : jamais un lien à coller.
 */
import { authAPI, request } from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const BASE = '/justificatifs';

const periode = ({ du, au } = {}) => {
  const q = new URLSearchParams();
  if (du) q.set('du', du);
  if (au) q.set('au', au);
  return q.toString() ? `&${q}` : '';
};

const brut = (chemin, blob) => request(chemin, { method: 'POST', body: blob, headers: { 'Content-Type': blob.type || 'application/octet-stream' } });

export const justificatifsAPI = {
  mesAbsences: (p) => request(`${BASE}/absences?${periode(p).slice(1)}`),
  mesDepots: () => request(`${BASE}/mes`),
  deposer: (seances, blob) => brut(`${BASE}?seances=${seances.join(',')}`, blob),
  retirer: (id) => request(`${BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  file: (statut = 'en_attente') => request(`${BASE}/file?statut=${encodeURIComponent(statut)}`),
  decider: (id, corps) => request(`${BASE}/${encodeURIComponent(id)}/decision`, { method: 'POST', body: corps }),
  chercherEtudiants: (q) => request(`${BASE}/guichet/etudiants?q=${encodeURIComponent(q)}`),
  absencesAuGuichet: (etudiant, p) => request(`${BASE}/guichet/absences?etudiant=${encodeURIComponent(etudiant)}${periode(p)}`),
  deposerAuGuichet: (etudiant, seances, blob) => brut(`${BASE}/guichet?etudiant=${encodeURIComponent(etudiant)}&seances=${seances.join(',')}`, blob),
};

/** Lit le fichier d'un dépôt. Rend { blob, type } ; un refus du serveur lève l'erreur habituelle (status, response.data). */
export const lireFichier = async (id, dejaRenouvele = false) => {
  const reponse = await fetch(`${API_BASE_URL}${BASE}/${encodeURIComponent(id)}/fichier`, { credentials: 'include' });
  if (reponse.status === 401 && !dejaRenouvele) {
    await authAPI.refreshToken();
    return lireFichier(id, true);
  }
  if (!reponse.ok) {
    let data = {};
    try {
      data = await reponse.json();
    } catch {
      data = {};
    }
    throw Object.assign(new Error(data.message || 'fichier'), { status: reponse.status, response: { data } });
  }
  const blob = await reponse.blob();
  return { blob, type: blob.type || reponse.headers.get('content-type') || '' };
};
