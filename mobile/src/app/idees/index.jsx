// Rôle : idées de projet, sorties de la Bibliothèque. La liste, et « Proposer une idée ».
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerIdeesProjet, retirerIdee } from '../../api/donnees';
import CarteIdee from '../../bibliotheque/CarteIdee';
import { cleEchecIdee, reseauCoupe } from '../../bibliotheque/idee';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export default function Idees() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const [idees, setIdees] = useState({ liste: [], page: 1, suite: false });
  const [chargement, setChargement] = useState(true);
  const [lecture, setLecture] = useState(null);
  const [suiteEchec, setSuiteEchec] = useState(false);
  const [retrait, setRetrait] = useState({ id: null, message: '' });

  const charger = useCallback(() => {
    setChargement(true);
    setLecture(null);
    chargerIdeesProjet().then(
      (premieres) => {
        setIdees({ liste: premieres.idees, page: 1, suite: premieres.suite });
        setChargement(false);
        setLecture(null);
      },
      (erreur) => {
        setChargement(false);
        const classe = classerLecture(erreur);
        setLecture(classe === 'horsLigne' ? 'horsLigne' : 'echec');
      }
    );
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const suivantes = async () => {
    setSuiteEchec(false);
    try {
      const suite = await chargerIdeesProjet('', idees.page + 1);
      setIdees((actuel) => ({ liste: [...actuel.liste, ...suite.idees], page: actuel.page + 1, suite: suite.suite }));
    } catch {
      setSuiteEchec(true);
    }
  };

  const retirer = async (idee) => {
    setRetrait({ id: idee.id, message: '' });
    try {
      const etat = await Network.getNetworkStateAsync();
      if (reseauCoupe(etat)) {
        setRetrait({ id: null, message: t('app.idee.retraitHorsLigne') });
        return;
      }
      await retirerIdee(idee.id);
      setIdees((actuel) => ({ ...actuel, liste: actuel.liste.filter((item) => item.id !== idee.id) }));
      setRetrait({ id: null, message: '' });
    } catch (erreur) {
      setRetrait({ id: null, message: t(`app.idee.${cleEchecIdee(erreur, 'retrait')}`) });
    }
  };

  return (
    <Ecran titre={t('app.rubriques.idees.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} keyboardShouldPersistTaps="handled">
        <View className="flex-row items-end">
          <Text className="flex-1 px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.bibliotheque.projets')}</Text>
          <Appui onPress={() => router.push('/idee')} accessibilityRole="button" className="min-h-12 justify-end px-4 pb-2">
            <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.proposerIdee')}</Text>
          </Appui>
        </View>
        {chargement ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {!chargement && lecture ? (
          <EtatLecture etat={lecture} phrase={t(lecture === 'horsLigne' ? 'app.idees.horsLigne' : 'app.idees.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />
        ) : null}
        {!chargement && !lecture && idees.liste.length === 0 ? <EtatLecture etat="vide" phrase={t('app.idees.vide')} discret /> : null}
        {suiteEchec ? <EtatLecture etat="echec" phrase={t('app.idees.suite')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={suivantes} /> : null}
        {retrait.message ? <Text accessibilityLiveRegion="polite" className="px-4 font-demi text-base leading-6 text-reporte">{retrait.message}</Text> : null}
        {idees.liste.map((idee) => <CarteIdee key={idee.id} idee={idee} onRetirer={retirer} retrait={retrait.id === idee.id} />)}
        {idees.suite ? (
          <Appui onPress={suivantes} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.plusIdees')}</Text>
          </Appui>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
