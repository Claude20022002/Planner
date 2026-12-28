// Rôle : squelettes de chargement (RI-35) : la forme de ce qui arrive, aux mêmes dimensions, pour que rien ne saute ; un reflet les traverse pour dire que ça charge.
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { DUREE_REFLET_MS } from './mouvement';

const PASSAGE = {
  animationName: { from: { transform: [{ translateX: '-100%' }] }, to: { transform: [{ translateX: '100%' }] } },
  animationDuration: DUREE_REFLET_MS,
  animationIterationCount: 'infinite',
  animationTimingFunction: 'ease-in-out',
};

/** Bande claire qui passe de gauche à droite ; plus discrète en sombre, où elle éblouirait */
function Reflet() {
  const { couleurs, sombre } = useTheme();
  const teinte = sombre ? couleurs.lettre : couleurs.cellule;
  const degrade = `linear-gradient(90deg, ${teinte}00 0%, ${teinte}${sombre ? '2E' : 'D9'} 50%, ${teinte}00 100%)`;
  return <Animated.View testID="reflet" pointerEvents="none" style={[StyleSheet.absoluteFill, { experimental_backgroundImage: degrade }, PASSAGE]} />;
}

/** Un bloc en attente ; immobile quand le téléphone demande moins de mouvement (RI-22) */
export function Squelette({ className = 'h-4 w-full', rond = false }) {
  const reduire = useReducedMotion();
  return (
    <View className={`overflow-hidden bg-filet ${rond ? 'rounded-pilule' : 'rounded-commande'} ${className}`} accessibilityElementsHidden importantForAccessibility="no">
      {reduire ? null : <Reflet />}
    </View>
  );
}

/** Une carte en attente, à la forme d'une carte de séance : titre et deux lignes, les heures à droite */
export function SqueletteCarte() {
  return (
    <View className="min-h-[72px] flex-row gap-3 rounded-petit bg-cellule p-4">
      <View className="flex-1 gap-2">
        <Squelette className="h-5 w-4/5" />
        <Squelette className="h-4 w-3/5" />
        <Squelette className="h-4 w-2/5" />
      </View>
      <View className="items-end gap-2">
        <Squelette className="h-5 w-12" />
        <Squelette className="h-4 w-10" />
      </View>
    </View>
  );
}

/** Les cartes s'estompent vers le bas : la liste continue, sans promettre un nombre */
const opacite = (rang) => Math.max(0.4, 1 - rang * 0.25);

/** Une liste en attente : `nombre` cartes ; `libelle` (« Chargement… », traduit) est lu par le lecteur d'écran */
export function SqueletteListe({ nombre = 3, libelle }) {
  return (
    <View className="gap-3" accessible={Boolean(libelle)} accessibilityLabel={libelle} accessibilityRole="progressbar">
      {Array.from({ length: nombre }, (_, i) => (
        <View key={i} style={{ opacity: opacite(i) }}>
          <SqueletteCarte />
        </View>
      ))}
    </View>
  );
}
