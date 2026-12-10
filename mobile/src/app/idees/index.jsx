// Rôle : idées de projet, sorties de la Bibliothèque. La liste, et « Proposer une idée ».
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerIdeesProjet, retirerIdee } from '../../api/donnees';
import CarteIdee from '../../bibliotheque/CarteIdee';
import { cleEchecIdee, reseauCoupe } from '../../bibliotheque/idee';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { SqueletteListe } from '../../ui/Squelette';

export default function Idees() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const [idees, setIdees] = useState({ liste: [], page: 1, suite: false });
  const [chargement, setChargement] = useState(true);
  const [retrait, setRetrait] = useState({ id: null, message: '' });

  const charger = useCallback(() => {
    setChargement(true);
    chargerIdeesProjet().then(
      (premieres) => {
        setIdees({ liste: premieres.idees, page: 1, suite: premieres.suite });
        setChargement(false);
      },
      () => setChargement(false)
    );
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const suivantes = async () => {
    try {
      const suite = await chargerIdeesProjet('', idees.page + 1);
      setIdees((actuel) => ({ liste: [...actuel.liste, ...suite.idees], page: actuel.page + 1, suite: suite.suite }));
    } catch {
      setIdees((actuel) => actuel);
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
        {chargement ? <View className="px-4"><SqueletteListe nombre={3} libelle={t('app.commun.chargement')} /></View> : null}
        {!chargement && idees.liste.length === 0 ? <Message discret>{t('app.idees.vide')}</Message> : null}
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
