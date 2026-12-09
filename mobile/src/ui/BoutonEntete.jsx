// Rôle : bouton d'en-tête (retour ou fermer) du nouveau style, passé à Ecran en `retour`.
import { useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

/** `icone` : composant Lucide importé un par un. La couleur est le texte, pas le bandeau. */
export default function BoutonEntete({ icone, libelle, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="h-12 w-12 items-center justify-center">
      <Icone de={icone} couleur={couleurs.lettre} />
    </Appui>
  );
}
