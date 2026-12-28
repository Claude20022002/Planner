// Rôle : champ de recherche et commande d'effacement de la Bibliothèque.
import { TextInput, View } from 'react-native';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { SAISIE } from '../ui/saisie';

export default function RechercheDocuments({ saisie, onSaisie, onEffacer, t }) {
  const { couleurs } = useTheme();
  return (
    <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande border border-bord bg-cellule px-3">
      <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
      <TextInput
        value={saisie}
        onChangeText={onSaisie}
        placeholder={t('app.bibliotheque.rechercher')}
        placeholderTextColor={couleurs.lettreAttenuee}
        className="min-h-12 flex-1 font-texte text-lettre"
        style={SAISIE}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel={t('app.bibliotheque.rechercher')}
      />
      {saisie ? (
        <Appui onPress={onEffacer} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacer')} className="h-12 w-12 items-center justify-center rounded-petit">
          <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
        </Appui>
      ) : null}
    </View>
  );
}
