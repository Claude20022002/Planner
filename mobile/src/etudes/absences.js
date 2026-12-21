/**
 * Absences de l'étudiant : met en forme la liste du serveur.
 * Le téléphone ne recalcule plus les présences. Il additionne les heures des séances reçues.
 */
import { localeEcran } from '../../../shared/dates.js';
import { deA } from '../quand';

const TYPES_SEANCE = new Set(['CM', 'TD', 'TP', 'Projet']);

const nomCours = (ligne) => String(ligne?.cours || '').trim();

/** CM, TD, TP ou Projet. Tout autre texte, y compris vide, reste absent de la ligne. */
export const typeSeance = (valeur) => {
  const texte = String(valeur ?? '').trim();
  return TYPES_SEANCE.has(texte) ? texte : '';
};

const heureChiffre = (valeur) => {
  const morceau = /^(\d{1,2}):(\d{2})/.exec(String(valeur || '').trim());
  if (!morceau) return '';
  const heures = Number(morceau[1]);
  const minutes = Number(morceau[2]);
  if (heures > 23 || minutes > 59) return '';
  return `${String(heures).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const TIRET_HEURE = ' \u2013 ';

/** « 08:00 – 09:45 », les chiffres du portail. Une seule heure lisible : elle seule, sans tiret. La forme parlée est `plageLue`. */
export const plageVisible = (debut, fin) => {
  const a = heureChiffre(debut);
  const b = heureChiffre(fin);
  if (a && b) return a + TIRET_HEURE + b;
  return a || b;
};

/** « de 8 h à 9 h 45 » pour le lecteur d'écran. Une seule heure : elle seule. */
export const plageLue = (debut, fin, langue) => deA(heureChiffre(debut), heureChiffre(fin), langue);

/** Une ligne du serveur, prête pour la liste et les diagrammes. Le motif ne sort que si l'état est refusé. */
const ligneAffichee = (ligne) => ({
  id: Number(ligne?.id_affectation) || null,
  date: ligne?.date ? String(ligne.date).slice(0, 10) : null,
  course: nomCours(ligne),
  courseCode: '',
  etat: ligne?.etat || '',
  peut_deposer: Boolean(ligne?.peut_deposer),
  peut_deposer_jusqu_au: ligne?.peut_deposer_jusqu_au || null,
  id_justificatif: ligne?.id_justificatif ?? null,
  motif_refus: ligne?.etat === 'refusee' ? String(ligne?.motif_refus || '') : '',
  heure_debut: ligne?.heure_debut || '',
  heure_fin: ligne?.heure_fin || '',
  type_seance: typeSeance(ligne?.type_seance),
});

/** Résumé d'affichage. Pas de taux : la route ne rend pas les présences. */
export const mettreEnForme = (liste) => {
  const absences = (Array.isArray(liste) ? liste : []).map(ligneAffichee);
  const parCours = new Map();
  for (const absence of absences) {
    const nom = absence.course || 'seance';
    if (!parCours.has(nom)) parCours.set(nom, { code: '', nom: absence.course, absences: [] });
    parCours.get(nom).absences.push(absence);
  }
  return {
    absences,
    parCours: [...parCours.values()].map((cours) => ({ ...cours, nombre: cours.absences.length })),
    totalAbsences: absences.length,
  };
};

/** Minutes entre deux heures « HH:MM ». 0 si l'une manque ou si la fin n'est pas après le début. */
export const minutesSeance = (debut, fin) => {
  const lire = (valeur) => {
    const morceau = /^(\d{1,2}):(\d{2})/.exec(String(valeur || '').trim());
    if (!morceau) return null;
    const heures = Number(morceau[1]);
    const minutes = Number(morceau[2]);
    if (heures > 23 || minutes > 59) return null;
    return heures * 60 + minutes;
  };
  const depart = lire(debut);
  const arrivee = lire(fin);
  if (depart == null || arrivee == null || arrivee <= depart) return 0;
  return arrivee - depart;
};

/**
 * Heures justifiées (état `justifiee`) et les autres, en minutes.
 * Une séance sans horaire compte pour zéro : elle reste dans la liste.
 */
export const syntheseHeures = (absences) => {
  let justifiees = 0;
  let nonJustifiees = 0;
  for (const absence of absences || []) {
    const minutes = minutesSeance(absence?.heure_debut, absence?.heure_fin);
    if (absence?.etat === 'justifiee') justifiees += minutes;
    else nonJustifiees += minutes;
  }
  return { justifiees, nonJustifiees };
};

/** Nombre d'heures, selon la langue. L'unité est dans le libellé, pas dans le chiffre. */
export const texteHeures = (minutes, langue) => {
  const heures = Math.max(0, Number(minutes) || 0) / 60;
  return heures.toLocaleString(localeEcran(langue), { maximumFractionDigits: 2 });
};

/** Groupes [clé AAAA-MM, absences], du plus récent au plus ancien. Sans date : clé vide, en dernier. */
export const groupesParMois = (absences) => {
  const map = new Map();
  for (const absence of absences || []) {
    const cle = absence?.date ? String(absence.date).slice(0, 7) : '';
    if (!map.has(cle)) map.set(cle, []);
    map.get(cle).push(absence);
  }
  return [...map.entries()].sort((a, b) => {
    if (!a[0]) return 1;
    if (!b[0]) return -1;
    return b[0].localeCompare(a[0]);
  });
};
