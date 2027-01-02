/** Évalue et classe les créneaux et salles pour une séance dans le jeu après les changements en attente. */
import { evaluerGrille, evaluerPose } from '../../../../shared/planning/verdict/index.js';
import { cederAuNavigateur, creneauDeLaPose, estLaCaseDeLaSeance, posesDe } from './verdictsGrille.js';

const RANG = { possible: 0, possible_mais: 1, impossible: 2, actuel: 3 };
const ACTUEL = { verdict: 'actuel', violations: [] };
const parVerdict = (a, b) => RANG[a.verdict.verdict] - RANG[b.verdict.verdict];
const salleDe = (seance) => seance.id_salle ?? null;

export const trierCreneaux = (cases, verdicts) => [...cases].map(([cle, laCase]) => ({
  cle, laCase, verdict: verdicts.get(cle),
})).sort((a, b) => (
  parVerdict(a, b)
  || a.laCase.date.localeCompare(b.laCase.date)
  || a.laCase.heure_debut.localeCompare(b.laCase.heure_debut)
));

export const choixDeCreneaux = async ({ index, jeu, cases, seance, salle, signal }) => {
  const aEvaluer = [...cases.values()].filter((c) => salle !== salleDe(seance) || !estLaCaseDeLaSeance(seance, c));
  const poses = posesDe(jeu, { ...seance, id_salle: salle }, aEvaluer);
  const calcul = await evaluerGrille(index, poses.map(({ pose }) => pose), { signal, ceder: cederAuNavigateur, evaluerPose });
  if (!calcul) return null;
  const verdicts = new Map(poses.map(({ cle }, rang) => [cle, calcul.resultats[rang]]));
  for (const cle of cases.keys()) {
    if (!verdicts.has(cle)) verdicts.set(cle, ACTUEL);
  }
  return trierCreneaux(cases, verdicts);
};

export const choixDeSalles = ({ index, jeu, libelles, seance, laCase, langue }) => {
  if (!laCase) return [];
  const pose = { ...seance, date_seance: laCase.date, id_creneau: creneauDeLaPose(jeu, seance, laCase) };
  return Object.entries(libelles?.salles ?? {}).filter(([, salle]) => salle.nom?.trim())
    .map(([id, salle]) => ({
      id: Number(id), nom: salle.nom,
      verdict: evaluerPose(index, { ...pose, id_salle: Number(id) }),
    })).sort((a, b) => parVerdict(a, b) || a.nom.localeCompare(b.nom, langue));
};
