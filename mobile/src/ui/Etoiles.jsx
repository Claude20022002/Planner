// Rôle : note affichée en étoiles Lucide. Icone ne transmet pas le remplissage du tracé.
import { View } from 'react-native';
import Star from 'lucide-react-native/icons/star';
import { useTheme } from '../theme';

/** `note` de 0 à `sur` ; `libelle` est lu à la place des étoiles. */
export default function Etoiles({ note = 0, sur = 5, taille = 16, libelle }) {
  const { couleurs } = useTheme();
  return (
    <View className="flex-row gap-0.5" accessible accessibilityLabel={libelle}>
      {Array.from({ length: sur }, (_, i) => {
        const pleine = i < note;
        return (
          <Star
            key={i}
            size={taille}
            color={couleurs.lettre}
            fill={pleine ? couleurs.lettre : 'none'}
            strokeWidth={2}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        );
      })}
    </View>
  );
}
