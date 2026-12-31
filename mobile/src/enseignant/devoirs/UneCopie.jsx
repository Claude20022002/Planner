// Rôle : une copie à noter : la remise, la copie, puis la note, facultative (COU-18), et le commentaire ; la copie traitée, « Copie suivante » prend la place du formulaire. Sans fichier : noter un rendu papier ou accorder un délai.
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { jourEtHeure } from '../../quand';
import Appui from '../../ui/Appui';
import EnvoiReussi from '../../ui/EnvoiReussi';
import { delaiUtile, direCopie, nomDe, noteEcrite } from './etats';
import LireCopie from './LireCopie';
import NoterCopie from './NoterCopie';
import { DelaiEtudiant } from './PlusDeTemps';

function Bouton({ libelle, onPress, principal = false }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className={`min-h-12 items-center justify-center rounded-petit px-4 py-3 ${principal ? 'bg-accent' : 'border border-bord'}`}>
      <Text className={`text-center font-demi text-base ${principal ? 'text-sur-accent' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );
}

/** `onNotee(resultat)` et `onDelai()` : enregistré ; `suite` : `{ libelle, aller }` du bouton principal une fois la copie traitée. À monter avec une clé par étudiant. */
export default function UneCopie({ devoir, copie, suite, onNotee, onDelai }) {
  const { t, i18n } = useTranslation();
  const [saisie, setSaisie] = useState(Boolean(copie.fichier)); // une copie reçue s'ouvre prête à noter
  const [publiee, setPubliee] = useState(false);
  const [delai, setDelai] = useState(false);
  const [recu, setRecu] = useState('');
  const limite = copie.delai ?? devoir.date_limite;

  const notee = (resultat) => {
    setSaisie(false);
    setPubliee(true);
    setDelai(false);
    setRecu(t(resultat.note === null ? 'app.devoirsEnseignant.copieValidee' : 'app.devoirsEnseignant.notePubliee'));
    onNotee(resultat);
  };
  const delaiAccorde = () => {
    setDelai(false);
    setRecu(t('app.devoirsEnseignant.delaiDonne', { nom: nomDe(copie) }));
    onDelai();
  };
  const sansNote = copie.rendu?.note == null;
  const ouvrirNote = () => { setRecu(''); setSaisie(true); };

  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <View className="gap-1">
        <Text className="font-texte text-base text-lettre">{direCopie(copie, limite, t, i18n.language)}</Text>
        {copie.delai ? <Text className="font-texte text-sm text-lettre">{t('app.devoirsEnseignant.delaiJusquau', { date: jourEtHeure(copie.delai, i18n.language) })}</Text> : null}
      </View>
      {copie.fichier ? <LireCopie idDevoir={devoir.id} idUser={copie.id_user} rendu={copie.fichier} /> : null}
      <EnvoiReussi>{recu}</EnvoiReussi>
      {saisie ? <NoterCopie idDevoir={devoir.id} copie={copie} onPubliee={notee} onAnnuler={publiee || !copie.fichier ? () => setSaisie(false) : undefined} /> : null}
      {publiee && !saisie ? (
        <View className="gap-3">
          <Text className="font-demi text-lg text-lettre">{sansNote ? t('app.devoirsEnseignant.valideeSansNote') : t('app.devoirsEnseignant.noteSur20', { note: noteEcrite(copie.rendu.note, i18n.language) })}</Text>
          {copie.rendu?.commentaire ? <Text className="font-texte text-base leading-6 text-lettre">{copie.rendu.commentaire}</Text> : null}
          <Bouton principal libelle={suite.libelle} onPress={suite.aller} />
          <Bouton libelle={t(sansNote ? 'app.devoirsEnseignant.ajouterNote' : 'app.devoirsEnseignant.corrigerNote')} onPress={ouvrirNote} />
        </View>
      ) : null}
      {!saisie && !publiee ? <Bouton principal libelle={t('app.devoirsEnseignant.noterCopie')} onPress={ouvrirNote} /> : null}
      {delai ? <DelaiEtudiant idDevoir={devoir.id} copie={copie} actuelle={limite} onFait={delaiAccorde} onAnnuler={() => setDelai(false)} /> : null}
      {!delai && delaiUtile(copie) ? <Bouton libelle={t('app.devoirsEnseignant.delaiPour', { nom: nomDe(copie) })} onPress={() => { setRecu(''); setDelai(true); }} /> : null}
    </ScrollView>
  );
}
