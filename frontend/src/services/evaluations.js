// Appels privés du site aux évaluations, avec la session et le CSRF existants.
import { request } from './api';

const chemin = (suffixe) => '/evaluations' + suffixe;
export const semestre = (id) => '/contextes/' + id;
export const mandat = (id, idMandat) => semestre(id) + '/mandats/' + idMandat;

export const lireEvaluation = (suffixe, signal) => request(chemin(suffixe), { signal });

export const listerEvaluations = (suffixe, page, signal, filtres) =>
  lireEvaluation(suffixe + '?' + new URLSearchParams({ ...filtres, page }), signal);

export const ecrireEvaluation = (suffixe, body, method = 'POST') =>
  request(chemin(suffixe), { method, body });

export const delivrerReleveAcademique = (body) => request('/documents/releves-academiques', { method: 'POST', body });
