/**
 * Clavier de la grille du studio (EDT-09 E2, question 7). Un seul arrêt de tabulation (tabindex itinérant). Avant le
 * choix : flèches entre séances, Entrée ou Espace choisit la séance. Après : flèches entre cases (leur verdict
 * s'annonce), Échap rend le focus à la séance.
 * Sous 700 px (`enUneColonne`), les mêmes éléments en liste : haut et bas suivent les jours l'un après l'autre (§ 13).
 * Sans voisin, aucun `preventDefault()` : le défilement natif continue.
 */
import { useEffect, useRef, useState } from 'react';
import { TOUCHES_DE_NAVIGATION, cleDeLaCaseDe, elementsCasesDe, elementsDe, enListe, voisin } from './navigationGrille.js';

export default function useNavigationGrille({ modele, choisie, onChoisir, enUneColonne = false }) {
  const tous = choisie ? elementsCasesDe(modele) : elementsDe(modele);
  const elements = enUneColonne ? enListe(tous, modele.lignes.length) : tous;
  const [actif, setActif] = useState(null);
  const refs = useRef(new Map());
  const refocaliser = useRef(false);
  const cleActive = elements.some((e) => e.cle === actif) ? actif : elements[0]?.cle;

  // Après un changement de mode, le focus suit l'élément actif (la case de la séance, ou la séance)
  useEffect(() => {
    if (!refocaliser.current) return;
    refocaliser.current = false;
    refs.current.get(cleActive)?.focus();
  });

  const choisir = (seance) => {
    refocaliser.current = true;
    setActif(seance ? cleDeLaCaseDe(modele, seance) : `s${choisie?.id_affectation}`);
    onChoisir(seance);
  };

  const surTouche = (e) => {
    if (e.altKey || e.metaKey || e.defaultPrevented) return;
    const depuis = elements.find((x) => refs.current.get(x.cle) === e.target);
    if (!depuis) return;
    if (!choisie && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      choisir(depuis.seance);
      return;
    }
    if (choisie && e.key === 'Escape') {
      e.preventDefault();
      choisir(null);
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

  const refDe = (cle) => (noeud) => (noeud ? refs.current.set(cle, noeud) : refs.current.delete(cle));
  return { cleActive, refDe, surTouche, surFocus: setActif, choisir };
}
