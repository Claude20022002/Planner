// Rôle : avancée d'un envoi de fichier (leçon L6), commune à tous les envois : la barre, le pourcentage écrit, « Arrêter » quand l'envoi dure, puis la coche. La barre avance doucement et ne file jusqu'au bout qu'à la réponse du serveur (retours d'essai du 28 déc., § 4.3 bis).
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import Appui from './Appui';
import EnvoiReussi from './EnvoiReussi';
import { COURBE, DUREE_LENTE_MS, DUREE_MS } from './mouvement';

// Hors de NativeWind, qui perd le style fixe mêlé au style animé (verre/Feuille.jsx)
const Bloc = Animated.createAnimatedComponent(View);

/** Tant que le serveur n'a pas répondu, la barre reste derrière ce qui est vraiment parti */
export const PART_AVANT_REPONSE = 0.85;
/** Largeur dessinée, de 0 à 1 */
export const partDessinee = (pourcent) => (Math.min(100, Math.max(0, pourcent)) / 100) * PART_AVANT_REPONSE;

/**
 * `pourcent` : la part vraiment partie, null tant que l'envoi est trop court pour être suivi. `onArreter` : absent tant qu'il ne dure pas.
 * `recu` : la phrase de réussite, seulement après la réponse du serveur ; à vider avant un nouvel envoi. Un refus ou un arrêt n'en donne pas : la barre disparaît sans filer.
 */
export default function ProgressionEnvoi({ pourcent, onArreter, recu = '' }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const reduire = useReducedMotion();
  const largeur = useSharedValue(0);
  const dernier = useRef(0);
  const [pleine, setPleine] = useState(false);

  useEffect(() => {
    if (pourcent === null || recu) return;
    // Un nouvel envoi repart de zéro, sans reculer sous les yeux
    if (pourcent < dernier.current) largeur.set(0);
    dernier.current = pourcent;
    const part = partDessinee(pourcent);
    largeur.set(reduire ? part : withTiming(part, { duration: DUREE_LENTE_MS, easing: Easing.bezier(...COURBE) }));
  }, [pourcent, recu, reduire, largeur]);

  useEffect(() => {
    if (!recu || reduire) return undefined;
    // En accélérant, à la demande du chef (28 déc.) : la courbe de la charte, elle, ralentit
    largeur.set(withTiming(1, { duration: DUREE_MS, easing: Easing.in(Easing.cubic) }));
    const minuterie = setTimeout(() => setPleine(true), DUREE_MS);
    return () => {
      clearTimeout(minuterie);
      largeur.set(0);
      setPleine(false);
    };
  }, [recu, reduire, largeur]);

  const style = useAnimatedStyle(() => ({ width: `${largeur.get() * 100}%` }));

  if (recu && (reduire || pleine)) return <EnvoiReussi>{recu}</EnvoiReussi>;
  if (!recu && pourcent === null) return null;
  const parti = recu ? 100 : pourcent;
  return (
    <View className="gap-3">
      <View accessible accessibilityRole="progressbar" accessibilityLabel={t('app.envoi.enCours')} accessibilityValue={{ min: 0, max: 100, now: parti }} className="gap-2">
        <View className="h-2 overflow-hidden rounded-pilule bg-filet">
          <Bloc style={[{ height: '100%', borderRadius: 999, backgroundColor: couleurs.accent }, style]} />
        </View>
        <Text className="font-texte text-sm text-lettre">{parti < 100 ? t('app.envoi.progression', { pourcent: parti }) : t('app.envoi.verification')}</Text>
      </View>
      {/* Tout est parti : il n'y a plus rien à arrêter */}
      {onArreter && parti < 100 ? (
        <Appui onPress={onArreter} accessibilityRole="button" accessibilityLabel={t('app.envoi.arreter')} className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
          <Text className="font-demi text-base text-lettre">{t('app.envoi.arreter')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
