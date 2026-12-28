/**
 * Jours des séances des parcours, calculés à partir du jour du passage : une date écrite en dur
 * finit par passer, et le serveur la refuse. Sans base ni navigateur : jours.test.mjs les essaie
 * jour par jour (plan docs/conception/qualite/fix-qua-parcours-dates.md).
 */

/** Le jour situé `jours` jours après `date` (AAAA-MM-JJ), ou avant si le nombre est négatif. */
export const plusTard = (date, jours) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};

/** Le férié posé par donneesGeneration.mjs : un lundi, où aucune séance ne se place. */
export const FERIE_ESSAI = "2027-03-15";

/** Les séances de donneesHoraires.mjs, à 9 h dans la salle de la classe des parcours. */
export const HORAIRES_SAISONNIERS = {
  avant: "2027-07-02",
  semaine: ["2027-07-05", "2027-07-06", "2027-07-07", "2027-07-08", "2027-07-09"],
  apres: "2027-07-12",
};

/** Les quatre jours où la classe a une séance de 0 h à 24 h : aucune autre séance n'y tient. */
export const joursDeLaClasse = (aujourdhui) => ({
  hier: plusTard(aujourdhui, -1),
  aujourdhui,
  demain: plusTard(aujourdhui, 1),
  aDistance: plusTard(aujourdhui, 7),
});

/** Nombre de jours depuis le lundi de la semaine : 0 le lundi, 6 le dimanche. */
const depuisLundi = (date) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;

/** Le premier lundi à partir de `date`, ce jour compris. */
const lundiDes = (date) => plusTard(date, (7 - depuisLundi(date)) % 7);

const JOURS_EVITES = [FERIE_ESSAI, HORAIRES_SAISONNIERS.avant, ...HORAIRES_SAISONNIERS.semaine, HORAIRES_SAISONNIERS.apres];
const NOMBRE_DE_LUNDIS = 6;

/**
 * Les jours des parcours « séances », « réservation », « report » et « publication » : six lundis, car
 * le créneau de la séance fixe est « lundi 9 h ». Ils commencent à J+8, après la dernière séance de 24 h
 * de la classe, et sautent les jours de `evites`. `refus` et `dateUlterieure` ouvrent chacun une
 * semaine de recherche, du lundi au vendredi.
 */
export const joursDesParcours = (aujourdhui, evites = JOURS_EVITES) => {
  const lundis = [];
  const limite = plusTard(aujourdhui, 365);
  for (let lundi = lundiDes(plusTard(aujourdhui, 8)); lundi <= limite && lundis.length < NOMBRE_DE_LUNDIS; lundi = plusTard(lundi, 7)) {
    if (!evites.includes(lundi)) lundis.push(lundi);
  }
  if (lundis.length < NOMBRE_DE_LUNDIS) {
    throw new Error(`Parcours : ${lundis.length} lundis libres sur ${NOMBRE_DE_LUNDIS} dans l'année qui suit le ${aujourdhui}. Revoir les jours évités dans jours.mjs.`);
  }
  const [seanceFixe, report, secondReport, publication, refus, dateUlterieure] = lundis;
  return { seanceFixe, reservation: plusTard(seanceFixe, 1), report, secondReport, publication, refus, dateUlterieure };
};

/** Une semaine plus tard si ce lundi est le férié. */
const horsFerie = (lundi) => (lundi === FERIE_ESSAI ? plusTard(lundi, 7) : lundi);

/** Studio : la semaine de ses séances, dans quatre semaines, et une semaine vide, trois semaines après. */
export const semainesDuStudio = (aujourdhui) => {
  const lundi = horsFerie(plusTard(aujourdhui, 28 - depuisLundi(aujourdhui)));
  return { lundi, vide: horsFerie(plusTard(lundi, 21)) };
};

/** IIIA : le premier lundi après demain, car la génération ne place rien avant demain (règle M-2). */
export const debutIiia = (aujourdhui) => horsFerie(lundiDes(plusTard(aujourdhui, 2)));
