// Rôle : textes et états d'une séance du Planning (lieu, séance en cours) ; sans point médian entre deux mots.

/** Lieu d'une séance : « Distanciel, lien » ou « Salle, bâtiment » ; vide s'il n'y en a pas */
export const lieuSeance = (s, t) => (s.distanciel ? [t('app.distanciel'), s.mention] : [s.room, s.building]).filter(Boolean).join(', ');

/**
 * Une séance qui n'aura pas lieu à sa date : annulée, ou reportée à une date encore inconnue. Pour l'école, un cours
 * se reporte, il ne s'annule pas (chef, 26 déc.) : une seule carte, à sa place, grisée et dite « Reportée ».
 */
export const nAPasLieu = (s) => ['annule', 'a_reprogrammer'].includes(s.status);

/** Une séance est en cours entre son début (compris) et sa fin (exclue), sauf si elle n'a pas lieu */
export const estEnCours = (s, maintenant) => Boolean(s.start && s.end && !nAPasLieu(s) && maintenant >= s.start && maintenant < s.end);
