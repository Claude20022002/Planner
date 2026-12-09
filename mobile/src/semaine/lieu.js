// Rôle : textes et états d'une séance du Planning (lieu, séance en cours) ; sans point médian entre deux mots.

/** Lieu d'une séance : « Distanciel, lien » ou « Salle, bâtiment » ; vide s'il n'y en a pas */
export const lieuSeance = (s, t) => (s.distanciel ? [t('app.distanciel'), s.mention] : [s.room, s.building]).filter(Boolean).join(', ');

/** Une séance est en cours entre son début (compris) et sa fin (exclue), sauf si elle est annulée */
export const estEnCours = (s, maintenant) => Boolean(s.start && s.end && s.status !== 'annule' && maintenant >= s.start && maintenant < s.end);
