import { useCallback, useRef, useState } from 'react';

/**
 * Parcours au clavier d'une liste de cartes (STA-03, grille § 6.7, points 2 et 3) :
 * la liste est un seul arrêt de tabulation, les flèches déplacent le focus de carte en carte,
 * Début et Fin vont aux extrémités. Chaque carte reste un bouton : Entrée et Espace l'ouvrent,
 * sans `onClick` posé sur une `div`.
 */
export default function useListeClavier(longueur) {
  const [actif, setActif] = useState(0);
  const refs = useRef([]);

  const place = useCallback(
    (index) => {
      if (longueur === 0) return;
      const suivant = Math.min(Math.max(index, 0), longueur - 1);
      setActif(suivant);
      refs.current[suivant]?.focus();
    },
    [longueur]
  );

  const onKeyDown = useCallback(
    (evenement) => {
      const position = refs.current.indexOf(document.activeElement);
      if (evenement.key === 'ArrowDown') {
        evenement.preventDefault();
        place(position + 1);
      } else if (evenement.key === 'ArrowUp') {
        evenement.preventDefault();
        place(position - 1);
      } else if (evenement.key === 'Home') {
        evenement.preventDefault();
        place(0);
      } else if (evenement.key === 'End') {
        evenement.preventDefault();
        place(longueur - 1);
      }
    },
    [place, longueur]
  );

  /** `ref` de la carte d'indice donné : une seule carte porte `tabIndex` 0 (tabindex mobile) */
  const ref = (index) => (element) => {
    refs.current[index] = element;
  };

  return { actif, setActif, onKeyDown, ref };
}
