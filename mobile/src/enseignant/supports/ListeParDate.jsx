// Rôle : les supports d'une classe regroupés par jour de dépôt, du plus récent au plus ancien.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import LigneDepose from './LigneDepose';
import { rangerParDate, titreDuJour } from './parDate';

export default function ListeParDate({ espace, lecteurs }) {
  const { t, i18n } = useTranslation();
  return rangerParDate(espace).map(({ jour, supports }) => (
    <View key={jour ?? 'sans-date'} className="gap-2 px-4">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{titreDuJour(jour, { t, langue: i18n.language })}</Text>
      {supports.map((support) => <LigneDepose key={support.id_support} support={support} section={support.section} lecteurs={lecteurs[support.id_support]} />)}
    </View>
  ));
}
