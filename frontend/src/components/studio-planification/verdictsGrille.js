/**
 * Verdicts de la grille du studio (EDT-09 E2, pas 4), purs. Une séance choisie est posée sur chaque case de la
 * semaine ; l'évaluateur unique (`shared/planning/verdict`, toutes les règles de `validerAffectation`) rend
 * « possible », « possible_mais » ou « impossible ». Le calcul passe par tranches de 50 ms (`evaluerGrille`), la
 * case atteinte d'abord ; un nouveau choix annule le calcul en cours (`signal`).
 */
import { evaluerGrille, evaluerPose, indexerJeu } from '../../../../shared/planning/verdict/index.js';

export { indexerJeu };

/** `scheduler.yield()` quand le navigateur l'a (guide `break-up-long-tasks`), sinon `setTimeout` (Safari, Firefox). */
export const cederAuNavigateur = () => (globalThis.scheduler?.yield
  ? globalThis.scheduler.yield()
  : new Promise((fin) => setTimeout(fin, 0)));

/**
 * Créneau de la pose dans une case : celui du régime du groupe de la séance, même jour et même bande. Une vue
 * d'enseignant ou de salle mêle des régimes ; la case garde alors le créneau qui convient au groupe posé.
 */
export const creneauDeLaPose = (jeu, seance, laCase) => {
  const regime = jeu.groupes.find((g) => g.id_groupe === seance.id_groupe)?.regime;
  const ici = jeu.creneaux.find((c) => c.jour_semaine === laCase.jour && `${c.heure_debut}-${c.heure_fin}` === laCase.ligne
    && (!regime || c.regime === regime));
  return ici?.id_creneau ?? laCase.id_creneau;
};

/** La séance posée sur chaque case ; la case atteinte (`premiere`) d'abord. */
export const posesDe = (jeu, seance, cases, premiere = null) => {
  const liste = cases.map((c) => ({
    cle: `${c.date}|${c.ligne}`,
    pose: { ...seance, date_seance: c.date, id_creneau: creneauDeLaPose(jeu, seance, c) },
  }));
  const i = liste.findIndex((p) => p.cle === premiere);
  return i > 0 ? [liste[i], ...liste.slice(0, i), ...liste.slice(i + 1)] : liste;
};

/** La case où la séance est déjà : son verdict n'a pas de sens, la grille la marque « actuel ». */
export const estLaCaseDeLaSeance = (seance, laCase) => laCase.seances.some((s) => s.id_affectation === seance.id_affectation);

/**
 * @param {object} index jeu indexé (`indexerJeu`, une fois par semaine lue)
 * @param {object} jeu le jeu de la semaine
 * @param {object} seance la séance choisie
 * @param {object[]} cases les cases du modèle de la grille
 * @param {object} options premiere, signal, ceder, evaluerPose (remplaçable dans les tests)
 * @returns {Promise<Map<string, {verdict: string, violations: object[]}> | null>} null si annulé
 */
export const calculerVerdicts = async (index, jeu, seance, cases, options = {}) => {
  const { premiere = null, signal = null, ceder = cederAuNavigateur, evaluer = evaluerPose } = options;
  const aEvaluer = cases.filter((c) => !estLaCaseDeLaSeance(seance, c));
  const poses = posesDe(jeu, seance, aEvaluer, premiere);
  const sortie = await evaluerGrille(index, poses.map((p) => p.pose), { signal, ceder, evaluerPose: evaluer });
  if (!sortie) return null;
  const verdicts = new Map(poses.map((p, i) => [p.cle, sortie.resultats[i]]));
  for (const c of cases.filter((x) => estLaCaseDeLaSeance(seance, x))) verdicts.set(`${c.date}|${c.ligne}`, { verdict: 'actuel', violations: [] });
  return verdicts;
};
