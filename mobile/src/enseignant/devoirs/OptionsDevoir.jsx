// Rôle : « Plus d'options » d'un nouveau devoir : thème (COU-16), règle de retard (COU-02), points à vérifier (COU-17). Fermée, la ligne résume ce qui partira avec le devoir.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import Choix from '../../formulaire/Choix';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import ChampsPoints from './ChampsPoints';
import ChoixRegle from './ChoixRegle';
import { ECHEANCE_VIDE } from './regle';

/** `repris` : les points viennent du dernier devoir de la classe ; `touches` : l'enseignant y a mis la main. */
export const OPTIONS_VIDES = { theme: null, suite: { regle: 'accepter', fermeture: ECHEANCE_VIDE }, points: [], repris: false, touches: false };

/** L'enseignant a changé quelque chose : des points repris tout seuls ne comptent pas. */
export const optionsChangees = ({ theme, suite, touches }) => Boolean(theme) || suite.regle !== 'accepter' || touches;

/** « Retard accepté, 3 points à vérifier repris du dernier devoir » */
const resumer = ({ theme, suite, points, repris }, { themes, avecPoints }, t) => {
  const choisi = themes.find((s) => s.id_section === theme)?.titre;
  const nombre = avecPoints ? pointsSaisis(points).length : 0;
  return [
    choisi ? t('app.devoirsEnseignant.resume.theme', { theme: choisi }) : null,
    t(`app.devoirsEnseignant.resume.${suite.regle}`),
    nombre ? t(`app.devoirsEnseignant.resume.${repris ? 'pointsRepris' : 'points'}`, { count: nombre }) : null,
  ].filter(Boolean).join(', ');
};

/** `onChanger` reçoit seulement ce qui change ; `erreur` : la fin des dépôts en retard est à corriger. */
export default function OptionsDevoir({ ouvertes, onBasculer, themes, avecPoints, valeur, erreur, onChanger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const resume = resumer(valeur, { themes, avecPoints }, t);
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
          {themes.length ? (
            <View className="gap-1">
              <Choix libelle={t('app.devoirsEnseignant.theme')} options={[{ id: null, nom: t('app.devoirsEnseignant.sansTheme') }, ...themes.map((s) => ({ id: s.id_section, nom: s.titre }))]} valeur={valeur.theme} onChoisir={(theme) => onChanger({ theme })} />
              <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.themeAide')}</Text>
            </View>
          ) : null}
          <ChoixRegle valeur={valeur.suite} erreur={erreur} onChanger={(suite) => onChanger({ suite })} />
          {avecPoints ? <ChampsPoints lignes={valeur.points} aide={t(valeur.repris ? 'app.devoirsEnseignant.pointsRepris' : 'app.devoirsEnseignant.pointsAide')} onChanger={(points) => onChanger({ points, touches: true })} /> : null}
        </>
      ) : null}
    </View>
  );
}
