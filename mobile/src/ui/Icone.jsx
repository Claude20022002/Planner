// Rôle : icône Lucide aux couleurs du thème (UIX-10h) ; décorative par défaut, le texte voisin dit ce qu'elle veut dire.
import { useTheme } from '../theme';

/** `de` : le composant Lucide (`import { Calendar } from 'lucide-react-native'`) */
export default function Icone({ de: Composant, taille = 22, couleur, epaisseur = 2 }) {
  const { couleurs } = useTheme();
  return <Composant size={taille} color={couleur ?? couleurs.lettre} strokeWidth={epaisseur} accessibilityElementsHidden importantForAccessibility="no" />;
}
