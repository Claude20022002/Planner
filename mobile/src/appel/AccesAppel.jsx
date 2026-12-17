// Rôle : entrée de l'appel depuis la fiche de séance (MOB-02) : une seule action pleine, quand le serveur a donné le droit d'appeler.
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import { textesEnseignant } from '../enseignant/textes';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

export default function AccesAppel({ seance }) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const tx = textesEnseignant(i18n.language);
  return (
    <Appui
      haptique
      onPress={() => router.push(`/appel/${seance.id}`)}
      exterieur="mx-4 mt-3"
      className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-petit bg-accent px-4"
      accessibilityRole="button"
      accessibilityLabel={tx.appel.faire}
    >
      <Icone de={ClipboardCheck} taille={22} couleur={couleurs.surAccent} />
      <Text className="font-gras text-base text-sur-accent">{tx.appel.faire}</Text>
    </Appui>
  );
}