// Rôle : une erreur d'action, en couleur annule, avec l'icône d'alerte, annoncée au lecteur (leçon L2).
import { Text, View } from 'react-native';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import { useTheme } from '../theme';
import { useAnnonceIphone } from './annoncer';
import Icone from './Icone';

/**
 * Le dessin, sans marge (voir ErreurAnnoncee). `compact` : petit texte, sous un champ. `centre` : sous un avatar.
 * `muette` : le formulaire annonce lui-même ses erreurs, une seule fois (formulaire/useErreursChamps.js).
 */
export default function ErreurAction({ children, compact = false, centre = false, muette = false }) {
  const { couleurs } = useTheme();
  useAnnonceIphone(muette ? '' : children);
  if (!children) return null;
  return (
    <View className={`flex-row items-start gap-2 ${centre ? 'justify-center' : ''}`} accessibilityLiveRegion={muette ? 'none' : 'polite'}>
      <Icone de={CircleAlert} taille={compact ? 16 : 18} couleur={couleurs.annule} />
      <Text className={`${centre ? 'shrink' : 'flex-1'} ${compact ? 'font-texte text-sm leading-5' : 'font-demi text-base leading-6'} text-annule`}>{children}</Text>
    </View>
  );
}
