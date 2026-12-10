// Rôle : écran de la semaine du renouveau : le titre de la semaine, les deux boutons de navigation, le retour
// à aujourd'hui, la bande des six jours, puis les jours et leurs fiches. Les données viennent de useSemaine ;
// le détail d'une séance et l'écran d'un événement sont ceux de l'application existante, dont aucune fonction
// n'est modifiée ici.
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { formatDayLabel, toLocalISODate } from '../../../../shared/session.js';
import { routeEvenement } from '../../evenement/ouvrir';
import BandeJours from '../../renouveau/BandeJours';
import Bouton from '../../renouveau/Bouton';
import Ecran from '../../renouveau/Ecran';
import EnTete from '../../renouveau/EnTete';
import Semaine from '../../renouveau/Semaine';
import { ESPACES } from '../../renouveau/jetons';
import useSemaine from '../../renouveau/useSemaine';
import { ouvrirSeance } from '../../seance/ouvrir';

export default function SemaineEcran() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { lundi, jours, seances, evenements, examens, etat, actuel, maintenant, avancer, revenir, charger } = useSemaine();

  const retour = { surPress: () => (router.canGoBack() ? router.back() : router.replace('/renouveau')), nom: t('renouveau:commun.retour') };
  const periode = t('renouveau:semaine.periode', { date: formatDayLabel(toLocalISODate(lundi), i18n.language, { weekday: undefined }) });
  // Un événement ouvre l'écran Événement de l'existant ; un examen n'ouvre rien
  const ouvrirEvenement = (evenement) => {
    const route = routeEvenement(evenement.id);
    if (route) router.push(route);
  };

  return (
    <Ecran defiler>
      <EnTete titre={t('renouveau:semaine.titre')} sousTitre={periode} retour={retour} />
      <View style={{ flexDirection: 'row', gap: ESPACES[2] }}>
        <Bouton variante="secondaire" titre={t('renouveau:semaine.avant')} accessibilityLabel={t('renouveau:semaine.precedente')} onPress={() => avancer(-1)} style={{ flex: 1 }} />
        <Bouton variante="secondaire" titre={t('renouveau:semaine.apres')} accessibilityLabel={t('renouveau:semaine.suivante')} onPress={() => avancer(1)} style={{ flex: 1 }} />
      </View>
      {!actuel ? <Bouton variante="discret" titre={t('renouveau:semaine.revenir')} onPress={revenir} /> : null}
      <BandeJours jours={jours} seances={seances} etat={etat} maintenant={maintenant} />
      <Semaine
        jours={jours}
        seances={seances}
        evenements={evenements}
        examens={examens}
        etat={etat}
        maintenant={maintenant}
        surSeance={(seance) => ouvrirSeance(router, seance)}
        surEvenement={ouvrirEvenement}
        surReessayer={() => charger()}
      />
    </Ecran>
  );
}
