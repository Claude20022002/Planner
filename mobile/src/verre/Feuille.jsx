// Rôle : feuille glissée du bas, en verre, sur un fond flouté ; elle se ferme par son bouton « Fermer », en la glissant vers le bas, en touchant le fond ou par le retour d'Android.
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { COURBE, DUREE_LENTE_MS, DUREE_MS } from '../ui/mouvement';
import { FondFlou, Verre } from './Verre';
import { EnHaut } from './Defilement';
import { creerFermeture } from './fermeture';
import { commence, creerPrise, doitFermer } from './glisser';

// Animated.View passe par NativeWind (cssInterop, ui/FournisseurUi.jsx), qui perd le style fixe mêlé au style
// animé (barre d'onglets, essai du 9 déc.) : la feuille et son fond utilisent un composant animé propre au fichier.
const Bloc = Animated.createAnimatedComponent(View);

const vers = (valeur, duree) => withTiming(valeur, { duration: duree, easing: Easing.bezier(...COURBE) });

/**
 * Feuille commune aux fenêtres de l'application (filtres, date, choix du personnage, alertes).
 * `titre` : écrit en tête, avec « Fermer » à côté. Sans titre, le contenu offre lui-même une sortie
 * écrite (« Plus tard »). Toute la feuille se glisse : l'en-tête toujours,
 * le contenu quand il est en haut (verre/Defilement.jsx, à la place de ScrollView).
 * `clavier` : elle contient un champ, et monte avec le clavier ; seul l'en-tête se glisse alors, pour ne pas perdre une saisie.
 * `croix` : « Fermer » devient une croix à gauche du titre, comme la feuille des applications d'Outlook (avenant 5, § 3.2).
 */
export default function Feuille({ visible = true, fermer, titre, clavier = false, croix = false, style, children }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const reduire = useReducedMotion();
  // 1 = fermée (sous l'écran), 0 = ouverte. Animation maison : SlideInDown de Reanimated reste
  // décalée dans une fenêtre Modal sur Android.
  const position = useSharedValue(reduire ? 0 : 1);
  const fond = useSharedValue(reduire ? 1 : 0);
  const glisse = useSharedValue(0); // points parcourus par le doigt
  // Les gestes gardent le même objet : un parent qui se redessine pendant le glissé ne les change pas sous le doigt
  const [fermeture] = useState(creerFermeture);
  useEffect(() => fermeture.suivre(fermer), [fermeture, fermer]);
  // Rouverte ou retirée pendant sa descente : l'ancienne fermeture ne part plus
  useEffect(() => fermeture.annuler, [visible, fermeture]);

  useEffect(() => {
    if (!visible) return;
    glisse.set(0);
    if (reduire) return;
    position.set(1);
    fond.set(0);
    position.set(vers(0, DUREE_LENTE_MS));
    fond.set(vers(1, DUREE_MS));
  }, [visible, reduire, position, fond, glisse]);
  const styleFond = useAnimatedStyle(() => ({ opacity: fond.value }));
  const styleFeuille = useAnimatedStyle(() => ({ transform: [{ translateY: position.value * 700 + glisse.value }] }));

  const [prise] = useState(creerPrise);
  const [gestesContenu, gestes, contexte] = useMemo(() => {
    const revenir = () => glisse.set(reduire ? 0 : vers(0, DUREE_MS));
    const partir = () => {
      if (reduire) {
        fermeture.clore();
        return;
      }
      // La feuille finit sa descente, puis la fenêtre se ferme
      position.set(vers(1, DUREE_MS));
      fond.set(vers(0, DUREE_MS));
      fermeture.apres(DUREE_MS);
    };
    const suivre = (peut) => PanResponder.create({
      onMoveShouldSetPanResponder: (_, geste) => commence(geste) && peut(),
      onPanResponderMove: (_, geste) => glisse.set(Math.max(0, geste.dy)),
      onPanResponderRelease: (_, geste) => (doitFermer(geste) ? partir() : revenir()),
      onPanResponderTerminate: revenir,
    }).panHandlers;
    return [suivre(prise.libre), suivre(() => true), { prise, partir }];
  }, [prise, fermeture, reduire, position, fond, glisse]);

  const nomFermer = t('app.commun.fermer');
  // Avec un titre, « Fermer » est écrit : le fond n'a pas à le répéter au lecteur d'écran
  const lectureFond = titre
    ? { accessible: false, importantForAccessibility: 'no', accessibilityElementsHidden: true }
    : { accessibilityRole: 'button', accessibilityLabel: nomFermer };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={fermeture.clore} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={styles.cadre} behavior="padding" enabled={clavier}>
        <Bloc style={[StyleSheet.absoluteFill, styleFond]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={fermeture.clore} {...lectureFond}>
            <FondFlou style={StyleSheet.absoluteFill} />
          </Pressable>
        </Bloc>
        <Bloc style={[styles.feuille, { paddingBottom: marges.bottom + 16 }, style, styleFeuille]} {...(clavier ? null : gestesContenu)}>
          <Verre style={StyleSheet.absoluteFill} opacite={0.82} />
          <View {...gestes} collapsable={false} style={titre ? null : styles.prise}>
            <View style={styles.poignee} />
            {titre && croix ? (
              <View className="min-h-12 flex-row items-center gap-1 ps-1 pe-4">
                <Appui onPress={fermeture.clore} accessibilityRole="button" accessibilityLabel={nomFermer} style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }} className="items-center justify-center">
                  <Icone de={X} couleur={couleurs.lettre} />
                </Appui>
                <Text className="flex-1 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
              </View>
            ) : titre ? (
              <View className="min-h-12 flex-row items-center gap-3 ps-4 pe-1">
                <Text className="flex-1 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
                <Appui onPress={fermeture.clore} accessibilityRole="button" accessibilityLabel={nomFermer} className="min-h-12 justify-center px-3">
                  <Text className="font-demi text-base text-accent">{nomFermer}</Text>
                </Appui>
              </View>
            ) : null}
          </View>
          <EnHaut.Provider value={contexte}>{children}</EnHaut.Provider>
        </Bloc>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = creerStyles((t) => ({
  cadre: { flex: 1, justifyContent: 'flex-end' },
  feuille: {
    overflow: 'hidden',
    borderTopLeftRadius: t.rayons.lg + 10,
    borderTopRightRadius: t.rayons.lg + 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: t.verre.bord,
  },
  // Sans titre : de quoi poser le doigt autour de la poignée
  prise: { height: 32 },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: t.couleurs.filet, marginTop: 8 },
}));
