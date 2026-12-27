// Rôle : logique de la vue Mois du Planning : grille de six semaines, points de couleur d'un jour, bilan du mois.
import { toLocalISODate } from '../../../shared/session.js';
import { nAPasLieu } from './lieu';

const decaler = (date, jours) => {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
};

/** Marge de chaque côté du calendrier : à 6, les sept colonnes d'un écran de 320 font 44 de large, la cible d'un doigt (audit MOB-15, G4-4) */
export const MARGE_CALENDRIER = 6;
export const largeurCase = (largeurEcran) => (largeurEcran - 2 * MARGE_CALENDRIER) / 7;

/** Premier lundi de la grille d'un mois (6 semaines affichées) */
export const debutGrilleMois = (mois) => {
  const premier = new Date(mois.getFullYear(), mois.getMonth(), 1);
  return decaler(premier, -((premier.getDay() + 6) % 7));
};

/** Les 42 jours de la grille */
export const joursGrilleMois = (mois) => Array.from({ length: 42 }, (_, i) => decaler(debutGrilleMois(mois), i));

/** Jours sans cours : la case est teintée */
export const TYPES_LIBRES = new Set(['vacances', 'ferie']);

/** Points de couleur affichés sous un jour, puis « +n » au-delà */
export const POINTS_MAX = 3;

/** Ce que montre le point d'un cours : d'abord un report à ce jour, puis une séance qui a lieu, enfin une séance grisée */
const priorite = (s) => (s.status === 'reporte' ? 2 : nAPasLieu(s) ? 0 : 1);

/** Une séance par cours dans la journée (deux séances du même cours n'en font qu'un), la plus prioritaire */
export const coursDuJour = (liste) => {
  const parCours = new Map();
  for (const s of liste) {
    const cle = s.courseCode || s.course;
    const deja = parCours.get(cle);
    if (!deja || priorite(s) > priorite(deja)) parCours.set(cle, s);
  }
  return [...parCours.values()];
};

/**
 * Ce que montre une case : les premiers cours (un point chacun), l'examen s'il y en a un, et combien en
 * restent. `jourLibre` : l'icône des vacances ou du férié prend une place ; rien n'est caché, le reste passe dans « +n ».
 */
export const pointsDuJour = (liste, nbExamens = 0, jourLibre = false) => {
  const cours = coursDuJour(liste);
  const places = Math.max(0, POINTS_MAX - (nbExamens ? 1 : 0) - (jourLibre ? 1 : 0));
  return { cours: cours.slice(0, places), examen: nbExamens > 0, reste: Math.max(0, cours.length - places) };
};

/** Bilan du mois affiché : séances tenues ou prévues, examens, jours libres (jours du mois seulement) */
export const bilanMois = ({ mois, seances, examens, evenements }) => {
  const cle = toLocalISODate(mois).slice(0, 7);
  const duMois = (iso) => iso.slice(0, 7) === cle;
  const libres = joursGrilleMois(mois)
    .map(toLocalISODate)
    .filter((iso) => duMois(iso) && evenements.some((e) => TYPES_LIBRES.has(e.type) && e.date_debut <= iso && e.date_fin >= iso)).length;
  return {
    seances: seances.filter((s) => s.start && duMois(toLocalISODate(s.start)) && !nAPasLieu(s)).length,
    examens: examens.filter((x) => duMois(x.date)).length,
    joursLibres: libres,
  };
};
