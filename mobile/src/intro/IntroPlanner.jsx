// Rôle : ouverture animée : le logo Planner (pages, aiguilles) puis l'école (logo et nom) ; 2,4 s au plus, passable d'un appui.
import { useEffect, useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { couleurs, mouvement } from '../../../shared/charte/index.js';
import LogoPlanner, { Aiguille, Cadran, Calque, Page } from './LogoPlanner';
import { PAGES, dimensions } from './horloge';
import { AMPLEURS, CADRE_LOGO, MARGE_ECOLE, RESSORTS, TEMPS, TOURS, planFinal, tailleLogoEcole } from './sequence';

/**
 * Trois temps (sequence.js) : les pages se soulèvent et se tournent, les aiguilles font deux tours
 * et se posent en ressort, le logo fait un « pop », puis fondu enchaîné vers l'école : son logo, plus
 * grand que celui de Planner, et son nom dessous, puis « avec Planner » en petit. L'application se charge dessous ; un appui rend la main tout de suite.
 * Mouvement réduit : rien (RI-22). Le logo de l'école est celui du serveur (adresse donnée par
 * ecole.js) : aucun logo ni nom d'école n'est écrit ici ; sans logo ni nom (pas d'école connue), Planner seul.
 */

// Animated.View passe par NativeWind (cssInterop, FournisseurUi.jsx), qui perd le style fixe mêlé au style animé :
// les calques s'empilaient en colonne (essai du 9 déc.). Ce composant animé-ci n'y passe pas.
const Bloc = Animated.createAnimatedComponent(View);
const COURBE = Easing.bezier(...mouvement['courbe-tableau']);
const LARGEUR = 232;
const D = dimensions(LARGEUR);

function PageTournante({ page, rang }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(rang * TEMPS.pas, withSpring(1, RESSORTS.page));
  }, [p, rang]);
  const style = useAnimatedStyle(() => {
    const avance = Math.min(1, Math.max(0, p.value));
    return {
      transformOrigin: [D.dos, D.hauteur / 2, 0],
      opacity: Math.min(1, avance * 2.5),
      transform: [
        { perspective: 900 },
        // la page se soulève au milieu de son tour, et retombe à plat
        { translateY: -AMPLEURS.soulevement * Math.sin(Math.PI * avance) },
        // au-delà de 1, le ressort la fait dépasser un peu : elle rebondit sur le livre
        { rotateY: `${(1 - p.value) * 180}deg` },
      ],
    };
  });
  return (
    <View style={styles.calque}>
      <Bloc style={style}>
        <Calque largeur={LARGEUR}>
          <Page page={page} />
        </Calque>
      </Bloc>
    </View>
  );
}

function AiguilleTournante({ nom }) {
  const p = useSharedValue(0);
  useEffect(() => {
    // lancées, elles dépassent un peu l'heure du logo puis s'y posent, comme une vraie montre
    p.value = withDelay(TEMPS.aiguilles, withSpring(1, RESSORTS.aiguilles));
  }, [p]);
  const style = useAnimatedStyle(() => ({ transformOrigin: [D.axeX, D.axeY, 0], transform: [{ rotate: `${(1 - p.value) * TOURS[nom]}deg` }] }));
  return (
    <View style={styles.calque}>
      <Bloc style={style}>
        <Calque largeur={LARGEUR}>
          <Aiguille nom={nom} />
        </Calque>
      </Bloc>
    </View>
  );
}

function CadranApparent() {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(TEMPS.cadran, withTiming(1, { duration: TEMPS.fondCadran, easing: COURBE }));
  }, [p]);
  const style = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: 0.96 + 0.04 * p.value }] }));
  return (
    <View style={styles.calque}>
      <Bloc style={style}>
        <Calque largeur={LARGEUR}>
          <Cadran />
        </Calque>
      </Bloc>
    </View>
  );
}

/** `logo` : adresse du logo de l'école ; `nom` : son nom, tel que le serveur le donne ; sans l'un ni l'autre, Planner reste seul */
export default function IntroPlanner({ logo, nom = null, produit, police, onFin }) {
  const reduire = useReducedMotion();
  const { t } = useTranslation();
  const { width: largeurEcran } = useWindowDimensions();
  const logoPret = useRef(false);
  // Le nom peut arriver du serveur pendant l'animation : il est lu au moment du fondu, sans relancer
  // la séquence (essai du 9 déc. : relancée en cours de route, « les éléments allaient dans tous les sens »)
  const nomRecu = useRef(nom);
  useEffect(() => {
    nomRecu.current = nom;
  }, [nom]);
  const pop = useSharedValue(1);
  const planner = useSharedValue(1);
  const ecole = useSharedValue(0);
  const sortie = useSharedValue(0);

  useEffect(() => {
    if (reduire) {
      onFin();
      return undefined;
    }
    pop.value = withDelay(TEMPS.pop, withSequence(withTiming(AMPLEURS.pop, { duration: TEMPS.dureePop, easing: COURBE }), withSpring(1, RESSORTS.pop)));
    const fondu = setTimeout(() => {
      if (planFinal({ logoPret: logoPret.current, nom: nomRecu.current }) !== 'ecole') return;
      planner.value = withTiming(0, { duration: TEMPS.dureeFondu, easing: COURBE });
      ecole.value = withSpring(1, RESSORTS.ecole);
    }, TEMPS.fondu);
    sortie.value = withDelay(TEMPS.sortie, withTiming(1, { duration: TEMPS.dureeSortie, easing: COURBE }));
    const fin = setTimeout(onFin, TEMPS.total);
    return () => {
      clearTimeout(fondu);
      clearTimeout(fin);
    };
  }, [reduire, onFin, pop, planner, ecole, sortie]);

  const styleEcran = useAnimatedStyle(() => ({ opacity: 1 - sortie.value }));
  const stylePlanner = useAnimatedStyle(() => ({
    opacity: planner.value,
    transform: [{ scale: pop.value * (AMPLEURS.departPlanner + (1 - AMPLEURS.departPlanner) * planner.value) }],
  }));
  const styleEcole = useAnimatedStyle(() => ({
    opacity: Math.min(1, ecole.value),
    transform: [{ scale: AMPLEURS.departEcole + (1 - AMPLEURS.departEcole) * ecole.value }],
  }));
  const styleAvec = useAnimatedStyle(() => ({ transform: [{ translateY: 8 * (1 - Math.min(1, ecole.value)) }] }));

  if (reduire) return null;
  return (
    <Bloc style={[StyleSheet.absoluteFill, styles.ecran, styleEcran]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Pressable style={StyleSheet.absoluteFill} onPress={onFin} />
      <View style={styles.centre} pointerEvents="none">
        <Bloc style={[{ width: D.largeur, height: D.hauteur }, stylePlanner]}>
          {PAGES.map((page, i) => (
            <PageTournante key={i} page={page} rang={i} />
          ))}
          <CadranApparent />
          <AiguilleTournante nom="heures" />
          <AiguilleTournante nom="minutes" />
        </Bloc>
      </View>
      {/* L'école a tout l'écran, pas la boîte du logo Planner (280 × 183) dont elle débordait (essai du 9 déc.) */}
      <Bloc style={[styles.ecole, styleEcole]} pointerEvents="none">
        {logo ? (
          <View style={styles.cadreLogo}>
            <Image source={{ uri: logo }} style={tailleLogoEcole(largeurEcran)} resizeMode="contain" onLoad={() => { logoPret.current = true; }} accessibilityIgnoresInvertColors />
          </View>
        ) : null}
        {nom ? <Text style={[logo ? styles.nomEcole : styles.nomSeul, police ? { fontFamily: police } : null]} numberOfLines={3}>{nom}</Text> : null}
        <Bloc style={[styles.avec, styleAvec]}>
          <LogoPlanner largeur={34} />
          <Text style={[styles.avecTexte, police ? { fontFamily: police } : null]}>{t('app.intro.avec', { produit })}</Text>
        </Bloc>
      </Bloc>
    </Bloc>
  );
}

const styles = StyleSheet.create({
  ecran: { backgroundColor: couleurs.ecran, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  centre: { width: D.largeur + 48, alignItems: 'center', justifyContent: 'center' },
  // chaque calque du logo est posé sur les autres, à la taille exacte du logo
  calque: { position: 'absolute', top: 0, start: 0, width: D.largeur, height: D.hauteur },
  // absoluteFillObject n'existe plus en React Native 0.86 : son étalement ne donnait rien, et l'école tombait sous le logo
  ecole: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: MARGE_ECOLE },
  cadreLogo: { backgroundColor: couleurs.blanc, borderRadius: 14, paddingHorizontal: CADRE_LOGO.cote, paddingVertical: CADRE_LOGO.haut },
  nomEcole: { color: couleurs.blanc, fontSize: 22, lineHeight: 28, textAlign: 'center' },
  nomSeul: { color: couleurs.blanc, fontSize: 32, lineHeight: 38, textAlign: 'center' },
  avec: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avecTexte: { color: couleurs['bleu-clair'], fontSize: 14 },
});
