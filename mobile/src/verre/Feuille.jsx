// Rôle : feuille glissée du bas, en verre, sur un fond flouté ; elle se ferme par son bouton « Fermer », en la glissant vers le bas, en touchant le fond ou par le retour d'Android.
import { useMemo } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { FondFlou, Verre } from './Verre';
import { Glisse } from './Defilement';
import useDescente from './useDescente';

// Animated.View passe par NativeWind (cssInterop, ui/FournisseurUi.jsx), qui perd le style fixe mêlé au style
// animé (barre d'onglets, essai du 9 déc.) : la feuille et son fond utilisent un composant animé propre au fichier.
const Bloc = Animated.createAnimatedComponent(View);

/**
 * Feuille commune aux fenêtres de l'application (filtres, date, choix du personnage, alertes).
 * `titre` : écrit en tête, avec « Fermer » à côté. Sans titre, le contenu offre lui-même une sortie
 * écrite (« Plus tard »). Toute la feuille se glisse : l'en-tête toujours,
 * le contenu quand il est en haut (verre/Defilement.jsx, à la place de ScrollView).
 * `clavier` : elle contient un champ, et monte avec le clavier ; seul l'en-tête se glisse alors, pour ne pas perdre une saisie.
 * `douce` : fermée par le parent, elle descend avant de disparaître. À ne pas donner à une feuille qui en ouvre une autre.
 * `croix` : « Fermer » devient une croix à gauche du titre, comme la feuille des applications d'Outlook (avenant 5, § 3.2).
 */
export default function Feuille({ visible = true, fermer, titre, clavier = false, croix = false, douce = false, style, children }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const { presente, partir, mesurer, geste, gesteEntete, styleFeuille, styleFond, y, defile } = useDescente({ visible, fermer, douce, clavier });
  const glisse = useMemo(() => (clavier ? null : { geste, y, defile }), [clavier, geste, y, defile]);

  const nomFermer = t('app.commun.fermer');
  // Avec un titre, « Fermer » est écrit : le fond n'a pas à le répéter au lecteur d'écran
  const lectureFond = titre
    ? { accessible: false, importantForAccessibility: 'no', accessibilityElementsHidden: true }
    : { accessibilityRole: 'button', accessibilityLabel: nomFermer };

  const entete = (
    <View collapsable={false} style={titre ? null : styles.prise}>
      <View style={styles.poignee} />
      {titre && croix ? (
        <View className="min-h-12 flex-row items-center gap-1 ps-1 pe-4">
          <Appui onPress={partir} accessibilityRole="button" accessibilityLabel={nomFermer} style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }} className="items-center justify-center">
            <Icone de={X} couleur={couleurs.lettre} />
          </Appui>
          <Text className="flex-1 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
        </View>
      ) : titre ? (
        <View className="min-h-12 flex-row items-center gap-3 ps-4 pe-1">
          <Text className="flex-1 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
          <Appui onPress={partir} accessibilityRole="button" accessibilityLabel={nomFermer} className="min-h-12 justify-center px-3">
            <Text className="font-demi text-base text-accent">{nomFermer}</Text>
          </Appui>
        </View>
      ) : null}
    </View>
  );

  return (
    <Modal visible={presente} transparent animationType="none" onRequestClose={partir} statusBarTranslucent navigationBarTranslucent>
      {/* Une fenêtre Modal a sa propre racine de gestes. Fermée, la feuille qui descend encore ne se touche plus. */}
      <GestureHandlerRootView style={{ flex: 1 }} pointerEvents={visible ? 'auto' : 'none'}>
        <KeyboardAvoidingView style={styles.cadre} behavior="padding" enabled={clavier}>
          <Bloc style={[StyleSheet.absoluteFill, styleFond]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={partir} {...lectureFond}>
              <FondFlou style={StyleSheet.absoluteFill} />
            </Pressable>
          </Bloc>
          <GestureDetector gesture={geste}>
            <Bloc style={[styles.feuille, { paddingBottom: marges.bottom + 16 }, style, styleFeuille]} onLayout={mesurer}>
              <Verre style={StyleSheet.absoluteFill} opacite={0.82} />
              <GestureDetector gesture={gesteEntete}>{entete}</GestureDetector>
              <Glisse.Provider value={glisse}>{children}</Glisse.Provider>
            </Bloc>
          </GestureDetector>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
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
