/**
 * Clavier de la grille du studio (EDT-09 E2, question 7). Un seul arrêt de tabulation (tabindex itinérant). Avant le
 * choix : flèches entre séances, Entrée ou Espace choisit la séance. Après : flèches entre cases (leur verdict
 * s'annonce), Échap rend le focus à la séance.
 * Sous 700 px (`enUneColonne`), les mêmes éléments en liste : haut et bas suivent les jours l'un après l'autre (§ 13).
 * Sans voisin, aucun `preventDefault()` : le défilement natif continue.
 * `refDe`, `surFocus` et `choisir` gardent la même identité d'un rendu à l'autre : les cases, mémorisées, ne se rendent
 * à nouveau que si ce qui les concerne change (mesure du 23 déc., bench/studio/mesures.md).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TOUCHES_DE_NAVIGATION, actionEntree, cleDeLaCaseDe, elementsCasesDe, elementsDe, enListe, voisin } from './navigationGrille.js';

export default function useNavigationGrille({ modele, choisie, onChoisir, peutEcrire, onDeposer, enUneColonne = false }) {
  const elements = useMemo(() => {
    const tous = choisie ? elementsCasesDe(modele) : elementsDe(modele);
    return enUneColonne ? enListe(tous, modele.lignes.length) : tous;
  }, [modele, choisie, enUneColonne]);
  const [actif, setActif] = useState(null);
  const refs = useRef(new Map());
  const rappels = useRef(new Map());
  const refocaliser = useRef(false);
  const dernier = useRef({ modele, choisie, onChoisir });
  const cleActive = elements.some((e) => e.cle === actif) ? actif : elements[0]?.cle;

  // Après un changement de mode, le focus suit l'élément actif (la case de la séance, ou la séance)
  useEffect(() => {
    if (!refocaliser.current) return;
    refocaliser.current = false;
    refs.current.get(cleActive)?.focus();
  });

  // Les valeurs du dernier rendu, lues par `choisir` sans changer son identité
  useLayoutEffect(() => {
    dernier.current = { modele, choisie, onChoisir };
  });

  const choisir = useCallback((seance) => {
    const { modele: m, choisie: c, onChoisir: rappel } = dernier.current;
    refocaliser.current = true;
    setActif(seance ? cleDeLaCaseDe(m, seance) : `s${c?.id_affectation}`);
    rappel(seance);
  }, []);

  const surTouche = (e) => {
    if (e.altKey || e.metaKey || e.defaultPrevented) return;
    if (choisie && e.key === 'Escape' && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      choisir(null);
      return;
    }
    const depuis = elements.find((x) => refs.current.get(x.cle) === e.target);
    if (!depuis) return;
    const action = actionEntree(e, depuis, choisie, peutEcrire);
    if (action === 'deposer') {
      e.preventDefault();
      onDeposer(depuis.laCase);
      return;
    }
    if (action === 'choisir' || (!choisie && e.key === ' ' && !e.ctrlKey && !e.shiftKey)) {
      e.preventDefault();
      choisir(depuis.seance);
      return;
    }
    if (!TOUCHES_DE_NAVIGATION.includes(e.key) || e.shiftKey || (e.ctrlKey && !['Home', 'End'].includes(e.key))) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const suivant = voisin(elements, depuis.cle, e.key, { rtl, ctrl: e.ctrlKey });
    if (!suivant) return;
    e.preventDefault();
    setActif(suivant);
    const cible = refs.current.get(suivant);
    cible?.focus();
    cible?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  // Un rappel par clé, toujours le même : React ne détache ni ne rattache la référence à chaque rendu
  const refDe = useCallback((cle) => {
    if (!rappels.current.has(cle)) rappels.current.set(cle, (noeud) => (noeud ? refs.current.set(cle, noeud) : refs.current.delete(cle)));
    return rappels.current.get(cle);
  }, []);
  return { cleActive, refDe, surTouche, surFocus: setActif, choisir };
}
