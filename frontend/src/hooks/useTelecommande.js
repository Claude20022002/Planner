import { useEffect, useRef } from 'react';

/**
 * Clavier d'un écran projeté : Page suivante, Flèche droite et Espace lancent l'action principale, comme
 * les envoie une télécommande de présentation ; « ? » ouvre l'aide. Un appui prolongé ne compte qu'une fois.
 */

/** Ce qu'une touche demande : « avancer », « aide » ou null. `cible` est l'élément qui a le focus. */
export const actionDeTouche = ({ key, repeat, ctrlKey, altKey, metaKey }, cible, fenetreOuverte = false) => {
  if (repeat || ctrlKey || altKey || metaKey || fenetreOuverte) return null;
  // Un champ, une liste ou un lecteur garde ses touches
  if (cible?.closest?.('input, textarea, select, audio, video, [contenteditable="true"], [role="slider"]')) return null;
  if (key === '?') return 'aide';
  if (key === 'PageDown' || key === 'ArrowRight') return 'avancer';
  // Espace sur un bouton l'actionne déjà : il ne doit pas compter deux fois
  if (key === ' ') return cible?.closest?.('button, a, summary') ? null : 'avancer';
  return null;
};

export default function useTelecommande({ avancer, aide }) {
  const actions = useRef({ avancer, aide });
  actions.current = { avancer, aide };
  useEffect(() => {
    const ecouter = (e) => {
      const action = actionDeTouche(e, e.target, Boolean(document.querySelector('[role="dialog"]')));
      if (!action || !actions.current[action]) return;
      e.preventDefault();
      actions.current[action]();
    };
    window.addEventListener('keydown', ecouter);
    return () => window.removeEventListener('keydown', ecouter);
  }, []);
}
