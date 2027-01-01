// Rôle : un support déjà déposé, dans la liste du prof : son titre, son descriptif, puis sa section, son état et ses lecteurs.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import { useTheme } from '../../theme';
import Icone from '../../ui/Icone';

/** `lecteurs` : leur nombre, ou rien tant qu'il n'est pas connu ; `section` : son nom, quand la liste n'est pas rangée par section. */
export default function LigneDepose({ support, section, lecteurs }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const detail = [section, t(support.visible ? 'app.classes.publieEtat' : 'app.classes.brouillonEtat'), lecteurs != null ? t('app.classes.lecteurs', { count: lecteurs }) : null];
  return (
    <View className="flex-row gap-3 rounded-petit bg-cellule p-4" accessible>
      <Icone de={support.type === 'lien' ? Link : FileText} couleur={couleurs.accent} />
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{support.titre}</Text>
        {support.description ? <Text className="font-texte text-sm leading-5 text-lettre">{support.description}</Text> : null}
        <Text className="font-texte text-sm text-lettre-attenuee">{detail.filter(Boolean).join(', ')}</Text>
      </View>
    </View>
  );
}
