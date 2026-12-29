// Rôle : noter une copie sur 20 avec un commentaire (MOB-16, lot 5b ; réponse 4 du chef), ou la valider sans note si le champ est vide (COU-18) : l'effet est écrit avant le bouton ; un étudiant sans fichier se note aussi (rendu papier) ; refus et réponse perdue gardent la saisie ; quitter avec une note non publiée se confirme.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampTexte from '../../formulaire/ChampTexte';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import useSaisieEnCours from '../../ui/useSaisieEnCours';
import { phraseRefus } from '../../refus/phrase';
import { noterCopie } from './api';
import { COMMENTAIRE_MAX, lireNote, noteEcrite } from './etats';

/** Une note déjà publiée se corrige, elle ne se retire pas. */
const lireSaisie = (saisie, dejaNotee) => {
  if (saisie.trim()) return lireNote(saisie);
  return dejaNotee ? { erreur: 'noteARemplacer' } : { note: null };
};

const reponsePerdue = (erreur) => !erreur?.statut || erreur.statut >= 500 || erreur.statut === 408;

/** `copie` : la ligne de l'étudiant ; `onPubliee({ note, commentaire, mode })` : enregistrée, `note` nulle si elle est validée sans note ; `onAnnuler` : refermer, s'il y a quelque chose derrière. */
export default function NoterCopie({ idDevoir, copie, onPubliee, onAnnuler }) {
  const { t, i18n } = useTranslation();
  const [depart] = useState(() => ({ note: noteEcrite(copie?.rendu?.note, i18n.language), commentaire: copie?.rendu?.commentaire ?? '' }));
  const [note, setNote] = useState(depart.note);
  const [commentaire, setCommentaire] = useState(depart.commentaire);
  const [erreur, setErreur] = useState('');
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const dejaNotee = copie?.rendu?.note != null;
  const sansNote = !dejaNotee && !note.trim();
  useSaisieEnCours((note !== depart.note || commentaire !== depart.commentaire) && !envoi, t(sansNote ? 'app.devoirsEnseignant.quitterValidation' : 'app.devoirsEnseignant.quitterNote'));

  const direRefus = (e) => {
    if (e?.code === 'NOTE_DEJA_PUBLIEE') return t('app.devoirsEnseignant.noteDejaPubliee');
    const nonConfirmee = sansNote ? 'app.devoirsEnseignant.validationNonConfirmee' : 'app.devoirsEnseignant.noteNonConfirmee';
    return reponsePerdue(e) ? t(nonConfirmee) : phraseRefus(t, e, nonConfirmee);
  };

  const publier = async () => {
    if (envoi) return undefined;
    setRefus('');
    const lue = lireSaisie(note, dejaNotee);
    if (lue.erreur) {
      const phrase = t(`app.devoirsEnseignant.${lue.erreur}`);
      setErreur(phrase);
      return annoncer(phrase);
    }
    setEnvoi(true);
    try {
      const propre = commentaire.trim();
      const resultat = await noterCopie(idDevoir, copie.id_user, { note: lue.note, commentaire: propre });
      // `envoi` reste vrai : l'écran referme le formulaire
      return onPubliee?.({ note: lue.note, commentaire: propre, mode: resultat?.mode_rendu });
    } catch (e) {
      setEnvoi(false);
      return setRefus(direRefus(e));
    }
  };

  return (
    <View className="gap-3">
      <ChampTexte
        libelle={t(dejaNotee ? 'app.devoirsEnseignant.note' : 'app.devoirsEnseignant.noteFacultative')}
        aide={t('app.devoirsEnseignant.noteAide')}
        value={note}
        keyboardType="decimal-pad"
        maxLength={5}
        erreur={erreur}
        onChangeText={(v) => { setNote(v); if (erreur) setErreur(''); }}
      />
      <ChampTexte libelle={t('app.devoirsEnseignant.commentaire')} value={commentaire} multiline maxLength={COMMENTAIRE_MAX} compteur onChangeText={setCommentaire} />
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t(sansNote ? 'app.devoirsEnseignant.effetSansNote' : 'app.devoirsEnseignant.effetNote')}</Text>
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <BoutonEnvoi titre={t(sansNote ? 'app.devoirsEnseignant.validerSansNote' : 'app.devoirsEnseignant.publierNote')} onPress={publier} envoi={envoi} />
      {onAnnuler && !envoi ? (
        <Appui onPress={onAnnuler} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
          <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.annuler')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
