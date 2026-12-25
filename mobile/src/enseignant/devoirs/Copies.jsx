// Rôle : copies d'un devoir (MOB-16, lot 5b) : une ligne par étudiant visé avec son état et sa note ; « Ouvrir la copie » avec son poids (lien signé, lecteur du téléphone) ; « Noter la copie », rendu papier compris ; reçu de la note.
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import EtatLecture from '../../ui/EtatLecture';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import { formaterPoids } from '../../apercu/signatures';
import { adresseOuverte } from '../../espaces/ouvrir';
import { lienCopie } from './api';
import { copiesRecues, etatCopie, noteEcrite, trierCopies } from './etats';
import NoterCopie from './NoterCopie';

const nomDe = (c) => [c.prenom, c.nom].filter(Boolean).join(' ');

function Bouton({ libelle, onPress, principal = false }) {
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      className={`min-h-12 items-center justify-center rounded-petit px-4 ${principal ? 'bg-accent' : 'border border-filet'}`}
    >
      <Text className={`font-demi text-base ${principal ? 'text-sur-accent' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );
}

/** `onNotee` : relire la fiche après une note publiée. */
export default function Copies({ idDevoir, copies, onNotee }) {
  const { t, i18n } = useTranslation();
  const [ouverte, setOuverte] = useState(null);
  const [recu, setRecu] = useState('');
  const [echec, setEchec] = useState(null);

  const ouvrir = async (copie) => {
    setEchec(null);
    try {
      const lien = await lienCopie(idDevoir, copie.id_user);
      if (!adresseOuverte(lien?.url)) throw new Error('lien');
      await Linking.openURL(lien.url);
    } catch {
      setEchec(copie.id_user);
      annoncer(t('app.devoirsEnseignant.copieEchec'));
    }
  };

  const notee = () => {
    const phrase = t('app.devoirsEnseignant.notePubliee');
    setOuverte(null);
    setRecu(phrase);
    annoncer(phrase);
    onNotee?.();
  };

  if (!copies?.length) return <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.aucunEtudiant')} />;

  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.copies')}</Text>
      {!copiesRecues(copies) ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.devoirsEnseignant.aucuneCopie')}</Text> : null}
      {recu ? <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {trierCopies(copies).map((c) => {
        const etat = etatCopie(c);
        const poids = formaterPoids(c.fichier?.taille);
        const note = c.rendu?.note;
        return (
          <View key={c.id_user} className="gap-2 rounded-commande border border-filet p-3">
            <Text className="font-demi text-base text-lettre">{nomDe(c)}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">
              {[t(`app.devoirsEnseignant.etats.${etat}`), c.fichier ? null : t('app.devoirsEnseignant.sansFichier'), note != null ? t('app.devoirsEnseignant.noteSur20', { note: noteEcrite(note, i18n.language) }) : null].filter(Boolean).join(' · ')}
            </Text>
            {c.rendu?.commentaire ? <Text className="font-texte text-sm text-lettre">{c.rendu.commentaire}</Text> : null}
            {echec === c.id_user ? <ErreurAction compact>{t('app.devoirsEnseignant.copieEchec')}</ErreurAction> : null}
            {ouverte === c.id_user ? (
              <NoterCopie idDevoir={idDevoir} copie={c} onPubliee={notee} onAnnuler={() => setOuverte(null)} />
            ) : (
              <View className="gap-2">
                {c.fichier ? <Bouton libelle={poids ? t('app.devoirsEnseignant.telecharger', { poids }) : t('app.devoirsEnseignant.ouvrirCopie')} onPress={() => ouvrir(c)} /> : null}
                <Bouton principal libelle={t('app.devoirsEnseignant.noterCopieDe', { nom: nomDe(c) })} onPress={() => { setRecu(''); setOuverte(c.id_user); }} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
