// Rôle : changer de mois en glissant le calendrier de côté (essai du 28 déc.) : il suit le doigt, sort, et le mois voisin entre par l'autre bord. Mouvement réduit : le mois change d'un coup.
import { useLayoutEffect, useRef } from 'react';
import { I18nManager, useWindowDimensions } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { COURBE, DUREE_MS, DUREE_RAPIDE_MS } from '../ui/mouvement';
import { DEPART, ECART_COTE } from '../verre/glisser';

/** Distance au-delà de laquelle lâcher change de mois ; en deçà, un geste vif (points par seconde) suffit */
const DISTANCE = 56;
const VITESSE = 500;
/** Sans mois de ce côté, le calendrier ne suit le doigt que d'un quart */
const RETENUE = 0.25;
const ELAN = Easing.bezier(...COURBE);

/** 1, le mois suivant ; -1, le précédent ; 0, le mois reste. De droite à gauche, le sens s'inverse. */
export const sensDuGlisse = ({ dx, vx, rtl }) => {
  'worklet';
  const assez = Math.abs(dx) > DISTANCE || (Math.abs(dx) > ECART_COTE && Math.abs(vx) > VITESSE);
  // Un doigt qui repart dans l'autre sens renonce
  if (!assez || dx * vx < 0) return 0;
  return dx < 0 === !rtl ? 1 : -1;
};

/** `rang` : le mois montré, un nombre qui grandit avec le temps ; `avant` et `apres` : un mois existe de ce côté ; `avancer(1 ou -1)`. */
export default function useGlisseMois({ rang, avant, apres, avancer }) {
  const reduire = useReducedMotion();
  const largeur = useWindowDimensions().width;
  const rtl = I18nManager.isRTL;
  const x = useSharedValue(0);
  // Le bord par où entre le mois demandé d'un glissé ; les flèches, elles, changent le mois sur place
  const entree = useRef(0);

  useLayoutEffect(() => {
    if (!entree.current) return;
    x.set(entree.current);
    entree.current = 0;
    x.set(withTiming(0, { duration: DUREE_MS, easing: ELAN }));
  }, [rang, x]);

  const passer = (sens, bord) => {
    entree.current = bord;
    avancer(sens);
  };
  const permis = (sens) => {
    'worklet';
    return sens > 0 ? apres : sens < 0 && avant;
  };

  const suivre = (e) => {
    'worklet';
    if (reduire) return;
    const vers = e.translationX < 0 === !rtl ? 1 : -1;
    x.set(permis(vers) ? e.translationX : e.translationX * RETENUE);
  };
  const lacher = (e) => {
    'worklet';
    const sens = e.canceled ? 0 : sensDuGlisse({ dx: e.translationX, vx: e.velocityX, rtl });
    if (!permis(sens)) {
      if (!reduire) x.set(withTiming(0, { duration: DUREE_MS, easing: ELAN }));
      return;
    }
    if (reduire) {
      scheduleOnRN(passer, sens, 0);
      return;
    }
    const bord = e.translationX < 0 ? -largeur : largeur;
    x.set(withTiming(bord, { duration: DUREE_RAPIDE_MS, easing: ELAN }, (fini) => {
      if (fini) scheduleOnRN(passer, sens, -bord);
    }));
  };
  // Franchement de côté : dès que le doigt descend, le geste appartient à la feuille (verre/useDescente.js)
  const geste = usePanGesture({ activeOffsetX: [-ECART_COTE, ECART_COTE], failOffsetY: [-DEPART, DEPART], onUpdate: suivre, onDeactivate: lacher });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return { geste, style };
}
