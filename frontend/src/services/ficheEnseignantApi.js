/** Lecture et écriture de la fiche de contact du compte enseignant (MOB-22). */
import { request } from './api';

export const lireMaFiche = () => request('/moi/fiche-enseignant');
export const ecrireMaFiche = (corps) => request('/moi/fiche-enseignant', { method: 'PUT', body: corps });
export const deposerMonCv = (fichier) => request('/moi/fiche-enseignant/cv', {
  method: 'PUT',
  body: fichier,
  headers: { 'Content-Type': 'application/pdf' },
});
export const retirerMonCv = () => request('/moi/fiche-enseignant/cv', { method: 'DELETE' });
