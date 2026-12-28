// Rôle : l'interrupteur de l'application, le seul : centré dans sa ligne, aux couleurs du thème, avec son nom lu.
import { Switch } from 'react-native';
import { useTheme } from '../theme';

// Sur iPhone, React Native pose le sien en haut de la ligne (alignSelf: 'flex-start'), malgré `items-center` autour (essai du 28 déc.)
const AU_MILIEU = { alignSelf: 'center' };

/** `libelle` : le nom lu ; `aide` : la précision ou l'erreur lue après lui */
export default function Bascule({ libelle, aide, valeur, onChanger, desactive = false }) {
  const { couleurs } = useTheme();
  return (
    <Switch
      value={valeur}
      onValueChange={onChanger}
      disabled={desactive}
      trackColor={{ true: couleurs.accent, false: couleurs.filet }}
      accessibilityLabel={libelle}
      accessibilityHint={aide}
      style={AU_MILIEU}
    />
  );
}
