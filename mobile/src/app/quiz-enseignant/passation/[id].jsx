// Rôle : une passation de l'enseignant (MOB-16 lot 6) : son code en grand tant qu'elle est ouverte, la synthèse des résultats, la fermeture.
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../../board/Ecran';
import { fermerPassation, lireResultats } from '../../../enseignant/quiz/api';
import { estOuverte, syntheseDe } from '../../../enseignant/quiz/passation';
import Synthese from '../../../enseignant/quiz/Synthese';
import { jourEtHeure } from '../../../quand';
import { phraseRefus } from '../../../refus/phrase';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import confirmer from '../../../ui/confirmer';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import { couleursRoue } from '../../../ui/rafraichir';

export default function UnePassation() {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [synthese, setSynthese] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [rafraichit, setRafraichit] = useState(false);
  const [refus, setRefus] = useState('');

  const charger = useCallback(() => {
    setLecture(null);
    return lireResultats(id)
      .then((r) => setSynthese(syntheseDe(r)))
      .catch((e) => setLecture(classerLecture(e)));
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const rafraichir = async () => {
    setRafraichit(true);
    await charger();
    setRafraichit(false);
  };

  const fermer = () =>
    confirmer({
      titre: t('app.quizProf.fermerTitre'),
      message: t('app.quizProf.fermerTexte'),
      annuler: t('app.quizProf.annuler'),
      action: t('app.quizProf.fermer'),
      surAction: async () => {
        setRefus('');
        try {
          await fermerPassation(id);
          charger();
        } catch (e) {
          setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
        }
      },
    });

  const session = synthese?.session;
  const ouverte = session ? estOuverte(session) : false;
  return (
    <Ecran titre={session?.titre || t('app.quizProf.resultats')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.resultatsEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {synthese ? (
        <ScrollView refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={rafraichir} {...couleursRoue(couleurs)} />}>
          <View className="mx-4 my-3 items-center gap-2 rounded-carte bg-cellule p-4">
            <Text className="font-demi text-sm text-lettre-attenuee">{ouverte ? t('app.quizProf.etatOuverte') : t('app.quizProf.etatFermee')}</Text>
            {ouverte ? (
              <>
                <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.code')}</Text>
                <Text className="font-gras text-5xl tracking-widest text-lettre" selectable accessibilityLabel={`${t('app.quizProf.code')} : ${session.code.split('').join(' ')}`}>
                  {session.code}
                </Text>
                <Text className="text-center font-texte text-sm text-lettre">{t('app.quizProf.codeAide')}</Text>
                {session.fermeture ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.fermeLe', { date: jourEtHeure(session.fermeture, i18n.language ?? 'fr') })}</Text> : null}
              </>
            ) : null}
          </View>
          <Synthese synthese={synthese} />
          {refus ? <Text className="px-4 pb-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
          {ouverte ? (
            <Appui onPress={fermer} accessibilityRole="button" className="mx-4 mb-6 min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{t('app.quizProf.fermer')}</Text>
            </Appui>
          ) : null}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
