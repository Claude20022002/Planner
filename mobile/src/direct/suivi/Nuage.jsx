// Rôle : le nuage des réponses écrites (MOB-25, lot B) : plus un mot revient, plus il est grand ; il grandit à mesure.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { DUREE_LENTE_MS } from '../../ui/mouvement';

const Mot = Animated.createAnimatedComponent(Text);
const TAILLE = { min: 16, max: 34 };

export const tailleDuMot = (nombre, max) => Math.round(TAILLE.min + (TAILLE.max - TAILLE.min) * (max > 1 ? (nombre - 1) / (max - 1) : 0));

/** `nuage` : `[{ texte, nombre }]`, les plus fréquents d'abord. Les mots sont ceux des étudiants : affichés tels quels, sans mise en forme. */
export default function Nuage({ nuage }) {
  const { t } = useTranslation();
  const { couleurs, polices } = useTheme();
  const reduire = useReducedMotion();
  const max = nuage.reduce((m, x) => Math.max(m, x.nombre), 1);
  return (
    <View className="flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2">
      {nuage.map((m) => (
        <Mot
          key={m.texte}
          accessibilityLabel={`${m.texte}, ${t('app.pilotage.voix', { count: m.nombre })}`}
          maxFontSizeMultiplier={1.4}
          style={{ fontFamily: polices.panneau, color: m.nombre === max ? couleurs.accent : couleurs.lettre, fontSize: tailleDuMot(m.nombre, max), transitionProperty: 'fontSize', transitionDuration: reduire ? 0 : DUREE_LENTE_MS }}
        >
          {m.texte}
        </Mot>
      ))}
    </View>
  );
}
