// Rôle : à la place de la séance en vedette quand rien n'est prévu (avenant 5, § 3.3) : la même carte claire au fond de feuilles, pour que l'écran garde son élément principal.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import FeuillesCarte from './FeuillesCarte';

/** Titre et phrase de board.noSessions*, en tête d'Aujourd'hui, lus ensemble par le lecteur d'écran */
export default function SpotlightVide() {
  const { t } = useTranslation();
  const titre = t('board.noSessionsTitle');
  const corps = t('board.noSessionsBody');
  return (
    <View accessible accessibilityLabel={`${titre}. ${corps}`} className="mx-4 mt-2 gap-2 overflow-hidden rounded-carte bg-cellule p-4">
      <FeuillesCarte />
      <Text className="font-gras text-2xl text-lettre" maxFontSizeMultiplier={1.4}>{titre}</Text>
      <Text className="font-texte text-base leading-6 text-lettre-attenuee">{corps}</Text>
    </View>
  );
}
