/**
 * Verdicts de la séance choisie sur toute la grille (EDT-09 E2, pas 4). Le jeu s'indexe une fois par semaine lue ;
 * chaque choix lance `calculerVerdicts` (tranches de 50 ms) et annule le calcul précédent. Au-delà de 400 ms sans
 * résultat, `lent` passe à vrai : la grille dit « Vérification… » (RI-51).
 */
import { useEffect, useMemo, useState } from 'react';
import { calculerVerdicts, indexerJeu } from './verdictsGrille.js';

const SEUIL_LENT_MS = 400;

export default function useVerdictsGrille({ donnees, modele, choisie, premiere, jeu }) {
  const jeuLu = jeu ?? donnees?.jeu;
  const index = useMemo(() => (jeuLu ? indexerJeu(jeuLu) : null), [jeuLu]);
  const [resultat, setResultat] = useState({ pour: null, verdicts: null, lent: false });

  useEffect(() => {
    if (!choisie || !index || !modele) return undefined;
    const controle = new AbortController();
    const minuteur = setTimeout(() => setResultat((r) => (r.pour === choisie ? r : { pour: null, verdicts: null, lent: true })), SEUIL_LENT_MS);
    calculerVerdicts(index, jeuLu, choisie, [...modele.cases.values()], { premiere, signal: controle.signal })
      .then((verdicts) => {
        if (verdicts) setResultat({ pour: choisie, verdicts, lent: false });
      })
      .finally(() => clearTimeout(minuteur));
    return () => {
      controle.abort();
      clearTimeout(minuteur);
    };
    // La case atteinte ne relance pas le calcul : elle ne sert qu'à le commencer par elle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, modele, choisie, jeuLu]);

  const aJour = choisie && resultat.pour === choisie;
  return { verdicts: aJour ? resultat.verdicts : null, lent: Boolean(choisie) && !aJour && resultat.lent };
}
