// Rôle : faire défiler une colonne de nombres, ou l’ajuster d’un cran au toucher et au lecteur d’écran.
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { selectionAsync } from 'expo-haptics';
import { haptiqueActif } from '../ui/haptique';
import Cran from './Cran';
import { ContexteRoues } from './rouesEnCours';
import { ECHELLE_MAX, ESPACE_UNITE, LARGEUR_NOMBRE, VOISINS, useMesuresRoue } from './mesuresRoue';

const REPOS_MS = 100;
const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];
const borner = (n, min, max) => Math.min(max, Math.max(min, n));
const vibrer = () => {
  if (haptiqueActif()) selectionAsync().catch(() => {});
};

/**
 * À poser dans une BandeRoues. `libelle` : le nom lu par le lecteur d'écran. `unite(n)` : le mot écrit à côté du nombre
 * choisi, accordé pendant que la roue tourne ; `largeurUnite` : sa place, en points à l'échelle 1, la même pour ses deux formes.
 */
export default function Roue({ libelle, min = 0, max, valeur, onChanger, afficher = String, unite, largeurUnite = 0 }) {
  const { echelle, hauteur } = useMesuresRoue();
  const reduire = useReducedMotion();
  const registre = useContext(ContexteRoues);
  const cible = borner(valeur, min, max);
  const [cran, setCran] = useState(cible);
  const [offsetInitial] = useState(() => ({ x: 0, y: (cible - min) * hauteur }));
  const position = useSharedValue((cible - min) * hauteur);
  const liste = useRef(null);
  const centre = useRef(cible);
  const geometrie = useRef({ hauteur, min, max });
  const geste = useRef(null);
  const repos = useRef(null);
  const choisirRef = useRef(null);
  const poser = useCallback(() => { if (geste.current) choisirRef.current(centre.current, true); }, []);
  const noter = useCallback((suivant) => {
    geste.current = suivant;
    registre?.signaler(poser, suivant !== null);
  }, [registre, poser]);

  useLayoutEffect(() => {
    const avant = geometrie.current;
    if (centre.current === cible && avant.hauteur === hauteur && avant.min === min && avant.max === max) return;
    geometrie.current = { hauteur, min, max };
    clearTimeout(repos.current);
    noter(null);
    centre.current = cible;
    setCran(cible);
    position.set((cible - min) * hauteur);
    liste.current?.scrollTo({ y: (cible - min) * hauteur, animated: false });
  }, [cible, hauteur, min, max, position, noter]);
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
    noter(null);
    const choix = borner(n, min, max);
    marquer(choix);
    if (anime) recentrer(choix, !reduire);
    if (choix !== cible) onChanger(choix);
  };
  // Les crans gardent la même fonction d'un rendu à l'autre : tourner la roue ne les redessine pas
  useLayoutEffect(() => { choisirRef.current = choisir; });
  useEffect(() => registre?.inscrire(poser), [registre, poser]);
  const toucherCran = useCallback((n) => choisirRef.current(n, true), []);
  const lire = (e) => borner(min + Math.round(e.nativeEvent.contentOffset.y / hauteur), min, max);
  const attendreArret = () => {
    clearTimeout(repos.current);
    repos.current = setTimeout(() => choisir(centre.current), REPOS_MS);
  };
  const action = ({ nativeEvent: { actionName } }) => {
    if (actionName === 'increment') choisir(cible + 1, true);
    if (actionName === 'decrement') choisir(cible - 1, true);
  };

  const largeur = (LARGEUR_NOMBRE + (unite ? ESPACE_UNITE + largeurUnite : 0)) * echelle;
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={libelle}
      accessibilityValue={{ min, max, now: cran, text: afficher(cran) }}
      accessibilityActions={ACTIONS}
      onAccessibilityAction={action}
      style={{ flexGrow: 1, flexBasis: largeur }}
    >
      <ScrollView
        ref={liste}
        style={{ height: (2 * VOISINS + 1) * hauteur }}
        contentContainerStyle={{ paddingVertical: VOISINS * hauteur }}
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
        onScrollBeginDrag={() => { clearTimeout(repos.current); noter('doigt'); }}
        onScroll={(e) => {
          position.set(e.nativeEvent.contentOffset.y);
          if (!geste.current) return;
          marquer(lire(e));
          if (geste.current === 'arret') attendreArret();
        }}
        onScrollEndDrag={(e) => {
          if (!geste.current) return;
          marquer(lire(e));
          noter('arret');
          attendreArret();
        }}
        onMomentumScrollBegin={() => {
          if (!geste.current) return;
          clearTimeout(repos.current);
          noter('elan');
        }}
        onMomentumScrollEnd={(e) => { if (geste.current) choisir(lire(e)); }}
      >
        {Array.from({ length: max - min + 1 }, (_, index) => (
          <Cran
            key={index + min}
            n={index + min}
            index={index}
            texte={afficher(index + min)}
            position={position}
            hauteur={hauteur}
            echelle={echelle}
            largeurUnite={unite ? largeurUnite : 0}
            reduire={reduire}
            onChoisir={toucherCran}
          />
        ))}
      </ScrollView>
      {unite ? (
        <View pointerEvents="none" className="absolute inset-x-0 flex-row items-center justify-center" style={{ top: VOISINS * hauteur, height: hauteur }}>
          <View style={{ width: LARGEUR_NOMBRE * echelle }} />
          <Text className="font-demi text-base text-lettre" style={{ width: (ESPACE_UNITE + largeurUnite) * echelle, paddingStart: ESPACE_UNITE * echelle }} numberOfLines={1} maxFontSizeMultiplier={ECHELLE_MAX}>
            {unite(cran)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
