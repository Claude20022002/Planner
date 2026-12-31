/** Diffusion d'un quiz fait seul : dates d'un champ datetime-local, à l'heure de l'écran. Fonctions pures. */

/** Valeur du champ → instant ISO ; vide : sans date. */
export const versInstant = (valeur) => (valeur ? new Date(valeur).toISOString() : null);

/** Instant → valeur du champ, à la minute. */
const versChamp = (instant) => {
  const d = new Date(instant);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

/** Date proposée à la réouverture : celle du quiz si elle est encore à venir, sinon aucune. */
export const finAProposer = (session, maintenant = new Date()) => (session.fermeture && new Date(session.fermeture) > maintenant ? versChamp(session.fermeture) : '');
