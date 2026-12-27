// Rôle : ouvrir la page d'un cours à la bonne hauteur quand l'adresse demande une partie (`partie=supports`…, anciens onglets de MOB-22).
import { useRef } from 'react';

/** Où se trouve aujourd'hui le contenu de chaque ancien onglet ; le Flux mêlait supports et annonces */
const PLACES = { flux: ['supports', 'annonces'], supports: ['supports'], questions: ['questions'], aPropos: ['enseignant'] };

/** La partie à montrer, parmi celles que la page affiche ; undefined : le haut de la page */
export const partieVisee = (demandee, affichees) => (Object.hasOwn(PLACES, demandee ?? '') ? PLACES[demandee].find((p) => affichees.includes(p)) : undefined);

/**
 * `poser(cle)` : les propriétés à étaler sur la partie, enfant direct de la zone qui défile. La place suit
 * la partie tant qu'elle bouge (copie, puis réponse du réseau), et s'arrête dès que le doigt fait défiler.
 */
export function useHauteur(visee) {
  const zone = useRef(null);
  const touche = useRef(false);
  const poser = (cle) => (cle === visee ? {
    onLayout: (e) => {
      if (!touche.current) zone.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: false });
    },
  } : {});
  return { zone, poser, surGlisser: () => { touche.current = true; } };
}
