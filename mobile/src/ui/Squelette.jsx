// Rôle : squelettes de chargement (RI-35) : la forme de ce qui arrive, aux mêmes dimensions, pour que rien ne saute.
import { View } from 'react-native';

/**
 * Immobiles : le chargement revient des dizaines de fois par jour, et la charte n'a pas de durée
 * pour une pulsation (RI-22). L'attente se lit à la forme grise, pas au mouvement.
 */
export function Squelette({ className = 'h-4 w-full', rond = false }) {
  return <View className={`bg-filet ${rond ? 'rounded-pilule' : 'rounded-commande'} ${className}`} accessibilityElementsHidden importantForAccessibility="no" />;
}

/** Une carte de séance en attente : titre, deux lignes, une puce */
export function SqueletteCarte() {
  return (
    <View className="bg-cellule rounded-petit p-4 gap-2">
      <Squelette className="h-5 w-3/5" />
      <Squelette className="h-4 w-4/5" />
      <Squelette className="h-4 w-2/5" />
      <Squelette className="h-6 w-20 mt-1" rond />
    </View>
  );
}

/** Une liste en attente : `nombre` cartes ; `libelle` (« Chargement… », traduit) est lu par le lecteur d'écran */
export function SqueletteListe({ nombre = 3, libelle }) {
  return (
    <View className="gap-3" accessible={Boolean(libelle)} accessibilityLabel={libelle} accessibilityRole="progressbar">
      {Array.from({ length: nombre }, (_, i) => (
        <SqueletteCarte key={i} />
      ))}
    </View>
  );
}
