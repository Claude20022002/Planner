// Appels DOC-03, avec la session et la protection CSRF du client commun.
import { useSyncExternalStore } from 'react';
import { authAPI, ensureCsrfToken, request } from './api';
import { deposerPdfDemande } from './depotPdfDemande';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const BASE = '/demandes-documents';
const REGLAGES = BASE + '/catalogue/reglages';
const demande = (id) => BASE + '/' + encodeURIComponent(id);
const post = (url, body) => request(url, { method: 'POST', body });
const CODES_RENOUVELLEMENT = new Set(['TOKEN_EXPIRED', 'TOKEN_MISSING', 'TOKEN_INVALID']);

const requeteListe = (etat, profil) => {
  const params = new URLSearchParams();
  if (etat) params.set('etat', etat);
  if (profil) params.set('profil', profil);
  const query = params.toString();
  return query ? BASE + '?' + query : BASE;
};

export const demandesDocuments = {
  lister: (etat, signal, profil) => request(requeteListe(etat, profil), { signal }),
  catalogueEnseignant: (signal) => request(BASE + '/catalogue/enseignant', { signal }),
  detail: (id, signal) => request(demande(id), { signal }),
  creer: (corps) => post(BASE, corps),
  geste: (id, geste, corps) => post(demande(id) + '/' + geste, corps),
  deposer: async (id, fichier, fraisRegles, { signal, surProgression } = {}) => {
    const envoyer = async () => deposerPdfDemande(API_BASE, demande(id), fichier, fraisRegles, await ensureCsrfToken(), signal, surProgression);
    signal?.throwIfAborted();
    try {
      return await envoyer();
    } catch (erreur) {
      if (signal?.aborted || erreur.status !== 401 || !CODES_RENOUVELLEMENT.has(erreur.response?.data?.code)) throw erreur;
      try {
        await authAPI.refreshToken();
      } catch {
        throw erreur;
      }
      signal?.throwIfAborted();
      surProgression?.(0);
      return envoyer();
    }
  },
  fichier: (id) => API_BASE + demande(id) + '/fichier',
  reglages: () => request(REGLAGES),
  regler: (code, actif) => request(REGLAGES + '/' + encodeURIComponent(code), {
    method: 'PUT', body: { exige_reglement_frais: actif },
  }),
};

export const titreDemande = (t, d) => d.code_catalogue ? t('demandes.catalogue.' + d.code_catalogue) : d.titre;
export const erreurDemande = (t, e) => t('demandes.erreurs.' + (e?.response?.data?.code ?? (e?.status === 404 ? 'INTROUVABLE' : 'defaut')), {
  defaultValue: t('demandes.erreurs.defaut'),
});


function ecouterReseau(actualiser) {
  window.addEventListener('online', actualiser);
  window.addEventListener('offline', actualiser);
  return () => {
    window.removeEventListener('online', actualiser);
    window.removeEventListener('offline', actualiser);
  };
}
export const useEnLigne = () => useSyncExternalStore(ecouterReseau, () => navigator.onLine);
