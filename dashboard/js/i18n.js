/**
 * Textes FR / EN du tableau de bord (un seul fichier).
 */

const FR = {
  titre: 'Banc d’essai du solveur',
  sousTitre: 'Résultats MOT-14 · lecture hors ligne',
  bandeauFictif: 'Données fictives',
  themeClair: 'Clair',
  themeSombre: 'Sombre',
  lang: 'EN',
  score: 'Score',
  porte: 'Porte de fiabilité',
  filtres: 'Filtres',
  tous: 'Tous',
  scenario: 'Scénario',
  tension: 'Tension',
  solveur: 'Solveur',
  fils: 'Fils',
  profil: 'Profil',
  vueTemps: 'Temps vs taille',
  vueAnytime: 'Qualité vs temps',
  vueGap: 'Évolution du gap',
  vueMemoire: 'Mémoire',
  vueComparaison: 'Comparaison',
  vueReussite: 'Taux de réussite',
  tableauSecours: 'Tableau de secours',
  aucuneDonnee: 'Aucune donnée pour ces filtres.',
  definitions: 'Définitions',
  environnement: 'Environnement',
  hypotheses: 'Hypothèses',
  nRuns: 'exécutions',
  porteNonFiable: 'NON FIABLE — la note est suspendue',
  porteFiable: 'FIABLE',
  porteNonEvalue: 'NON ÉVALUÉ',
  ajustement: 'Ajustement t = a·n^b',
  icB: 'IC de b',
  bandeGap: 'Bandes : 0–1 % excellent · 1–3 % très bon · 3–5 % bon · 5–10 % à examiner · >10 % insuffisant',
  afficherPoints: 'Afficher les points (survol / option)',
};

const EN = {
  ...FR,
  titre: 'Solver benchmark',
  sousTitre: 'MOT-14 results · offline',
  bandeauFictif: 'Synthetic data',
  themeClair: 'Light',
  themeSombre: 'Dark',
  lang: 'FR',
  score: 'Score',
  porte: 'Reliability gate',
  filtres: 'Filters',
  tous: 'All',
  scenario: 'Scenario',
  tension: 'Tension',
  solveur: 'Solver',
  fils: 'Threads',
  profil: 'Profile',
  vueTemps: 'Time vs size',
  vueAnytime: 'Quality vs time',
  vueGap: 'Gap evolution',
  vueMemoire: 'Memory',
  vueComparaison: 'Comparison',
  vueReussite: 'Success rate',
  tableauSecours: 'Fallback table',
  aucuneDonnee: 'No data for these filters.',
  definitions: 'Definitions',
  environnement: 'Environment',
  hypotheses: 'Hypotheses',
  nRuns: 'runs',
  porteNonFiable: 'UNRELIABLE — score suspended',
  porteFiable: 'RELIABLE',
  porteNonEvalue: 'NOT EVALUATED',
  ajustement: 'Fit t = a·n^b',
  icB: 'CI for b',
  bandeGap: 'Bands: 0–1% excellent · 1–3% very good · 3–5% good · 5–10% review · >10% insufficient',
  afficherPoints: 'Show points (hover / option)',
};

let langue = 'fr';

export function setLangue(l) {
  langue = l === 'en' ? 'en' : 'fr';
}

export function getLangue() {
  return langue;
}

export function t(cle) {
  const table = langue === 'en' ? EN : FR;
  return table[cle] ?? cle;
}

export function basculerLangue() {
  setLangue(langue === 'fr' ? 'en' : 'fr');
  return langue;
}
