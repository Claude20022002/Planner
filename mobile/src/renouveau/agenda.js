// Rôle : calcul de la semaine du renouveau : le lundi d'une date, les six jours affichés (lundi → samedi),
// la clé de la copie hors ligne — la même que celle qu'écrit le préchargement de l'application existante —
// et la répartition des séances, des événements et des examens par jour. Fonctions pures : ni écran, ni réseau.
import { byStart, toLocalISODate } from '../../../shared/session.js';

/** Six jours : du lundi au samedi, comme l'onglet Planning de l'application existante */
export const JOURS_SEMAINE = 6;

/** Le lundi de la semaine d'une date, à minuit */
export const lundiDe = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};

/** La même date, `jours` plus loin (négatif : plus tôt) */
export const decaler = (date, jours) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + jours);
  return d;
};

/** La clé de la copie hors ligne d'une semaine : `semaine.AAAA-MM-JJ`, celle de l'existant */
export const cleSemaine = (lundi) => `semaine.${toLocalISODate(lundi)}`;

/** Les bornes de la lecture : du lundi au samedi */
export const borneSemaine = (lundi) => ({ du: lundi, au: decaler(lundi, JOURS_SEMAINE - 1) });

/** Les six dates de la semaine, en « AAAA-MM-JJ » */
export const joursDeLaSemaine = (lundi) => Array.from({ length: JOURS_SEMAINE }, (_, rang) => toLocalISODate(decaler(lundi, rang)));

/** Le jour d'une séance : son champ `date`, ou la date de son début */
export const jourDeSeance = (seance) => seance?.date || (seance?.start ? toLocalISODate(seance.start) : null);

const jourDExamen = (examen) => String(examen?.date ?? '').slice(0, 10);
const couvre = (evenement, iso) => {
  const debut = String(evenement?.date_debut ?? '').slice(0, 10);
  const fin = String(evenement?.date_fin ?? '').slice(0, 10);
  return Boolean(debut) && Boolean(fin) && debut <= iso && fin >= iso;
};

/**
 * Les jours de la semaine qui ont quelque chose, dans l'ordre : les événements, puis les examens, puis les
 * séances dans l'ordre des heures — l'ordre du détail d'un jour de l'application existante. Un événement
 * qui couvre plusieurs jours apparaît dans chacun d'eux ; un jour sans rien n'est pas renvoyé.
 */
export const repartirParJour = ({ seances = [], evenements = [], examens = [] } = {}, jours = []) =>
  jours
    .map((iso) => ({
      iso,
      evenements: evenements.filter((evenement) => couvre(evenement, iso)),
      examens: examens.filter((examen) => jourDExamen(examen) === iso),
      seances: seances.filter((seance) => jourDeSeance(seance) === iso).sort(byStart),
    }))
    .filter((jour) => jour.evenements.length || jour.examens.length || jour.seances.length);
