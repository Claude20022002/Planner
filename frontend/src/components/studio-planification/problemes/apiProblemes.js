/**
 * Appel de la route des problèmes du studio (EDT-09 P2) : `GET /api/studio-planification/problemes`, par
 * `request` d'`api.js` (non modifié). L'appel accepte un signal pour être annulé quand la semaine change.
 */
import { request } from '../../../services/api';

export const lireProblemes = (semaine, { signal } = {}) =>
  request(`/studio-planification/problemes?semaine=${encodeURIComponent(semaine)}`, { signal });
