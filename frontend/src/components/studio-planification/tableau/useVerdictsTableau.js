/**
 * Verdicts de la séance choisie sur tout le tableau du jour (EDT-09 P1, pas 3). Le jeu s'indexe une fois par
 * semaine lue ; chaque choix lance `calculerVerdictsTableau` et annule le calcul précédent. Chaque tranche range ses
 * verdicts dans une table par ligne (`fusionnerVerdicts`) : seules les rangées touchées se rendent à nouveau. Tant
 * qu'une case n'a pas son verdict, elle dit « Vérification… » (`actif` vrai, pas de verdict). Pas de seuil de lenteur :
 * le remplissage par rangées est le seul chemin (question 7).
 */
import { useEffect, useMemo, useState } from 'react';
import { evaluerPose } from '../../../../../shared/planning/verdict/index.js';
import { estLaCaseDeLaSeance, indexerJeu } from '../verdictsGrille.js';
import { calculerVerdictsTableau, fusionnerVerdicts, lignesCibles, poseVers } from './verdictsTableau.js';

const AUCUN = new Map();

/**
 * @param {object} options jeu, modele, choisie (séance ou null), premiere (clé de la case atteinte)
 * @returns {object} parLigne (Map ligne → Map case → verdict), actif, complet, verdictDe(cle) (calculé ou null) et
 *   verdictMaintenant(cle) (calculé, sinon évalué tout de suite pour cette seule case : une dépose plus rapide que le calcul)
 */
export default function useVerdictsTableau({ jeu, modele, choisie, premiere = null }) {
  const index = useMemo(() => (jeu ? indexerJeu(jeu) : null), [jeu]);
  const [etat, setEtat] = useState({ pour: null, modele: null, parLigne: AUCUN, complet: false });

  useEffect(() => {
    if (!choisie || !index || !modele) return undefined;
    const controle = new AbortController();
    const surTranche = (arrivees) => {
      if (controle.signal.aborted) return;
      setEtat((e) => ({
        pour: choisie, modele, complet: false,
        parLigne: fusionnerVerdicts(e.pour === choisie && e.modele === modele ? e.parLigne : AUCUN, arrivees),
      }));
    };
    calculerVerdictsTableau(index, jeu, modele, choisie, { premiere, signal: controle.signal, surTranche })
      .then((tous) => {
        if (tous && !controle.signal.aborted) setEtat((e) => ({ ...e, complet: true }));
      });
    return () => controle.abort();
    // La case atteinte ne relance pas le calcul : elle ne sert qu'à le commencer par elle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, modele, choisie]);

  const aJour = Boolean(choisie) && etat.pour === choisie && etat.modele === modele;
  const parLigne = aJour ? etat.parLigne : AUCUN;
  return useMemo(() => {
    const verdictDe = (cle) => {
      const laCase = modele?.cases.get(cle);
      return laCase ? parLigne.get(laCase.cleLigne)?.get(cle) ?? null : null;
    };
    const verdictMaintenant = (cle) => {
      const laCase = modele?.cases.get(cle);
      if (!laCase || !choisie || !index) return null;
      const deja = verdictDe(cle);
      if (deja) return deja;
      if (estLaCaseDeLaSeance(choisie, laCase)) return { verdict: 'actuel', violations: [] };
      if (!lignesCibles(modele, choisie).has(laCase.cleLigne)) return { verdict: 'horsLigne', violations: [] };
      const pose = { ...choisie, ...poseVers(jeu, modele, choisie, cle) };
      delete pose.horsPortee;
      return evaluerPose(index, pose);
    };
    return { parLigne, actif: Boolean(choisie), complet: aJour && etat.complet, verdictDe, verdictMaintenant };
  }, [parLigne, choisie, aJour, etat.complet, modele, index, jeu]);
}
