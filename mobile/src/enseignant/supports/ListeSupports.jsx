// Rôle : supports d'une classe, rangés par section (MOB-23, lot 1 ; MOB-24) : nature et objectif de la section, bouton pour la modifier, puis ses supports.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Pencil from 'lucide-react-native/icons/pencil';
import { NATURES_SECTION } from '../../../../shared/cours/section.js';
import BoutonEntete from '../../ui/BoutonEntete';
import LigneDepose from './LigneDepose';

/** `espace` : la réponse de chargerEspace ; `lecteurs` : le rendu de useLecteurs. */
export default function ListeSupports({ espace, lecteurs = {}, onModifierSection }) {
  const { t } = useTranslation();
  return (espace?.sections ?? []).map((s) => (
    <View key={s.id_section} className="gap-2 px-4">
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <Text className="font-demi text-base text-lettre" accessibilityRole="header">{s.titre}</Text>
          {NATURES_SECTION.includes(s.nature) ? <Text className="font-texte text-sm text-lettre-attenuee">{t(`app.classes.natures.${s.nature}`)}</Text> : null}
        </View>
        <BoutonEntete icone={Pencil} libelle={t('app.classes.modifierLaSection', { section: s.titre })} onPress={() => onModifierSection(s)} />
      </View>
      {s.objectif ? <Text className="font-texte text-base leading-6 text-lettre">{s.objectif}</Text> : null}
      {(s.supports ?? []).map((support) => <LigneDepose key={support.id_support} support={support} lecteurs={lecteurs[support.id_support]} />)}
    </View>
  ));
}
