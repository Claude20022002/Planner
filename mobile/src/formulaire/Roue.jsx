// Rôle : faire défiler une colonne de nombres, ou l’ajuster d’un cran au toucher et au lecteur d’écran.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { selectionAsync } from 'expo-haptics';
import { haptiqueActif } from '../ui/haptique';

const REPOS_MS = 100;
const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];
const borner = (n, min, max) => Math.min(max, Math.max(min, n));
const vibrer = () => {
  if (haptiqueActif()) selectionAsync().catch(() => {});
};

export default function Roue({ libelle, min = 0, max, valeur, onChanger, afficher = String }) {
  const hauteur = Math.max(48, Math.ceil(32 * useWindowDimensions().fontScale));
  const reduire = useReducedMotion();
  const cible = borner(valeur, min, max);
  const [cran, setCran] = useState(cible);
  const [offsetInitial] = useState(() => ({ x: 0, y: (cible - min) * hauteur }));
  const liste = useRef(null);
  const centre = useRef(cible);
  const geometrie = useRef({ hauteur, min, max });
  const geste = useRef(null);
  const repos = useRef(null);

  useLayoutEffect(() => {
    const avant = geometrie.current;
    if (centre.current === cible && avant.hauteur === hauteur && avant.min === min && avant.max === max) return;
    geometrie.current = { hauteur, min, max };
    clearTimeout(repos.current);
    geste.current = null;
    centre.current = cible;
    setCran(cible);
    liste.current?.scrollTo({ y: (cible - min) * hauteur, animated: false });
  }, [cible, hauteur, min, max]);
  useEffect(() => () => clearTimeout(repos.current), []);

  const recentrer = (n, animated = false) => {
    liste.current?.scrollTo({ y: (n - min) * hauteur, animated });
  };
  const marquer = (n) => {
    if (n === centre.current) return;
    centre.current = n;
    setCran(n);
    vibrer();
  };
  const choisir = (n, anime = false) => {
    clearTimeout(repos.current);
    geste.current = null;
    const choix = borner(n, min, max);
    marquer(choix);
    if (anime) recentrer(choix, !reduire);
    if (choix !== cible) onChanger(choix);
  };
  const lire = (e) => borner(min + Math.round(e.nativeEvent.contentOffset.y / hauteur), min, max);
  const attendreArret = () => {
    clearTimeout(repos.current);
    repos.current = setTimeout(() => choisir(centre.current), REPOS_MS);
  };
  const action = ({ nativeEvent: { actionName } }) => {
    if (actionName === 'increment') choisir(cible + 1, true);
    if (actionName === 'decrement') choisir(cible - 1, true);
  };

  return (
    <View className="flex-1 justify-end gap-1">
      <Text className="text-center font-demi text-sm text-lettre-attenuee" accessibilityElementsHidden importantForAccessibility="no">{libelle}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={libelle}
        accessibilityValue={{ min, max, now: cran, text: afficher(cran) }}
        accessibilityActions={ACTIONS}
        onAccessibilityAction={action}
      >
        <View pointerEvents="none" className="absolute inset-x-0 rounded-commande border border-filet bg-cellule" style={{ top: hauteur, height: hauteur }} />
        <ScrollView
          ref={liste}
          style={{ height: 3 * hauteur }}
          contentContainerStyle={{ paddingVertical: hauteur }}
          contentOffset={offsetInitial}
          onContentSizeChange={() => { if (!geste.current) recentrer(centre.current); }}
          contentInsetAdjustmentBehavior="never"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          nestedScrollEnabled
          scrollEnabled={max > min}
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          decelerationRate="fast"
          disableIntervalMomentum={reduire}
          snapToInterval={hauteur}
          scrollEventThrottle={16}
          onScrollBeginDrag={() => { clearTimeout(repos.current); geste.current = 'doigt'; }}
          onScroll={(e) => {
            if (!geste.current) return;
            marquer(lire(e));
            if (geste.current === 'arret') attendreArret();
          }}
          onScrollEndDrag={(e) => {
            if (!geste.current) return;
            marquer(lire(e));
            geste.current = 'arret';
            attendreArret();
          }}
          onMomentumScrollBegin={() => {
            if (!geste.current) return;
            clearTimeout(repos.current);
            geste.current = 'elan';
          }}
          onMomentumScrollEnd={(e) => { if (geste.current) choisir(lire(e)); }}
        >
          {Array.from({ length: max - min + 1 }, (_, index) => {
            const n = index + min;
            const actif = n === cran;
            return (
              <Pressable key={n} onPress={() => choisir(n, true)} className="items-center justify-center" style={{ height: hauteur }}>
                <Text
                  className={actif ? 'font-gras text-lettre' : 'font-texte text-lettre-attenuee'}
                  style={{ fontSize: 24, fontVariant: ['tabular-nums'] }}
                >
                  {afficher(n)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}
