// Rôle : barre d'onglets (avenant 2, § 10) : pilule flottante sur iOS, barre pleine posée sur Android. Cinq colonnes, icône et libellé (celui de l'onglet actif seul si la barre est trop étroite), pastille qui glisse vers l'onglet choisi, icône qui rebondit (à la Facebook).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import LayoutGrid from 'lucide-react-native/icons/layout-grid';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Sun from 'lucide-react-native/icons/sun';
import { nonLuesCourantes, suivreNonLues } from '../alertes/compteNonLues';
import { libelleAvecNonLues, moduleDOnglet, nombresParModule } from '../alertes/pastilles';
import { useTheme } from '../theme';
import { Verre } from '../verre/Verre';
import Icone from '../ui/Icone';
import PastilleNombre from '../ui/PastilleNombre';
import IconeCompte from './IconeCompte';
import {
  HAUT_PASTILLE, PAD_PILULE, PASTILLE, PILULE_H, REBOND, RESSORT_PASTILLE, TAILLE_ICONE, TAILLE_LIBELLE, cadreBarre, colonnesOnglets,
  echelleLibelles, largeurPastille, largeurRangee, libellesEntiers, routesVisibles, styleOnglet, tailleRebond, xPastille,
} from './barre';

// Animated.View passe par NativeWind (cssInterop, ui/FournisseurUi.jsx), qui perd le style fixe mêlé au style
// animé : sur téléphone, la pastille n'était plus dessinée et l'icône active, blanche, disparaissait (9 déc.).
// Même remède que l'ouverture (intro/IntroPlanner.jsx) : un composant animé propre au fichier.
const Bloc = Animated.createAnimatedComponent(View);

// Le Compte a sa propre icône : la photo de l'étudiant, sinon ses initiales (avenant 5, § 3.1)
const ICONES = { index: Sun, semaine: CalendarDays, scan: ScanLine, applications: LayoutGrid };

// Ombre légère sous la pilule : iOS seulement (sur Android, l'élévation d'un verre translucide se voit mal)
const OMBRE = Platform.OS === 'ios' ? { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } } : null;

/**
 * Pastille pleine derrière l'icône de l'onglet actif. Elle glisse d'un onglet à l'autre (chef, 9 déc.) ;
 * à la première mesure, et quand le téléphone demande moins de mouvement, elle se pose sans glisser.
 */
function PastilleMobile({ cible, largeur, couleur }) {
  const reduire = useReducedMotion();
  const x = useSharedValue(0);
  const l = useSharedValue(PASTILLE.largeur);
  const posee = useRef(false);
  useEffect(() => {
    if (cible === null) return;
    // La largeur suit la colonne (une colonne étroite a une pastille plus étroite) et glisse avec la position
    const glisser = posee.current && !reduire;
    x.value = glisser ? withSpring(cible, RESSORT_PASTILLE) : cible;
    l.value = glisser ? withSpring(largeur, RESSORT_PASTILLE) : largeur;
    posee.current = true;
  }, [cible, largeur, reduire, x, l]);
  const style = useAnimatedStyle(() => ({ width: l.value, transform: [{ translateX: x.value }] }));
  if (cible === null) return null;
  return (
    <Bloc
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: PAD_PILULE + HAUT_PASTILLE, height: PASTILLE.hauteur, borderRadius: PASTILLE.hauteur / 2, backgroundColor: couleur }, style]}
    />
  );
}

/**
 * Le toucher d'un onglet suit le protocole de React Navigation : l'événement `tabPress` peut être
 * annulé (le Scanner et Applications s'en servent pour s'ouvrir par-dessus l'onglet courant). Chaque onglet montre son icône et
 * son libellé, comme dans WhatsApp (chef, 9 déc.) : on reconnaît chaque rubrique sans la toucher.
 */
export default function BarreOnglets({ state, descriptors, emitter, navigateToTab, insets, role = 'etudiant' }) {
  const { couleurs, verre } = useTheme();
  const { i18n } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const nombres = nombresParModule(useSyncExternalStore(suivreNonLues, nonLuesCourantes));
  const [mesure, setMesure] = useState(0);
  const cleActive = state.routes[state.index]?.key;
  const routes = routesVisibles(state.routes, role);
  const indexActif = routes.findIndex((r) => r.key === cleActive);
  const titres = routes.map((r) => descriptors[r.key]?.options.title ?? r.name);
  // Avant la première mesure, la largeur de l'écran donne déjà les colonnes : rien ne bouge ensuite. Le liseré du
  // verre est compté : sans lui, « Applications » tenait dans l'estimation et plus dans la mesure, et la pastille
  // ne suivait plus les colonnes dessinées (13 déc.)
  // insets : prop tabBar (SafeAreaInsetsContext, le même que useSafeAreaInsets ; SafeAreaProvider dans app/_layout.jsx)
  const cadre = cadreBarre(Platform.OS, insets?.bottom, width);
  const largeur = mesure || (cadre.variante === 'pleine' ? width : largeurRangee(width) - 2 * StyleSheet.hairlineWidth);
  const echelle = echelleLibelles(titres, largeur, fontScale);
  // Barre trop étroite pour les cinq libellés (320 dp, texte agrandi) : seul l'onglet actif garde le sien (chef, 13 déc.)
  const entiers = libellesEntiers(titres, largeur, echelle);
  const colonnes = colonnesOnglets(titres, largeur, echelle, indexActif);
  const pose = { position: 'absolute', left: cadre.left, right: cadre.right, bottom: cadre.bottom };
  const rangee = (
          <View
            role="tablist"
            onLayout={(e) => setMesure(e.nativeEvent.layout.width)}
            style={{ flexDirection: 'row', alignItems: 'stretch', alignSelf: 'stretch', height: cadre.hauteur, padding: PAD_PILULE }}
          >
            <PastilleMobile cible={mesure && indexActif >= 0 ? xPastille(indexActif, colonnes) : null} largeur={indexActif >= 0 ? largeurPastille(colonnes[indexActif]) : PASTILLE.largeur} couleur={couleurs.accent} />
            {routes.map((route, rang) => {
              const actif = route.key === cleActive;
              const appuyer = () => {
                const evenement = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!actif && !evenement.defaultPrevented) navigateToTab(route.key);
              };
              return (
                <Onglet
                  key={route.key}
                  nom={route.name}
                  titre={titres[rang]}
                  largeur={colonnes[rang]}
                  echelle={echelle}
                  libelle={entiers || actif}
                  actif={actif}
                  appuyer={appuyer}
                  appuyerLong={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
                  couleurs={couleurs}
                  nombre={nombres[moduleDOnglet(route.name)] || 0}
                  langue={i18n.language}
                />
              );
            })}
          </View>
  );
  if (cadre.variante === 'pleine') {
    return (
      <View pointerEvents="box-none" style={pose}>
        <View style={{ backgroundColor: couleurs.cellule, paddingBottom: cadre.paddingBas, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.filet }}>
          {rangee}
        </View>
      </View>
    );
  }
  return (
    <View pointerEvents="box-none" style={pose}>
      <View style={[{ borderRadius: PILULE_H / 2 }, OMBRE]}>
        <Verre style={{ borderRadius: PILULE_H / 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: verre.bord }} opacite={0.86}>
          {rangee}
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

function Onglet({ nom, titre, largeur, echelle, libelle, actif, appuyer, appuyerLong, couleurs, nombre, langue }) {
  const rebond = useRebond(actif);
  // La place de l'onglet est portée par une vue simple, en style fixe : le style en fonction d'un
  // Pressable n'était pas appliqué sur téléphone (essai du 9 déc. : onglets tassés à gauche)
  return (
    <View style={styleOnglet(largeur)}>
      <Pressable
        onPress={appuyer}
        onLongPress={appuyerLong}
        onPressIn={rebond.enfoncer}
        onPressOut={rebond.relacher}
        accessibilityRole="tab"
        accessibilityState={{ selected: actif }}
        accessibilityLabel={libelleAvecNonLues(langue, titre, nombre)}
        style={{ flex: 1, alignItems: 'center', paddingTop: HAUT_PASTILLE, gap: 2 }}
      >
        <Bloc style={[{ width: largeurPastille(largeur), height: PASTILLE.hauteur, alignItems: 'center', justifyContent: 'center' }, rebond.style]}>
          {nom === 'compte' ? (
            <IconeCompte actif={actif} />
          ) : (
            <Icone de={ICONES[nom]} taille={TAILLE_ICONE} couleur={actif ? couleurs.surAccent : couleurs.lettre} epaisseur={actif ? 2.25 : 2} />
          )}
          <PastilleNombre nombre={nombre} />
        </Bloc>
        {libelle ? (
          <Text
            numberOfLines={1}
            allowFontScaling={false}
            className={actif ? 'font-demi text-accent' : 'font-moyen text-lettre'}
            style={{ fontSize: TAILLE_LIBELLE * echelle }}
          >
            {titre}
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}
