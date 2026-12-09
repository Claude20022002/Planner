// Rôle : jeux d'un module, en cartes, rangés par cycle puis par domaine. Sans image, le texte suffit.
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { cartesRangees } from './cartes.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

const VUES = {
  'terminal-linux': require('../../../shared/jeux/images/terminal-linux.webp'),
  'big-o-lab': require('../../../shared/jeux/images/big-o-lab.webp'),
  'quete-sql': require('../../../shared/jeux/images/quete-sql.webp'),
  'cpu-process': require('../../../shared/jeux/images/cpu-process.webp'),
  'robot-route': require('../../../shared/jeux/images/robot-route.webp'),
  'topo-reseau': require('../../../shared/jeux/images/topo-reseau.webp'),
  'tri-cyber': require('../../../shared/jeux/images/tri-cyber.webp'),
  'threshold-lab': require('../../../shared/jeux/images/threshold-lab.webp'),
  'budget-erp': require('../../../shared/jeux/images/budget-erp.webp'),
  'sprint-agile': require('../../../shared/jeux/images/sprint-agile.webp'),
  'stock-pilot': require('../../../shared/jeux/images/stock-pilot.webp'),
};

export default function GroupeJeux({ jeux, langue, ouvrir }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const groupes = cartesRangees(jeux, langue, (code) => VUES[code]);

  return groupes.map((cycle) => (
    <View key={cycle.cycle}>
      <Text className="px-4 pb-0.5 pt-3 font-demi text-base text-lettre" accessibilityRole="header">{cycle.titre}</Text>
      {cycle.domaines.map((domaine) => (
        <View key={domaine.domaine}>
          <Text className="px-4 pb-0.5 pt-2 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{domaine.titre}</Text>
          {domaine.jeux.map((carte) => {
            const p = carte.progression;
            const progression = t('app.jeux.progression', { reussis: p.reussis, total: p.total, points: p.points });
            const largeur = `${p.total ? Math.round((100 * p.reussis) / p.total) : 0}%`;
            return (
              <Appui
                key={carte.code}
                onPress={() => ouvrir(carte.code)}
                accessibilityRole="button"
                accessibilityLabel={`${carte.titre}, ${carte.domaine}, ${carte.accroche}, ${progression}`}
                className="mx-4 mb-3 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3"
              >
                {carte.image ? (
                  <Image source={VUES[carte.code]} className="h-16 w-16 rounded-petit" accessible={false} />
                ) : (
                  <View className="h-16 w-16 rounded-petit bg-fond" />
                )}
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre">{carte.titre}</Text>
                  <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{carte.domaine}</Text>
                  <Text className="mt-1 font-texte text-sm leading-5 text-lettre">{carte.accroche}</Text>
                  <View className="mt-2 h-1.5 overflow-hidden rounded-pilule bg-filet">
                    <View className="h-1.5 rounded-pilule bg-en-cours" style={{ width: largeur }} />
                  </View>
                  <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{progression}</Text>
                </View>
                <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
              </Appui>
            );
          })}
        </View>
      ))}
    </View>
  ));
}
