import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Settings from 'lucide-react-native/icons/settings';
import { useAuth } from '../../auth/AuthContext';
import '../../a/textes';
import Ligne from '../../a/Ligne';
import { ESPACE, useStyleA } from '../../a/style';

/**
 * Moi, troisième onglet de la version A (plan mob-version-a.md, § 4.2) : le nom, puis les réglages.
 * Première version, avec la barre à trois onglets ; la suite (initiales, cartes à grand chiffre,
 * « À l'école », déconnexion) vient au commit suivant.
 */
export default function Moi() {
  const { t } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const { palette, textes } = useStyleA();
  const marges = useSafeAreaInsets();
  const nom = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ');

  return (
    <View style={[styles.ecran, { backgroundColor: palette.fond }]}>
      <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: marges.top + ESPACE.s }]}>
        <Text style={textes.titre} accessibilityRole="header">
          {nom || t('a.moi.titre')}
        </Text>
        <Ligne icone={Settings} libelle={t('a.moi.reglages')} detail={t('a.moi.reglagesDetail')} onPress={() => router.push('/moi/reglages')} />
      </ScrollView>
      <View style={[styles.barreEtat, { height: marges.top, backgroundColor: palette.fond }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  barreEtat: { position: 'absolute', top: 0, left: 0, right: 0 },
  contenu: { paddingHorizontal: ESPACE.m, paddingBottom: ESPACE.l, gap: ESPACE.m },
});
