// Rôle : entourer le temps restant d’un anneau qui se vide pendant le compte à rebours.
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme';

const RAYON = 44;
const TOUR = 2 * Math.PI * RAYON;

export default function Anneau({ part, texte, libelle }) {
  const { couleurs } = useTheme();
  const diametre = Math.min(248, useWindowDimensions().width - 32);
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={libelle}
      className="items-center justify-center"
      style={{ width: diametre, height: diametre }}
    >
      <Svg style={StyleSheet.absoluteFill} width={diametre} height={diametre} viewBox="0 0 100 100" accessible={false}>
        <Circle cx={50} cy={50} r={RAYON} fill="none" stroke={couleurs.filet} strokeWidth={5} />
        {part > 0 ? (
          <Circle
            cx={50}
            cy={50}
            r={RAYON}
            fill="none"
            stroke={couleurs.accent}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={[TOUR, TOUR]}
            strokeDashoffset={TOUR * (1 - part)}
            rotation={-90}
            origin="50, 50"
          />
        ) : null}
      </Svg>
      <Text
        className="text-center font-gras text-lettre"
        style={{ width: '82%', fontSize: 34, fontVariant: ['tabular-nums'] }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {texte}
      </Text>
    </View>
  );
}
