import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../theme';

/**
 * Offres de stage publiées par l'école (STA-01) : la carte ouvre la liste lue depuis Planner ;
 * la publication, elle, reste sur le site. Sortie de la page le 5 décembre (règle des 300 lignes).
 */
export default function CarteOffresStage() {
  const router = useRouter();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const { t } = useTranslation();

  return (
    <Pressable
      onPress={() => router.push('/stage/offres')}
      style={({ pressed }) => [styles.offres, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={t('app.stages.titre')}
    >
      <MaterialCommunityIcons name="briefcase-outline" size={22} color={couleurs.accent} />
      <View style={styles.texte}>
        <Text style={styles.titre}>{t('app.stages.titre')}</Text>
        <Text style={styles.resume} numberOfLines={2}>
          {t('app.stages.resume')}
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={couleurs.lettreAttenuee} />
    </Pressable>
  );
}

const useStyles = creerStyles((t) => ({
  offres: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 14,
    minHeight: CIBLE_TACTILE,
    borderRadius: t.rayons.sm,
    backgroundColor: t.couleurs.cellule,
    borderWidth: t.sombre ? 0 : 1,
    borderColor: t.couleurs.filet,
  },
  texte: { flex: 1 },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 16 },
  resume: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, marginTop: 2, lineHeight: 18 },
}));
