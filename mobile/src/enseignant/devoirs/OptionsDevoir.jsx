// Rôle : « Plus d'options » d'un nouveau devoir : règle de retard (COU-02), points à vérifier (COU-17). Fermée, la ligne résume ce qui partira avec le devoir.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import ChampsPoints from './ChampsPoints';
import ChoixRegle from './ChoixRegle';
import { ECHEANCE_VIDE } from './regle';

/** `repris` : les points viennent du dernier devoir de la classe ; `touches` : l'enseignant y a mis la main. */
export const OPTIONS_VIDES = { suite: { regle: 'accepter', fermeture: ECHEANCE_VIDE }, points: [], repris: false, touches: false };

/** L'enseignant a changé quelque chose : des points repris tout seuls ne comptent pas. */
export const optionsChangees = ({ suite, touches }) => suite.regle !== 'accepter' || touches;

/** « Retard accepté, 3 points à vérifier repris du dernier devoir » */
const resumer = ({ suite, points, repris }, avecPoints, t) => {
  const nombre = avecPoints ? pointsSaisis(points).length : 0;
  return [
    t(`app.devoirsEnseignant.resume.${suite.regle}`),
    nombre ? t(`app.devoirsEnseignant.resume.${repris ? 'pointsRepris' : 'points'}`, { count: nombre }) : null,
  ].filter(Boolean).join(', ');
};

/** `onChanger` reçoit seulement ce qui change ; `erreur` : la fin des dépôts en retard est à corriger. */
export default function OptionsDevoir({ ouvertes, onBasculer, avecPoints, valeur, erreur, onChanger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const resume = resumer(valeur, avecPoints, t);
  return (
    <View className="gap-3">
      <Appui
        onPress={onBasculer}
        accessibilityRole="button"
        accessibilityLabel={t('app.devoirsEnseignant.plusOptions')}
        accessibilityValue={{ text: resume }}
        accessibilityState={{ expanded: ouvertes }}
        className="min-h-12 flex-row items-center gap-3 rounded-petit border border-filet px-3 py-2"
      >
        <View className="flex-1">
          <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.plusOptions')}</Text>
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{resume}</Text>
        </View>
        <Icone de={ouvertes ? ChevronUp : ChevronDown} couleur={couleurs.lettre} />
      </Appui>
      {ouvertes ? (
        <>
          <ChoixRegle valeur={valeur.suite} erreur={erreur} onChanger={(suite) => onChanger({ suite })} />
          {avecPoints ? <ChampsPoints lignes={valeur.points} aide={t(valeur.repris ? 'app.devoirsEnseignant.pointsRepris' : 'app.devoirsEnseignant.pointsAide')} onChanger={(points) => onChanger({ points, touches: true })} /> : null}
        </>
      ) : null}
    </View>
  );
}
