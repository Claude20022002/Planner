// Rôle : ouvrir le détail d'un cours depuis une séance touchée (Aujourd'hui, Planning).
import { retenirSeance } from './donnees';

export const ouvrirSeance = (router, seance) => {
  retenirSeance(seance);
  router.push({ pathname: '/seance/[id]', params: { id: String(seance.id), date: seance.date ?? '' } });
};
