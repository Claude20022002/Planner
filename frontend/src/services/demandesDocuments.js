// Appels DOC-03, avec la session et la protection CSRF du client commun.
import { useSyncExternalStore } from 'react';
import { request } from './api';

const BASE = '/demandes-documents';
const REGLAGES = BASE + '/catalogue/reglages';
const demande = (id) => BASE + '/' + encodeURIComponent(id);
const post = (url, body, headers) => request(url, { method: 'POST', body, headers });

export const demandesDocuments = {
  lister: (etat, signal) => request(etat ? BASE + '?etat=' + encodeURIComponent(etat) : BASE, { signal }),
  detail: (id, signal) => request(demande(id), { signal }),
  creer: (corps) => post(BASE, corps),
  geste: (id, geste, corps) => post(demande(id) + '/' + geste, corps),
  deposer: (id, fichier, fraisRegles) => {
    const params = new URLSearchParams({ nom: fichier.name });
    if (fraisRegles) params.set('frais_regles', 'true');
    return post(demande(id) + '/delivrer?' + params, fichier, { 'Content-Type': 'application/pdf' });
  },
  fichier: (id) => (import.meta.env.VITE_API_URL || '/api') + demande(id) + '/fichier',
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
