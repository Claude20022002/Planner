// Rôle : « Nouveau quiz » (MOB-25, lot A) : écrire les questions (un titre, puis l'éditeur) ou les demander à l'IA. `groupe` : la classe d'où l'on vient, qui suit jusqu'à « Donner ».
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { phraseRefus } from '../../refus/phrase';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { creerQuiz } from './api';
import { classeSuivie } from './donner';

export default function NouveauQuiz({ groupe }) {
  const { t } = useTranslation();
  const router = useRouter();
  // null : fermé ; 'choix' : écrire ou IA ; 'titre' : le nom du quiz à écrire
  const [etape, setEtape] = useState(null);
  const [titre, setTitre] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [refus, setRefus] = useState('');

  const creer = async () => {
    setRefus('');
    setEnvoi(true);
    try {
      const cree = await creerQuiz(titre);
      setEtape(null);
      setTitre('');
      router.push({ pathname: '/quiz-enseignant/[id]', params: { id: String(cree.id_questionnaire), ajouter: '1', ...classeSuivie(groupe) } });
    } catch (e) {
      setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
    } finally {
      setEnvoi(false);
    }
  };

  const facons = [
    ['ecrire', () => setEtape('titre')],
    ['avecIa', () => { setEtape(null); router.push(groupe ? { pathname: '/quiz-enseignant/generer', params: classeSuivie(groupe) } : '/quiz-enseignant/generer'); }],
  ];
  return (
    <View className="gap-3 px-4 pt-3">
      <Appui onPress={() => setEtape(etape ? null : 'choix')} accessibilityRole="button" accessibilityLabel={t('app.quizProf.nouveau')} accessibilityState={{ expanded: Boolean(etape) }} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
        <Text className="font-demi text-base text-sur-accent">{t('app.quizProf.nouveau')}</Text>
      </Appui>
      {etape === 'choix' ? facons.map(([cle, action]) => (
        <Appui key={cle} onPress={action} accessibilityRole="button" accessibilityLabel={t(`app.quizProf.${cle}`)} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{t(`app.quizProf.${cle}`)}</Text>
        </Appui>
      )) : null}
      {etape === 'titre' ? (
        <View className="gap-3 rounded-carte bg-cellule p-4">
          <ChampTexte libelle={t('app.quizProf.titreQuiz')} aide={t('app.quizProf.titreAide')} value={titre} onChangeText={setTitre} maxLength={200} />
          <ErreurAction>{refus}</ErreurAction>
          <BoutonEnvoi titre={t('app.quizProf.creer')} onPress={creer} envoi={envoi} raison={titre.trim().length < 2 ? t('app.quizProf.titreManquant') : ''} />
        </View>
      ) : null}
    </View>
  );
}
