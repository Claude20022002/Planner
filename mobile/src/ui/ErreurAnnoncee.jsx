// Rôle : erreur d'action avec la marge de son écran ; le dessin (couleur « annule », icône, annonce) vient d'ErreurAction (leçon L2).
import { View } from 'react-native';
import ErreurAction from './ErreurAction';

/** Rien si le texte est vide. `classe` donne la marge du bloc ; `compact` et `centre` vont au dessin. */
export default function ErreurAnnoncee({ children, classe = '', compact = false, centre = false }) {
  if (!children) return null;
  return (
    <View className={classe}>
      <ErreurAction compact={compact} centre={centre}>{children}</ErreurAction>
    </View>
  );
}
