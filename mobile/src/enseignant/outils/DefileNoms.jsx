// Rôle : fenêtre du tirage (MOB-30, avenant 1) : les noms des présents défilent vers le haut, ralentissent, puis s'arrêtent sur le nom tiré. Reanimated seul, sur le fil de l'interface.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing, cancelAnimation, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { haptiqueActif } from '../../ui/haptique';
import { COURBE } from '../../ui/mouvement';
import { bandeDesNoms } from './tirage';

/** Défilement du tirage, environ 3 s : le chef a demandé ce jeu le 1er janvier, exception à la charte comme DUREE_REFLET_MS */
export const DUREE_DEFILE_MS = 3000;

/** Deux vibrations trop proches se confondent : 60 ms au moins entre deux crans */
export const INTERVALLE_TIC_MS = 60;

const Bloc = Animated.createAnimatedComponent(View);

let dernierTic = 0;
const tic = () => {
  const maintenant = Date.now();
  if (maintenant - dernierTic < INTERVALLE_TIC_MS) return;
  dernierTic = maintenant;
  if (haptiqueActif()) Haptics.selectionAsync().catch(() => {});
};

/**
 * `noms` : les présents, dans l'ordre de la classe. `tire` : le nom déjà choisi.
 * `sauter` : un appui pendant le défilement. Quitter l'écran démonte ce composant et arrête tout.
 * `onFin` : le nom est posé. Le lecteur d'écran ne voit pas le défilement.
 */
export default function DefileNoms({ noms, tire, sauter, onFin, libelleSauter }) {
  const reduire = useReducedMotion();
  const bande = bandeDesNoms(noms, tire);
  const [hauteur, setHauteur] = useState(0);
  const y = useSharedValue(0);
  const haut = useSharedValue(0);
  const fini = useRef(false);
  const onFinRef = useRef(onFin);
  useEffect(() => { onFinRef.current = onFin; }, [onFin]);

  const poser = useCallback(() => {
    if (fini.current) return;
    fini.current = true;
    cancelAnimation(y);
    onFinRef.current?.();
  }, [y]);

  useEffect(() => {
    if (reduire || bande.length < 2) {
      poser();
      return undefined;
    }
    if (!hauteur) return undefined;
    fini.current = false;
    haut.set(hauteur);
    y.set(0);
    y.set(withTiming(-(bande.length - 1) * hauteur, { duration: DUREE_DEFILE_MS, easing: Easing.bezier(...COURBE) }));
    const minuterie = setTimeout(poser, DUREE_DEFILE_MS);
    return () => {
      fini.current = true;
      clearTimeout(minuterie);
      cancelAnimation(y);
    };
  }, [bande.length, hauteur, reduire, tire, haut, y, poser]);

  useEffect(() => {
    if (!sauter || fini.current) return;
    cancelAnimation(y);
    if (hauteur) y.set(-(bande.length - 1) * hauteur);
    poser();
  }, [sauter, hauteur, bande.length, y, poser]);

  useAnimatedReaction(
    () => (haut.get() ? Math.round(-y.get() / haut.get()) : 0),
    (actuel, avant) => {
      if (avant !== null && actuel !== avant) scheduleOnRN(tic);
    },
  );

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  if (reduire || bande.length < 2) {
    return <Text className="text-center font-gras text-3xl text-lettre" accessibilityRole="header">{tire}</Text>;
  }

  return (
    <Pressable
      onPress={() => {
        if (fini.current) return;
        cancelAnimation(y);
        if (hauteur) y.set(-(bande.length - 1) * hauteur);
        poser();
      }}
      accessibilityRole="button"
      accessibilityLabel={libelleSauter}
    >
      <View className="overflow-hidden" style={{ height: hauteur || 48 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text
          className="text-center font-gras text-3xl text-lettre"
          style={{ position: 'absolute', opacity: 0 }}
          onLayout={(e) => { const h = Math.round(e.nativeEvent.layout.height); if (h) setHauteur(h); }}
        >
          {tire}
        </Text>
        <Bloc style={style}>
          {bande.map((nom, i) => (
            <Text key={`${nom}-${i}`} className="text-center font-gras text-3xl text-lettre" style={{ height: hauteur || undefined }}>{nom}</Text>
          ))}
        </Bloc>
      </View>
    </Pressable>
  );
}
