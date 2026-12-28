// Rôle : confirmation d'un envoi (retours d'essai du 28 déc., § 4.3) : une coche paraît à côté de la phrase, dans la page, sans rien bloquer. Seulement après la réponse du serveur ; une vibration et une annonce, une seule fois par phrase.
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../theme';
import Icone from './Icone';
import { annoncer } from './annoncer';
import { reussir } from './haptique';
import { COURBE, DUREE_MS, DUREE_RAPIDE_MS } from './mouvement';

// Hors de NativeWind, qui perd le style fixe mêlé au style animé (verre/Feuille.jsx)
const Bloc = Animated.createAnimatedComponent(View);
const ROND = { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' };

/**
 * `children` : la phrase, une chaîne ; vide, rien ne s'affiche. `classe` : la place du bloc.
 * L'écran qui l'affiche n'annonce pas la phrase et ne vibre pas : c'est fait ici.
 */
export default function EnvoiReussi({ children: phrase, classe = '' }) {
  const { couleurs } = useTheme();
  const reduire = useReducedMotion();
  const rond = useSharedValue(reduire ? 1 : 0);
  const coche = useSharedValue(reduire ? 1 : 0);

  useEffect(() => {
    if (!phrase) return;
    reussir();
    annoncer(phrase);
  }, [phrase]);

  useEffect(() => {
    if (!phrase) return;
    if (reduire) {
      rond.set(1);
      coche.set(1);
      return;
    }
    const pas = { duration: DUREE_MS, easing: Easing.bezier(...COURBE) };
    rond.set(0);
    coche.set(0);
    rond.set(withTiming(1, pas));
    coche.set(withDelay(DUREE_RAPIDE_MS, withTiming(1, pas)));
  }, [phrase, reduire, rond, coche]);

  const styleRond = useAnimatedStyle(() => ({ opacity: rond.get(), transform: [{ scale: 0.8 + 0.2 * rond.get() }] }));
  const styleCoche = useAnimatedStyle(() => ({ opacity: coche.get(), transform: [{ scale: 0.8 + 0.2 * coche.get() }] }));

  if (!phrase) return null;
  return (
    <View className={`flex-row items-center gap-3 ${classe}`}>
      <Bloc style={[ROND, { backgroundColor: couleurs.accent }, styleRond]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Bloc style={styleCoche}>
          <Icone de={Check} taille={18} couleur={couleurs.surAccent} epaisseur={3} />
        </Bloc>
      </Bloc>
      <Text className="flex-1 font-demi text-base leading-6 text-lettre">{phrase}</Text>
    </View>
  );
}
