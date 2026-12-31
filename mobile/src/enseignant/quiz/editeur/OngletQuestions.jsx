// Rôle : l'onglet Questions d'un quiz (MOB-25, lot B) : la carte du titre, une carte par question, et en bas « Question » et « Donner aux étudiants ».
import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useClavier from '../../../formulaire/useClavier';
import confirmer from '../../../ui/confirmer';
import ErreurAction from '../../../ui/ErreurAction';
import EtatLecture from '../../../ui/EtatLecture';
import CarteQuestion from '../CarteQuestion';
import { phraseNonPret } from '../passation';
import CarteOuverte from './CarteOuverte';
import CarteTitre from './CarteTitre';
import FeuilleTypes from './FeuilleTypes';
import PiedQuestions from './PiedQuestions';

/** `editeur` : useEditeurQuiz ; `onDonner` : mène à « Donner aux étudiants » ; `ajouter` : ouvre la liste des types en arrivant (quiz neuf). */
export default function OngletQuestions({ editeur, onDonner, ajouter = false }) {
  const { t } = useTranslation();
  const { quiz, questions, carte, refus, occupe } = editeur;
  const [types, setTypes] = useState(ajouter && !questions.length);
  const defilement = useRef(null);
  const { ouvert, suivre } = useClavier(defilement);
  // La nouvelle carte se pose en bas de la liste : on y va dès qu'elle a pris sa place, d'un coup : le clavier qui s'ouvre ramène ensuite sur son énoncé
  const versLeBas = useRef(false);

  const choisir = async (type) => {
    versLeBas.current = true;
    if (!(await editeur.nouvelle(type))) versLeBas.current = false;
  };

  // La liste des types ne s'ouvre pas sous le clavier, ni sur une carte incomplète : la barre dit alors pourquoi
  const proposerTypes = async () => {
    Keyboard.dismiss();
    if (await editeur.quitter()) setTypes(true);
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
      actions={actions}
      media={editeur.medias[carte.b.id_media]}
      onConnaitre={editeur.connaitre}
      onImagePart={editeur.attendreImage}
      onEcrire={editeur.ecrire}
      onTerminer={editeur.quitter}
      onRetirer={editeur.abandonner}
    />
  );

  const nonPret = carte ? '' : phraseNonPret(quiz, t);
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={defilement}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        {...suivre}
        onContentSizeChange={() => {
          if (!versLeBas.current) return;
          versLeBas.current = false;
          defilement.current?.scrollToEnd({ animated: false });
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
              media={editeur.medias[q.id_media]}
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
      <PiedQuestions clavier={ouvert} erreur={carte ? editeur.erreur : ''} nonPret={nonPret} vide={!questions.length} onAjouter={proposerTypes} onDonner={onDonner} />
      <FeuilleTypes visible={types} fermer={() => setTypes(false)} onChoisir={choisir} />
    </KeyboardAvoidingView>
  );
}
