// Rôle : confirmation avant un retrait ou une suppression (RI-07), la même partout : elle nomme ce qui part, dit la conséquence, et son bouton rouge porte l'action.
import { Alert } from 'react-native';

/** `titre` nomme l'élément ; `action` : le verbe du bouton (« Retirer ») ; rien ne part tant qu'on ne l'a pas touché */
export default function confirmer({ titre, message, annuler, action, surAction }) {
  Alert.alert(titre, message, [
    { text: annuler, style: 'cancel' },
    { text: action, style: 'destructive', onPress: surAction },
  ], { cancelable: true });
}
