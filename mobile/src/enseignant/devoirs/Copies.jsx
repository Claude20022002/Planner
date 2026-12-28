// Rôle : copies d'un devoir (MOB-16, lot 5b) : combien ont rendu et combien en retard, puis une ligne par étudiant visé avec le moment de sa remise et sa note ; « Ouvrir la copie » avec son poids, dans l'aperçu commun depuis le dossier isolé (jamais dans le navigateur) ; « Noter la copie », rendu papier compris ; « Accorder un délai » à qui n'a pas rendu ou est en retard (COU-02) ; reçu.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EtatLecture from '../../ui/EtatLecture';
import Appui from '../../ui/Appui';
import { annoncer } from '../../ui/annoncer';
import { formaterPoids } from '../../apercu/signatures';
import { routeApercuCopie } from './fichiers';
import { direRendu } from '../../devoir/remise';
import { bilanCopies, direBilan, etatCopie, noteEcrite, trierCopies } from './etats';
import NoterCopie from './NoterCopie';
import { DelaiEtudiant } from './PlusDeTemps';
import { jourEtHeure } from '../../quand';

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

/** Un délai sert à qui n'a rien rendu, ou rendu en retard ; jamais après la note. */
const delaiUtile = (copie) => copie.rendu?.note == null && ['nonRendu', 'retard'].includes(etatCopie(copie));

/** `onChange` : relire la fiche après une note publiée ou un délai accordé. */
export default function Copies({ idDevoir, dateLimite, copies, onChange }) {
  const { t, i18n } = useTranslation();
  const [ouverte, setOuverte] = useState(null); // une seule saisie à la fois : `{ id, saisie: 'note' | 'delai' }`
  const [recu, setRecu] = useState('');
  const router = useRouter();

  const ouvrir = (id, saisie) => { setRecu(''); setOuverte({ id, saisie }); };
  const fermer = () => setOuverte(null);
  const fait = (phrase) => {
    fermer();
    setRecu(phrase);
    annoncer(phrase);
    onChange?.();
  };

  if (!copies?.length) return <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.aucunEtudiant')} />;

  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.copies')}</Text>
      <Text className="font-texte text-base text-lettre">{direBilan(bilanCopies(copies), t)}</Text>
      {recu ? <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {trierCopies(copies).map((c) => {
        const etat = etatCopie(c);
        const poids = formaterPoids(c.fichier?.taille);
        const note = c.rendu?.note;
        const limite = c.delai ?? dateLimite;
        const saisie = ouverte?.id === c.id_user ? ouverte.saisie : null;
        return (
          <View key={c.id_user} className="gap-2 rounded-commande border border-filet p-3">
            <Text className="font-demi text-base text-lettre">{nomDe(c)}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">
              {[c.rendu?.rendu_le && etat !== 'nonRendu' ? direRendu(c.rendu, limite, t, i18n.language) : t(`app.devoirsEnseignant.etats.${etat}`), c.fichier ? null : t('app.devoirsEnseignant.sansFichier'), note != null ? t('app.devoirsEnseignant.noteSur20', { note: noteEcrite(note, i18n.language) }) : null].filter(Boolean).join(', ')}
            </Text>
            {c.delai ? <Text className="font-texte text-sm text-lettre">{t('app.devoirsEnseignant.delaiJusquau', { date: jourEtHeure(c.delai, i18n.language) })}</Text> : null}
            {c.rendu?.commentaire ? <Text className="font-texte text-sm text-lettre">{c.rendu.commentaire}</Text> : null}
            {saisie === 'note' ? <NoterCopie idDevoir={idDevoir} copie={c} onPubliee={() => fait(t('app.devoirsEnseignant.notePubliee'))} onAnnuler={fermer} /> : null}
            {saisie === 'delai' ? <DelaiEtudiant idDevoir={idDevoir} copie={c} actuelle={limite} onFait={() => fait(t('app.devoirsEnseignant.delaiDonne', { nom: nomDe(c) }))} onAnnuler={fermer} /> : null}
            {saisie ? null : (
              <View className="gap-2">
                {c.fichier ? <Bouton libelle={poids ? t('app.devoirsEnseignant.telecharger', { poids }) : t('app.devoirsEnseignant.ouvrirCopie')} onPress={() => router.push(routeApercuCopie(idDevoir, c))} /> : null}
                <Bouton principal libelle={t('app.devoirsEnseignant.noterCopieDe', { nom: nomDe(c) })} onPress={() => ouvrir(c.id_user, 'note')} />
                {delaiUtile(c) ? <Bouton libelle={t('app.devoirsEnseignant.delaiPour', { nom: nomDe(c) })} onPress={() => ouvrir(c.id_user, 'delai')} /> : null}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
