// Rôle : voile de départ : un court chargement couvre l'application pendant la déconnexion, puis s'efface sur l'écran de connexion (chef, essai iPhone du 27 déc.).
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import { annoncer } from '../ui/annoncer';
import { DUREE_LENTE_MS, DUREE_MS } from '../ui/mouvement';
import { useAuth } from './AuthContext';

/** Posé au-dessus de la pile : l'écran change dessous, sans coupure visible */
export default function VoileDeconnexion() {
  const { depart } = useAuth();
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const reduire = useReducedMotion();
  const libelle = t('app.compte.deconnexionEnCours');
  useEffect(() => {
    if (depart) annoncer(libelle);
  }, [depart, libelle]);
  if (!depart) return null;
  return (
    <Animated.View
      style={StyleSheet.absoluteFill}
      entering={reduire ? undefined : FadeIn.duration(DUREE_MS)}
      exiting={reduire ? undefined : FadeOut.duration(DUREE_LENTE_MS)}
      accessibilityViewIsModal
    >
      <View className="flex-1 items-center justify-center gap-4 bg-fond" accessible accessibilityRole="progressbar" accessibilityLabel={libelle}>
        <ActivityIndicator size="large" color={couleurs.accent} />
        <Text className="font-moyen text-base text-lettre-attenuee">{libelle}</Text>
      </View>
    </Animated.View>
  );
}
