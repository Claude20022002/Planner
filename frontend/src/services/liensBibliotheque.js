// Accès aux liens de l'école avec le client de session et de protection CSRF de Planner.
import { request } from './api';

const lecture = '/bibliotheque/liens';
const gestion = '/bibliotheque/gestion/liens';

export const liensBibliothequeApi = {
  liste: ({ administrer, page, signal }) => request(`${administrer ? gestion : lecture}?${new URLSearchParams({ page })}`, { signal }),
  creer: (body) => request(gestion, { method: 'POST', body }),
  modifier: (uid, body) => request(`${gestion}/${encodeURIComponent(uid)}`, { method: 'PATCH', body }),
};
