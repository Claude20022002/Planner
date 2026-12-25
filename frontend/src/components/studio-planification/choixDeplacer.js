/** Classe les créneaux du jeu et du lot pour la fenêtre de déplacement. */
import { calculerVerdicts, indexerJeu } from './verdictsGrille.js';

const RANG = { possible: 0, possible_mais: 1, impossible: 2, actuel: 3 };

export const trierCreneaux = (cases, verdicts) => [...cases].map(([cle, laCase]) => ({
  cle, laCase, verdict: verdicts.get(cle),
})).sort((a, b) => (
  RANG[a.verdict.verdict] - RANG[b.verdict.verdict]
  || a.laCase.date.localeCompare(b.laCase.date)
  || a.laCase.heure_debut.localeCompare(b.laCase.heure_debut)
));

export const choixDeCreneaux = async (jeu, cases, seance, signal) => {
  const verdicts = await calculerVerdicts(indexerJeu(jeu), jeu, seance, [...cases.values()], { signal });
  return verdicts ? trierCreneaux(cases, verdicts) : null;
};
