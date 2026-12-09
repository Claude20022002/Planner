// Rôle : barre d'onglets flottante en pilule (avenant 2, § 10) : cinq colonnes égales, icône et libellé toujours visibles, pastille qui glisse vers l'onglet choisi, icône qui rebondit (à la Facebook).
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Compass from 'lucide-react-native/icons/compass';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Sun from 'lucide-react-native/icons/sun';
import { useTheme } from '../theme';
import { Verre } from '../verre/Verre';
import Icone from '../ui/Icone';
import {
  HAUT_PASTILLE, MARGE_COTE, PAD_PILULE, PASTILLE, PILULE_H, REBOND, RESSORT_PASTILLE, RETRECISSEMENT_MIN, TAILLE_ICONE, TAILLE_LIBELLE, ecartBas,
  routesVisibles, styleOnglet, tailleRebond, xPastille,
} from './barre';

// Animated.View passe par NativeWind (cssInterop, ui/FournisseurUi.jsx), qui perd le style fixe mêlé au style
// animé : sur téléphone, la pastille n'était plus dessinée et l'icône active, blanche, disparaissait (9 déc.).
// Même remède que l'ouverture (intro/IntroPlanner.jsx) : un composant animé propre au fichier.
const Bloc = Animated.createAnimatedComponent(View);

const ICONES = { index: Sun, semaine: CalendarDays, scan: ScanLine, etudes: GraduationCap, ressources: Compass };

// Ombre légère sous la pilule : iOS seulement (sur Android, l'élévation d'un verre translucide se voit mal)
const OMBRE = Platform.OS === 'ios' ? { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } } : null;

/**
 * Pastille pleine derrière l'icône de l'onglet actif. Elle glisse d'un onglet à l'autre (chef, 9 déc.) ;
 * à la première mesure, et quand le téléphone demande moins de mouvement, elle se pose sans glisser.
 */
function PastilleMobile({ index, largeur, nombre, couleur }) {
  const reduire = useReducedMotion();
  const x = useSharedValue(0);
  const posee = useRef(false);
  useEffect(() => {
    if (!largeur || index < 0) return;
    const cible = xPastille(index, largeur, nombre);
    x.value = posee.current && !reduire ? withSpring(cible, RESSORT_PASTILLE) : cible;
    posee.current = true;
  }, [index, largeur, nombre, reduire, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  if (!largeur || index < 0) return null;
  return (
    <Bloc
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: PAD_PILULE + HAUT_PASTILLE, width: PASTILLE.largeur, height: PASTILLE.hauteur, borderRadius: PASTILLE.hauteur / 2, backgroundColor: couleur }, style]}
    />
  );
}

/**
 * Le toucher d'un onglet suit le protocole de React Navigation : l'événement `tabPress` peut être
 * annulé (le Scanner s'y sert pour s'ouvrir par-dessus les onglets). Chaque onglet montre son icône et
 * son libellé, comme dans WhatsApp (chef, 9 déc.) : on reconnaît chaque rubrique sans la toucher.
 */
export default function BarreOnglets({ state, descriptors, emitter, navigateToTab, insets }) {
  const { couleurs, verre } = useTheme();
  const [largeur, setLargeur] = useState(0);
  const cleActive = state.routes[state.index]?.key;
  const routes = routesVisibles(state.routes);
  const indexActif = routes.findIndex((r) => r.key === cleActive);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: MARGE_COTE, right: MARGE_COTE, bottom: ecartBas(insets?.bottom) }}>
      <View style={[{ borderRadius: PILULE_H / 2 }, OMBRE]}>
        <Verre style={{ borderRadius: PILULE_H / 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: verre.bord }} opacite={0.86}>
          <View
            role="tablist"
            onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
            style={{ flexDirection: 'row', alignItems: 'stretch', alignSelf: 'stretch', height: PILULE_H, padding: PAD_PILULE }}
          >
            <PastilleMobile index={indexActif} largeur={largeur} nombre={routes.length} couleur={couleurs.accent} />
            {routes.map((route) => {
              const actif = route.key === cleActive;
              const titre = descriptors[route.key]?.options.title ?? route.name;
              const appuyer = () => {
                const evenement = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!actif && !evenement.defaultPrevented) navigateToTab(route.key);
              };
              return (
                <Onglet
                  key={route.key}
                  nom={route.name}
                  titre={titre}
                  actif={actif}
                  appuyer={appuyer}
                  appuyerLong={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
                  couleurs={couleurs}
                />
              );
            })}
          </View>
        </Verre>
      </View>
    </View>
  );
}

/**
 * Rebond de l'icône (barre.js, REBOND) : enfoncée sous le doigt, elle remonte en ressort ; quand
 * l'onglet devient actif, elle passe par un sommet puis se repose. Pas de rebond au premier affichage.
 */
function useRebond(actif) {
  const reduire = useReducedMotion();
  const echelle = useSharedValue(1);
  const vu = useRef(false);
  useEffect(() => {
    if (vu.current && actif && !reduire) {
      echelle.set(withSequence(withTiming(tailleRebond('sommet', reduire), { duration: REBOND.dureeMontee }), withSpring(1, REBOND.ressort)));
    }
    vu.current = true;
  }, [actif, reduire, echelle]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: echelle.value }] }));
  return {
    style,
    enfoncer: () => {
      echelle.set(withTiming(tailleRebond('appui', reduire), { duration: REBOND.dureeEnfonce }));
    },
    relacher: () => {
      echelle.set(reduire ? 1 : withSpring(1, REBOND.ressort));
    },
  };
}

function Onglet({ nom, titre, actif, appuyer, appuyerLong, couleurs }) {
  const rebond = useRebond(actif);
  // La place de l'onglet est portée par une vue simple, en style fixe : le style en fonction d'un
  // Pressable n'était pas appliqué sur téléphone (essai du 9 déc. : onglets tassés à gauche)
  return (
    <View style={styleOnglet()}>
      <Pressable
        onPress={appuyer}
        onLongPress={appuyerLong}
        onPressIn={rebond.enfoncer}
        onPressOut={rebond.relacher}
        accessibilityRole="tab"
        accessibilityState={{ selected: actif }}
        accessibilityLabel={titre}
        style={{ flex: 1, alignItems: 'center', paddingTop: HAUT_PASTILLE, gap: 2 }}
      >
        <Bloc style={[{ width: PASTILLE.largeur, height: PASTILLE.hauteur, alignItems: 'center', justifyContent: 'center' }, rebond.style]}>
          <Icone de={ICONES[nom]} taille={TAILLE_ICONE} couleur={actif ? couleurs.surAccent : couleurs.lettre} epaisseur={actif ? 2.25 : 2} />
        </Bloc>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={RETRECISSEMENT_MIN}
          maxFontSizeMultiplier={1.2}
          className={actif ? 'font-demi text-accent' : 'font-moyen text-lettre'}
          style={{ fontSize: TAILLE_LIBELLE, paddingHorizontal: 2 }}
        >
          {titre}
        </Text>
      </Pressable>
    </View>
  );
}
