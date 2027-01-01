// Rôle : le dossier de l'écran de dépôt (COU-21, avenant 1) : un onglet au nom de la section, puis les feuilles posées dedans.
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { couleursDossier } from './couleursDossier';

export default function Dossier({ titre, children }) {
  const theme = useTheme();
  const { dossier, surDossier } = couleursDossier(theme);
  const rayon = theme.rayons.lg;
  return (
    <View className="mx-4">
      <View className="self-start px-4 pb-1 pt-3" style={{ backgroundColor: dossier, borderTopStartRadius: rayon, borderTopEndRadius: rayon, minWidth: '45%', maxWidth: '85%' }}>
        <Text className="font-demi text-base" style={{ color: surDossier }} numberOfLines={2}>{titre}</Text>
      </View>
      <View className="gap-3 p-4" style={{ backgroundColor: dossier, borderTopEndRadius: rayon, borderBottomStartRadius: rayon, borderBottomEndRadius: rayon }}>
        {children}
      </View>
    </View>
  );
}
