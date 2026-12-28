/**
 * Jours des séances de la classe des parcours, calculés à partir du jour du passage. Sans base ni
 * navigateur : jours.test.mjs les essaie jour par jour (plan docs/conception/qualite/fix-qua-parcours-seance-fixe.md).
 */

/** Le jour situé `jours` jours après `date` (AAAA-MM-JJ), ou avant si le nombre est négatif. */
export const plusTard = (date, jours) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};

/** Les quatre jours où la classe a une séance de 0 h à 24 h : aucune autre séance n'y tient. */
export const joursDeLaClasse = (aujourdhui) => ({
  hier: plusTard(aujourdhui, -1),
  aujourdhui,
  demain: plusTard(aujourdhui, 1),
  aDistance: plusTard(aujourdhui, 7),
});

// Des lundis : le créneau de la séance fixe est « lundi 9 h ». Les horaires saisonniers prennent la salle en juillet.
const PREMIER_LUNDI = "2027-01-25";
const DERNIER_LUNDI = "2027-06-28";

/**
 * Le jour du parcours « publication » : le premier lundi à venir où la classe est libre. Le serveur
 * refuse une date passée et une séance de plus un jour déjà plein.
 */
export const jourDePublication = (aujourdhui) => {
  const pris = Object.values(joursDeLaClasse(aujourdhui));
  for (let lundi = PREMIER_LUNDI; lundi <= DERNIER_LUNDI; lundi = plusTard(lundi, 7)) {
    if (lundi > aujourdhui && !pris.includes(lundi)) return lundi;
  }
  throw new Error(`Parcours « publication » : aucun lundi libre entre le ${PREMIER_LUNDI} et le ${DERNIER_LUNDI} pour un passage le ${aujourdhui}. Avancer ces deux dates dans jours.mjs.`);
};
