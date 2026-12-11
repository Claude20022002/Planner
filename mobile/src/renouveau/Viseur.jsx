// Rôle : viseur du renouveau : un cadre carré à quatre coins, posé sur l'image de la caméra. C'est un repère,
// pas un bouton : il ne capte aucun appui et porte un nom accessible. Aucune position absolue : deux rangées
// et des bordures logiques, pour que le cadre suive le sens de lecture.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TRAITS } from './jetons';
import { useTheme } from './Theme';

const COIN = 32;

export default function Viseur({ taille = 240, style }) {
  const { t } = useTranslation();
  const theme = useTheme();
  // Un coin : deux bordures qui se rejoignent, en haut ou en bas, au début ou à la fin de la ligne
  const coin = (haut, debut) => ({
    width: COIN,
    height: COIN,
    borderColor: theme.surFondSombre,
    borderTopWidth: haut ? TRAITS.accent : 0,
    borderBottomWidth: haut ? 0 : TRAITS.accent,
    borderStartWidth: debut ? TRAITS.accent : 0,
    borderEndWidth: debut ? 0 : TRAITS.accent,
  });
  const rangee = { flexDirection: 'row', justifyContent: 'space-between' };
  return (
    <View accessible accessibilityLabel={t('renouveau:scan.cadre')} pointerEvents="none" style={[{ width: taille, height: taille, justifyContent: 'space-between' }, style]}>
      <View style={rangee}>
        <View style={coin(true, true)} />
        <View style={coin(true, false)} />
      </View>
      <View style={rangee}>
        <View style={coin(false, true)} />
        <View style={coin(false, false)} />
      </View>
    </View>
  );
}
