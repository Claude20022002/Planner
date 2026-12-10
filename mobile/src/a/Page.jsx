import { I18nManager, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import './textes';
import Appui from './Appui';
import { ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * Cadre d'une page de la pile dans la version A (plan, § 4.1 : deux niveaux au plus, RI-12) : en
 * tête la flèche de retour, puis le titre de la page ; le contenu défile dessous, sur le fond de
 * l'écran. La flèche est une icône seule, permise pour la navigation (RI-05), avec son nom pour le
 * lecteur d'écran ; elle s'inverse de droite à gauche (RI-42). Sans page d'où revenir (lien
 * direct, notification), elle ramène à Maintenant. Le retour d'Android et le geste d'iOS font de même.
 */
export default function Page({ titre, children, refreshControl }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { palette, textes } = useStyleA();
  const marges = useSafeAreaInsets();
  const taille = useTailleIcone(TAILLES.titre - 4);
  const Fleche = I18nManager.isRTL ? ArrowRight : ArrowLeft;
  const revenir = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.ecran, { backgroundColor: palette.fond }]}>
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: marges.top + ESPACE.s, paddingBottom: marges.bottom + ESPACE.l }]}
        refreshControl={refreshControl}
      >
        <Appui onPress={revenir} accessibilityLabel={t('a.page.retour')} style={styles.retour}>
          <Fleche size={taille} color={palette.texte} />
        </Appui>
        <Text style={textes.titre} accessibilityRole="header">
          {titre}
        </Text>
        {children}
      </ScrollView>
      {/* Sous l'heure et les icônes du téléphone, le fond de l'écran : le contenu ne passe pas dessous */}
      <View style={[styles.barreEtat, { height: marges.top, backgroundColor: palette.fond }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  barreEtat: { position: 'absolute', top: 0, left: 0, right: 0 },
  contenu: { paddingHorizontal: ESPACE.m, gap: ESPACE.m },
  // Collée au début de la ligne : la flèche se lit sous le pouce sans déborder la marge
  retour: { alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center', borderRadius: RAYON.pilule, marginStart: -ESPACE.s },
});
