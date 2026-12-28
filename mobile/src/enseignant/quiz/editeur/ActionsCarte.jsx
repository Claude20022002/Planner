// Rôle : les actions d'une question (MOB-25, lot B) : monter, descendre, dupliquer, supprimer. Des boutons plutôt qu'un glissé : ils servent aussi au lecteur d'écran.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Copy from 'lucide-react-native/icons/copy';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';

function Action({ icone, libelle, onPress, inactif = false }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} disabled={inactif} accessibilityRole="button" accessibilityLabel={libelle} accessibilityState={{ disabled: inactif }} className={`h-12 w-12 items-center justify-center ${inactif ? 'opacity-30' : ''}`}>
      <Icone de={icone} taille={22} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}

/** Une action sans fonction ne s'affiche pas ; `premiere` et `derniere` éteignent le déplacement au bout de la liste */
export default function ActionsCarte({ rang, premiere, derniere, occupe = false, onMonter, onDescendre, onDupliquer, onSupprimer }) {
  const { t } = useTranslation();
  const nom = (cle) => t(`app.quizProf.actions.${cle}`, { n: rang });
  return (
    <View className="flex-row justify-end border-t border-filet pt-1">
      {onMonter ? <Action icone={ArrowUp} libelle={nom('monter')} onPress={onMonter} inactif={premiere || occupe} /> : null}
      {onDescendre ? <Action icone={ArrowDown} libelle={nom('descendre')} onPress={onDescendre} inactif={derniere || occupe} /> : null}
      {onDupliquer ? <Action icone={Copy} libelle={nom('dupliquer')} onPress={onDupliquer} inactif={occupe} /> : null}
      {onSupprimer ? <Action icone={Trash2} libelle={nom('supprimer')} onPress={onSupprimer} inactif={occupe} /> : null}
    </View>
  );
}
