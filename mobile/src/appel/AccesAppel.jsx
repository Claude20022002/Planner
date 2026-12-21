// Rôle : entrée de l'appel depuis la fiche de séance (MOB-02) : une seule action pleine, quand le serveur a donné le droit d'appeler ; puis la préparation hors ligne (MOB-08) et la liste des appels préparés.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import CloudDownload from 'lucide-react-native/icons/cloud-download';
import CloudOff from 'lucide-react-native/icons/cloud-off';
import { peutPreparerHorsLigne } from './statuts';
import { textesEnseignant } from '../enseignant/textes';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

export default function AccesAppel({ seance, appelPossible = true }) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const tx = textesEnseignant(i18n.language);
  return (
    <View className="mx-4 mt-3 gap-2">
      {appelPossible ? (
        <Appui
          haptique
          onPress={() => router.push(`/appel/${seance.id}`)}
          className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-petit bg-accent px-4"
          accessibilityRole="button"
          accessibilityLabel={tx.appel.faire}
        >
          <Icone de={ClipboardCheck} taille={22} couleur={couleurs.surAccent} />
          <Text className="font-gras text-base text-sur-accent">{tx.appel.faire}</Text>
        </Appui>
      ) : null}
      {peutPreparerHorsLigne(seance) ? (
        <Appui
          onPress={() => router.push(`/appel/horsLigne/${seance.id}`)}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet bg-cellule px-4"
          accessibilityRole="button"
          accessibilityLabel={tx.horsLigne.preparer}
          accessibilityHint={tx.horsLigne.entreeAide}
        >
          <Icone de={CloudDownload} taille={22} couleur={couleurs.lettre} />
          <Text className="font-demi text-base text-lettre">{tx.horsLigne.preparer}</Text>
        </Appui>
      ) : null}
      <Appui
        onPress={() => router.push('/appel/horsLigne')}
        className="min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet px-4"
        accessibilityRole="button"
        accessibilityLabel={tx.horsLigne.entree}
      >
        <Icone de={CloudOff} taille={22} couleur={couleurs.lettre} />
        <Text className="font-demi text-base text-lettre">{tx.horsLigne.entree}</Text>
      </Appui>
    </View>
  );
}
