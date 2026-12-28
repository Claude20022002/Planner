// Rôle : bandeau d'un cours (COU-16) : son nom et son groupe sur le bleu nuit de la charte, avec un motif dessiné dans sa couleur ; aucune image téléchargée.
import { I18nManager, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { couleurs } from '../../../shared/charte/index.js';
import { couleurCours } from '../../../shared/cours/flux.js';

/** Deux ronds et une bande, du côté de la fin ; caché au lecteur d'écran */
function Motif({ couleur }) {
  return (
    <View pointerEvents="none" className="absolute bottom-0 end-0 top-0 w-56" style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 220 120" preserveAspectRatio="xMaxYMid slice">
        <Circle cx={190} cy={20} r={62} fill={couleur} opacity={0.75} />
        <Circle cx={128} cy={104} r={34} fill={couleur} opacity={0.4} />
        <Path d="M92 0h22L62 120H40z" fill={couleurs.blanc} opacity={0.07} />
      </Svg>
    </View>
  );
}

export default function Bandeau({ cours, nom, groupe }) {
  if (!nom) return null;
  return (
    <View className="mx-4 mt-1 min-h-28 justify-end gap-1 overflow-hidden rounded-grand bg-charte-bleu-nuit px-4 pb-4 pt-10">
      <Motif couleur={couleurCours(cours)} />
      <Text className="font-gras text-3xl text-charte-blanc" style={{ maxWidth: '80%' }} accessibilityRole="header">{nom}</Text>
      {groupe ? <Text className="font-texte text-base text-charte-bleu-pale">{groupe}</Text> : null}
    </View>
  );
}
