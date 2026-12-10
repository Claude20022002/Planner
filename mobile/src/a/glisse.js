import { useState } from 'react';
import { I18nManager, PanResponder } from 'react-native';

import { decalerJours } from './jours';

/**
 * Glissé d'un jour à l'autre sur le fil de Maintenant (A14 du plan mob-version-a.md, § 4.4 ;
 * question 6) : vers la gauche, le jour suivant ; vers la droite, le précédent ; à l'inverse de
 * droite à gauche (RI-42). Le glissé n'est jamais le seul geste : les jours de la bande et les
 * boutons de semaine restent (RI-40). Sans dépendance : PanResponder de React Native.
 * Seul un geste nettement horizontal est pris : le défilement vertical de l'écran reste libre.
 */

// Distance (dp) ou vitesse (dp/ms) qui décident le changement de jour
const DISTANCE = 60;
const VITESSE = 0.5;
// En dessous, le geste n'est pas encore un glissé : on laisse défiler
const AMORCE = 20;

/** Est-ce un geste horizontal ? (règle pure) */
export const estHorizontal = (dx, dy) => Math.abs(dx) > AMORCE && Math.abs(dx) > 2 * Math.abs(dy);

/** Sens du changement de jour pour un glissé fini : 1 (suivant), -1 (précédent) ou 0 (règle pure) */
export const sensGlisse = (dx, vx, rtl = false) => {
  const vers = dx <= -DISTANCE || vx <= -VITESSE ? 1 : dx >= DISTANCE || vx >= VITESSE ? -1 : 0;
  return rtl ? -vers : vers;
};

/**
 * Les gestes à poser sur la vue du fil : `<View {...useGlisseJours(setChoisi).panHandlers}>`.
 * Reçoit le modificateur d'état du jour choisi (stable) : le répondeur est créé une fois.
 */
export default function useGlisseJours(setChoisi) {
  const [repondeur] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => estHorizontal(g.dx, g.dy),
      onPanResponderTerminationRequest: () => true,
      onPanResponderRelease: (_, g) => {
        const sens = sensGlisse(g.dx, g.vx, I18nManager.isRTL);
        if (sens) setChoisi((jour) => decalerJours(jour, sens));
      },
    })
  );
  return repondeur;
}
