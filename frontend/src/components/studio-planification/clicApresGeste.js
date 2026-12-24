/**
 * Le clic qui suit un glisser (EDT-09 E3b, parcours de l'équipe 4, 24 déc.). La carte saisie capture le pointeur :
 * au lâcher, le navigateur lui envoie un clic, qui rechoisirait la séance et reprendrait le focus (le champ de
 * justification du forçage compris). Seul ce clic est avalé : l'écouteur part au premier clic ou au tour suivant,
 * qu'un clic soit venu ou non (pointercancel, lâcher sans clic). Un vrai clic, plus tard, passe.
 */

/** Avale le prochain clic sur `cible` s'il arrive avant le tour suivant ; rend la fonction qui retire l'écouteur. */
export const avalerClicApresGeste = (cible = globalThis.window, planifier = (f) => setTimeout(f, 0)) => {
  if (!cible?.addEventListener) return () => {};
  const avaler = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
  const options = { capture: true, once: true };
  cible.addEventListener('click', avaler, options);
  const retirer = () => cible.removeEventListener('click', avaler, options);
  planifier(retirer);
  return retirer;
};
