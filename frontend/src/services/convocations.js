/** Lectures des impressions d'EDT-06 (administration) : toutes les convocations, listes d'émargement d'une épreuve. */
import { request } from './api';

export const convocationsAPI = {
  getConvocations: (idSession) => request(`/examens/${idSession}/convocations`),
  getEmargement: (idSession) => request(`/examens/${idSession}/emargement`),
};
