// Rôle : filtres choisis dans la Bibliothèque, visibles sans rouvrir le panneau (G8-4) : une puce chacun, qui le retire au toucher.
import { ScrollView, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

function Chevrons(props) {
  const Pictogramme = require('lucide-react-native/icons/chevron-down').default;
  return <Pictogramme {...props} />;
}

/** `filtres` : [{ cle, nom, onRetirer }], déjà limités à ceux qui sont choisis */
export default function PucesFiltres({ filtres, onOuvrir }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  return (
    <ScrollView horizontal className="mt-3 grow-0 shrink-0" contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">
      <Appui onPress={onOuvrir} accessibilityRole="button" className="min-h-11 flex-row items-center gap-2 rounded-pilule border border-bord px-3">
        <Text className="font-demi text-sm text-lettre">{t('app.bibliotheque.filtres')}</Text>
        <Icone de={Chevrons} taille={16} couleur={couleurs.lettre} />
      </Appui>
      {filtres.map(({ cle, nom, onRetirer }) => (
        <Appui key={cle} onPress={onRetirer} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.retirerFiltre', { nom })} className="min-h-11 flex-row items-center gap-2 rounded-pilule bg-accent px-3">
          <Text className="shrink font-demi text-sm text-sur-accent">{nom}</Text>
          <Icone de={X} taille={16} couleur={couleurs.surAccent} />
        </Appui>
      ))}
    </ScrollView>
  );
}
