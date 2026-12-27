// Rôle : noter une copie sur 20 avec un commentaire (MOB-16, lot 5b ; réponse 4 du chef) : l'effet de « Publier la note » est écrit avant le bouton ; un étudiant sans fichier se note aussi (rendu papier) ; refus et réponse perdue gardent la saisie.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampTexte from '../../formulaire/ChampTexte';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import { phraseRefus } from '../../refus/phrase';
import { noterCopie } from './api';
import { COMMENTAIRE_MAX, lireNote, noteEcrite } from './etats';

const reponsePerdue = (erreur) => !erreur?.statut || erreur.statut >= 500 || erreur.statut === 408;

/** `copie` : la ligne de l'étudiant ; `onPubliee(resultat)` : la note est enregistrée ; `onAnnuler` : refermer. */
export default function NoterCopie({ idDevoir, copie, onPubliee, onAnnuler }) {
  const { t, i18n } = useTranslation();
  const [note, setNote] = useState(() => noteEcrite(copie?.rendu?.note, i18n.language));
  const [commentaire, setCommentaire] = useState(copie?.rendu?.commentaire ?? '');
  const [erreur, setErreur] = useState('');
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const publier = async () => {
    if (envoi) return undefined;
    setRefus('');
    const lue = lireNote(note);
    if (lue.erreur) {
      const phrase = t(`app.devoirsEnseignant.${lue.erreur}`);
      setErreur(phrase);
      return annoncer(phrase);
    }
    setEnvoi(true);
    try {
      const resultat = await noterCopie(idDevoir, copie.id_user, { note: lue.note, commentaire: commentaire.trim() });
      setEnvoi(false);
      return onPubliee?.(resultat);
    } catch (e) {
      setEnvoi(false);
      return setRefus(reponsePerdue(e) ? t('app.devoirsEnseignant.noteNonConfirmee') : phraseRefus(t, e, 'app.devoirsEnseignant.noteNonConfirmee'));
    }
  };

  return (
    <View className="gap-3">
      <ChampTexte
        libelle={t('app.devoirsEnseignant.note')}
        aide={t('app.devoirsEnseignant.noteAide')}
        value={note}
        keyboardType="decimal-pad"
        maxLength={5}
        erreur={erreur}
        onChangeText={(v) => { setNote(v); if (erreur) setErreur(''); }}
      />
      <ChampTexte libelle={t('app.devoirsEnseignant.commentaire')} value={commentaire} multiline maxLength={COMMENTAIRE_MAX} compteur onChangeText={setCommentaire} />
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.effetNote')}</Text>
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <BoutonEnvoi titre={t('app.devoirsEnseignant.publierNote')} onPress={publier} envoi={envoi} />
      <Appui onPress={onAnnuler} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
        <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.annuler')}</Text>
      </Appui>
    </View>
  );
}
