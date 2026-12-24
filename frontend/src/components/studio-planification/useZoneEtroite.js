/**
 * Largeur de la zone de la grille du studio (EDT-09 E2, plan de travail § 13) : sous 700 px, la semaine passe en liste.
 * C'est la zone qui compte, et non l'écran (guide `size-aware-styling`) ; une requête de conteneur ne changerait que le
 * style, pas les rôles, d'où la mesure en JavaScript. Première mesure avant l'affichage, pour éviter un éclair de grille.
 */
import { useLayoutEffect, useRef, useState } from 'react';

export const SEUIL_ETROIT = 700;

export default function useZoneEtroite(seuil = SEUIL_ETROIT) {
  const ref = useRef(null);
  const [etroite, setEtroite] = useState(false);
  useLayoutEffect(() => {
    const noeud = ref.current;
    if (!noeud) return undefined;
    setEtroite(noeud.getBoundingClientRect().width < seuil);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observateur = new ResizeObserver(([entree]) => setEtroite(entree.contentRect.width < seuil));
    observateur.observe(noeud);
    return () => observateur.disconnect();
  }, [seuil]);
  return { ref, etroite };
}
