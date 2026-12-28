// Rôle : le mouvement d'une feuille du bas (essai du 27 déc.) : elle monte, suit le doigt sur le fil d'animation, puis descend à sa vitesse avant de se fermer.
import { useCallback, useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { COURBE, DUREE_LENTE_MS, DUREE_MS } from '../ui/mouvement';
import { creerFermeture } from './fermeture';
import { DEPART, doitFermer, dureeDescente, ECART_COTE, suivreDoigt } from './glisser';

const SEUIL = [-DEPART, DEPART];
const COTES = [-ECART_COTE, ECART_COTE];
const ELAN = Easing.bezier(...COURBE);
const vers = (valeur, duree) => {
  'worklet';
  return withTiming(valeur, { duration: duree, easing: ELAN });
};

/**
 * `douce` : fermée par le parent (une tuile touchée), la feuille reste le temps de descendre. Rend `presente` (la fenêtre
 * est montée), `partir` (descendre puis fermer), `mesurer` (onLayout de la feuille), `geste` (toute la feuille, sauf avec
 * un clavier) et `gesteEntete`, les deux styles, et ce que
 * le contenu défilant partage avec elle : `y`, sa descente, et `defile`, ce qu'il a défilé.
 */
export default function useDescente({ visible, fermer, douce, clavier }) {
  const reduire = useReducedMotion();
  const ecran = useWindowDimensions().height;
  // Points descendus : 0, ouverte ; la hauteur de l'écran ou de la feuille, cachée dessous
  const y = useSharedValue(reduire ? 0 : ecran);
  const hauteur = useSharedValue(ecran);
  const depart = useSharedValue(0);
  const defile = useSharedValue(0);
  // Les gestes gardent le même objet : un parent qui se redessine pendant le glissé ne les change pas sous le doigt
  const [fermeture] = useState(creerFermeture);
  const [montree, setMontree] = useState(visible);
  if (visible && !montree) setMontree(true);

  useEffect(() => fermeture.suivre(fermer, () => y.set(reduire ? 0 : vers(0, DUREE_MS))), [fermeture, fermer, reduire, y]);
  // Rouverte ou retirée pendant sa descente : l'ancienne fermeture ne part plus
  useEffect(() => fermeture.annuler, [visible, fermeture]);

  useEffect(() => {
    if (reduire) {
      y.set(0);
      return undefined;
    }
    if (visible) {
      defile.set(0);
      y.set(vers(0, DUREE_LENTE_MS));
      return undefined;
    }
    const duree = douce ? dureeDescente(hauteur.get() - y.get()) : 0;
    if (duree) y.set(vers(hauteur.get(), duree));
    const fin = setTimeout(() => {
      y.set(ecran);
      setMontree(false);
    }, duree);
    return () => clearTimeout(fin);
  }, [visible, douce, reduire, ecran, y, hauteur, defile]);

  const apres = useCallback((duree) => fermeture.apres(duree), [fermeture]);
  const clore = useCallback(() => fermeture.clore(), [fermeture]);
  const partir = () => {
    if (reduire) {
      clore();
      return;
    }
    const duree = dureeDescente(hauteur.get() - y.get());
    y.set(vers(hauteur.get(), duree));
    apres(duree);
  };

  const saisir = (e) => {
    'worklet';
    depart.set(e.translationY);
  };
  const descendre = (e) => {
    'worklet';
    const suivi = suivreDoigt({ doigt: e.translationY, depart: depart.get(), defile: defile.get() });
    depart.set(suivi.depart);
    y.set(suivi.y);
  };
  const lacher = (e) => {
    'worklet';
    const vitesse = e.velocityY / 1000;
    if (e.canceled || !doitFermer({ dy: y.get(), vy: vitesse })) {
      y.set(reduire ? 0 : vers(0, DUREE_MS));
      return;
    }
    if (reduire) {
      scheduleOnRN(clore);
      return;
    }
    const duree = dureeDescente(hauteur.get() - y.get(), vitesse);
    y.set(vers(hauteur.get(), duree));
    scheduleOnRN(apres, duree);
  };
  // Deux gestes, un seul à la fois : l'en-tête garde le sien quand un champ de saisie éteint celui de la feuille
  const geste = usePanGesture({ enabled: !clavier, activeOffsetY: SEUIL, failOffsetX: COTES, onActivate: saisir, onUpdate: descendre, onDeactivate: lacher });
  const gesteEntete = usePanGesture({ activeOffsetY: SEUIL, failOffsetX: COTES, onActivate: saisir, onUpdate: descendre, onDeactivate: lacher });

  const styleFeuille = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  // Le fond s'éclaircit à mesure que la feuille descend
  const styleFond = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, 1 - y.get() / hauteur.get())) }));
  const mesurer = (e) => hauteur.set(e.nativeEvent.layout.height);
  return { presente: visible || (Boolean(douce) && !reduire && montree), partir, mesurer, geste, gesteEntete, styleFeuille, styleFond, y, defile };
}
