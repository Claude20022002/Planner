// Rôle : squelette de la liste d'appel (RI-35) : la forme des lignes servies, aux mêmes dimensions, pour que rien ne saute à l'arrivée.
import { View } from 'react-native';
import { Squelette } from '../ui/Squelette';

/** `nombre` lignes en attente ; `libelle` (traduit) est lu par le lecteur d'écran */
export default function SqueletteAppel({ nombre = 6, libelle }) {
  return (
    <View
      className="ps-4 pe-3 pt-2"
      accessible={Boolean(libelle)}
      accessibilityLabel={libelle}
      accessibilityRole="progressbar"
    >
      {Array.from({ length: nombre }, (_, i) => (
        <View key={i} className="min-h-14 flex-row items-center gap-3 border-b border-filet">
          <Squelette className="h-[22px] w-[22px]" rond />
          <Squelette className="h-4 flex-1" />
          <Squelette className="h-4 w-16" />
        </View>
      ))}
    </View>
  );
}