// Rôle : solution d'une simulation, en lecture seule, dans la langue de l'écran.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BoutonSimulation } from './AtelierSimulation';
import { lignesSolution } from '../../../shared/simulations/presentation.js';

export default function SolutionSimulation({ jeu, defi, etat, session }) {
  const { t: traduire, i18n } = useTranslation();
  const t = (cle, valeurs) => String(traduire(`simulations.${cle}`, valeurs));
  const suivi = etat.etats[defi.id];
  return (
    <View className="gap-2" accessibilityLiveRegion="polite">
      {suivi?.echecs >= 3 && !etat.solution ? <Text className="font-texte text-base leading-6 text-lettre">{t('solutionConseil')}</Text> : null}
      <Text className="font-texte text-base leading-6 text-lettre">{t(suivi?.solution_vue ? (suivi.sans_points ? 'solutionSansPoints' : 'solutionConserve') : 'solutionCout')}</Text>
      <BoutonSimulation onPress={session.voirSolution} disabled={etat.occupe || Boolean(etat.solution)}>{t('voirSolution')}</BoutonSimulation>
      {etat.solution ? (
        <View>
          <Text accessibilityRole="header" className="font-texte text-base leading-6 text-lettre">{t('solutionTitre')}</Text>
          {lignesSolution(jeu, defi, etat.solution, t, i18n.language).map((ligne) => (
            <Text key={ligne.label} className="font-texte text-base leading-6 text-lettre">{ligne.label}: {ligne.valeur}</Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
