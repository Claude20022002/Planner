/**
 * Navigation au clavier dans le tableau du jour (EDT-09 P1, pas 4 ; avenant 1, § 4.5.1), pure. Le focus est sur
 * une case (focus itinérant : un seul arrêt de Tab), repérée par sa ligne `i` (ressource) et sa colonne `j`
 * (créneau). Haut et bas changent de ressource, gauche et droite de créneau (inversés en arabe), Début et Fin vont
 * au bout de la ligne (avec Ctrl, du tableau). Page précédente et suivante changent de jour et sautent les jours
 * sans créneau, y compris d'une semaine à l'autre (question 13). Sans voisin : null, et le défilement natif reste.
 */
import { cleDeCase, jourDe } from './modeleTableau.js';

/** Touches que le tableau traite pour se déplacer. */
export const TOUCHES_DE_NAVIGATION = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
export const TOUCHES_DE_JOUR = ['PageUp', 'PageDown'];

/**
 * @param {{ lignes: number, colonnes: number }} taille nombre de lignes et de colonnes
 * @param {{ i: number, j: number }} position la case qui a le focus
 * @param {string} touche une des TOUCHES_DE_NAVIGATION
 * @param {object} options rtl, ctrl
 * @returns {{ i: number, j: number } | null} la case suivante, ou null
 */
export const voisinTableau = ({ lignes, colonnes }, { i, j }, touche, { rtl = false, ctrl = false } = {}) => {
  if (!lignes || !colonnes) return null;
  let suivante = null;
  if (touche === 'ArrowUp') suivante = { i: i - 1, j };
  else if (touche === 'ArrowDown') suivante = { i: i + 1, j };
  else if (touche === 'ArrowLeft' || touche === 'ArrowRight') suivante = { i, j: j + ((touche === 'ArrowRight') !== rtl ? 1 : -1) };
  else if (touche === 'Home') suivante = { i: ctrl ? 0 : i, j: 0 };
  else if (touche === 'End') suivante = { i: ctrl ? lignes - 1 : i, j: colonnes - 1 };
  if (!suivante || suivante.i < 0 || suivante.j < 0 || suivante.i >= lignes || suivante.j >= colonnes) return null;
  return suivante.i === i && suivante.j === j ? null : suivante;
};

/** Clé de la case à une position du modèle, ou null. */
export const cleALaPosition = (modele, { i, j }) => {
  const ligne = modele.lignes[i];
  const colonne = modele.colonnes[j];
  return ligne && colonne ? cleDeCase(ligne.cle, modele.date, colonne.cle) : null;
};

/** Position d'une case du modèle, ou null. */
export const positionDe = (modele, cle) => {
  const laCase = modele.cases.get(cle);
  if (!laCase) return null;
  const i = modele.lignes.findIndex((l) => l.cle === laCase.cleLigne);
  const j = modele.colonnes.findIndex((c) => c.cle === laCase.bande);
  return i < 0 || j < 0 ? null : { i, j };
};

/** Case où la séance est ce jour-là (la première, si elle est sur plusieurs lignes), ou null. */
export const caseDeLaSeance = (modele, idAffectation) => {
  for (const laCase of modele.cases.values()) if (laCase.seances.some((s) => s.id_affectation === idAffectation)) return laCase.cle;
  return null;
};

const decaler = (date, jours) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};

/**
 * Jour ouvert suivant (`sens` = 1) ou précédent (-1) : le premier qui a un créneau, même dans une autre semaine (les
 * créneaux se répètent chaque semaine). Null si l'école n'a aucun créneau.
 */
export const jourVoisin = (jeu, date, sens) => {
  const ouverts = new Set((jeu.creneaux ?? []).map((c) => c.jour_semaine));
  for (let n = 1; n <= 7; n += 1) {
    const autre = decaler(date, n * sens);
    if (ouverts.has(jourDe(autre))) return autre;
  }
  return null;
};

/** Le premier jour après `date` qui porte au moins une séance dans le jeu (le bouton du jour vide), ou null. */
export const jourSuivantAvecSeances = (jeu, date) => (jeu?.seances ?? [])
  .map((s) => s.date_seance)
  .filter((d) => d > date)
  .sort()[0] ?? null;
