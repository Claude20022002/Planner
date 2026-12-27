// Rôle : l'onglet Questions d'un quiz (MOB-25, lot B) : la carte du titre, une carte par question, et en bas « Question » et « Donner aux étudiants ».
import { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Plus from 'lucide-react-native/icons/plus';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import confirmer from '../../../ui/confirmer';
import ErreurAction from '../../../ui/ErreurAction';
import EtatLecture from '../../../ui/EtatLecture';
import Icone from '../../../ui/Icone';
import CarteQuestion from '../CarteQuestion';
import { phraseNonPret } from '../passation';
import CarteOuverte from './CarteOuverte';
import CarteTitre from './CarteTitre';
import FeuilleTypes from './FeuilleTypes';

/** `editeur` : useEditeurQuiz ; `onDonner` : mène à « Donner aux étudiants » ; `ajouter` : ouvre la liste des types en arrivant (quiz neuf). */
export default function OngletQuestions({ editeur, onDonner, ajouter = false }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const { quiz, questions, carte, refus, occupe } = editeur;
  const [types, setTypes] = useState(ajouter && !questions.length);
  const defilement = useRef(null);
  // La nouvelle carte se pose en bas de la liste : on y va dès qu'elle a pris sa place
  const versLeBas = useRef(false);

  const choisir = async (type) => {
    versLeBas.current = true;
    if (!(await editeur.nouvelle(type))) versLeBas.current = false;
  };

  const supprimer = (q) => confirmer({
    titre: t('app.quizProf.supprimerTitre'),
    message: t('app.quizProf.supprimerTexte'),
    annuler: t('app.quizProf.annuler'),
    action: t('app.quizProf.supprimer'),
    surAction: () => editeur.supprimer(q),
  });

  const actionsDe = (q, i) => ({
    premiere: i === 0,
    derniere: i === questions.length - 1,
    onMonter: () => editeur.deplacer(q, -1),
    onDescendre: () => editeur.deplacer(q, 1),
    onDupliquer: () => editeur.dupliquer(q),
    onSupprimer: () => supprimer(q),
  });

  const ouverte = (rang, actions) => (
    <CarteOuverte
      key={carte.cle}
      carte={carte}
      rang={rang}
      envoi={editeur.envoi}
      erreur={editeur.erreur}
      actions={actions}
      onEcrire={editeur.ecrire}
      onTerminer={editeur.quitter}
      onRetirer={editeur.abandonner}
    />
  );

  const nonPret = carte ? '' : phraseNonPret(quiz, t);
  return (
    <>
      <ScrollView
        ref={defilement}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        onContentSizeChange={() => {
          if (!versLeBas.current) return;
          versLeBas.current = false;
          defilement.current?.scrollToEnd({ animated: true });
        }}
      >
        <View className="pb-6 pt-2">
          <CarteTitre key={quiz.id_questionnaire} quiz={quiz} onModifier={editeur.modifier} />
          {refus ? <View className="px-4 pb-3"><ErreurAction>{refus}</ErreurAction></View> : null}
          {!questions.length && !carte ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucuneQuestion')} /> : null}
          {questions.map((q, i) => (carte?.cle === q.id_question ? ouverte(i + 1, actionsDe(q, i)) : (
            <CarteQuestion
              key={q.id_question}
              question={q}
              rang={i + 1}
              occupe={occupe === q.id_question}
              iaPossible={editeur.iaPossible}
              onModifier={() => editeur.ouvrir(q)}
              onRelue={() => editeur.relue(q)}
              onRegenerer={() => editeur.regenerer(q)}
              actions={actionsDe(q, i)}
            />
          )))}
          {carte?.cle === 'nouvelle' ? ouverte(questions.length + 1, null) : null}
        </View>
      </ScrollView>
      <View className="gap-2 border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
        {nonPret && questions.length ? <Text className="font-texte text-sm leading-5 text-lettre" accessibilityLiveRegion="polite">{nonPret}</Text> : null}
        <View className="flex-row flex-wrap gap-3">
          <Appui onPress={() => setTypes(true)} accessibilityRole="button" accessibilityLabel={t('app.quizProf.ajouter')} exterieur="grow" className="min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet px-4">
            <Icone de={Plus} taille={20} couleur={couleurs.accent} />
            <Text className="font-demi text-base text-accent">{t('app.quizProf.question')}</Text>
          </Appui>
          {nonPret ? null : <BoutonEnvoi titre={t('app.quizProf.donner')} onPress={onDonner} classe="grow" />}
        </View>
      </View>
      <FeuilleTypes visible={types} fermer={() => setTypes(false)} onChoisir={choisir} />
    </>
  );
}
