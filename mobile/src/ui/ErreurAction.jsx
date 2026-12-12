// Rôle : une erreur d'action, en couleur annule, avec l'icône d'alerte, annoncée au lecteur (leçon L2).
import { Text, View } from 'react-native';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import { useTheme } from '../theme';
import Icone from './Icone';

/** Le dessin, sans marge (voir ErreurAnnoncee). `compact` : petit texte, sous un champ. `centre` : sous un avatar. */
export default function ErreurAction({ children, compact = false, centre = false }) {
  const { couleurs } = useTheme();
  if (!children) return null;
  return (
    <View className={`flex-row items-start gap-2 ${centre ? 'justify-center' : ''}`} accessibilityLiveRegion="polite">
      <Icone de={CircleAlert} taille={compact ? 16 : 18} couleur={couleurs.annule} />
      <Text className={`${centre ? 'shrink' : 'flex-1'} ${compact ? 'font-texte text-sm leading-5' : 'font-demi text-base leading-6'} text-annule`}>{children}</Text>
    </View>
  );
}
