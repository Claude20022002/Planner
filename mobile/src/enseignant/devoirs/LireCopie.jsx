// Rôle : la copie d'un étudiant dans la page où on la note : poids écrit avant le téléchargement, PDF et images lus sur place, Word et PowerPoint dans une autre application.
import { Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formaterPoids, modeDuType } from '../../apercu/signatures';
import Lecteur from '../../documents/Lecteur';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import useCopieEtudiant from './useCopieEtudiant';

// Une page A4 à la largeur du téléphone y tient presque entière, et le bas reste libre pour faire défiler l'écran
const PART_ECRAN = 0.6;

const Bouton = ({ libelle, onPress }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
    <Text className="text-center font-demi text-base text-lettre">{libelle}</Text>
  </Appui>
);

/** `rendu` : `{ nom, type_mime, taille }`. À monter avec une clé par étudiant. */
export default function LireCopie({ idDevoir, idUser, rendu }) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const { fichier, lecture, progression, erreur, telecharger, annuler, ouvrirAilleurs, illisible } = useCopieEtudiant(idDevoir, idUser, rendu);
  const poids = formaterPoids(rendu.taille);
  const pourcent = Math.round((progression ?? 0) * 100);
  const ici = lecture && lecture.mode !== 'externe';

  return (
    <View className="gap-3">
      <Text className="font-texte text-sm text-lettre-attenuee">{[rendu.nom, poids].filter(Boolean).join(', ')}</Text>
      {ici ? (
        <View className="overflow-hidden rounded-petit border border-filet" style={{ height: Math.round(height * PART_ECRAN) }}>
          <Lecteur fichier={fichier} mime={lecture.mime} lecture={lecture.mode} surErreur={illisible} />
        </View>
      ) : null}
      {erreur ? <ErreurAction>{t(erreur === 'coupure' ? 'app.document.coupure' : 'app.document.erreur')}</ErreurAction> : null}
      {progression !== null ? (
        <View className="gap-2">
          <View className="h-2 overflow-hidden rounded-pilule bg-filet" accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pourcent }}>
            <View className="h-2 bg-accent" style={{ width: `${pourcent}%` }} />
          </View>
          <Text className="font-texte text-sm text-lettre-attenuee">{t('app.document.telechargement', { pourcent })}</Text>
          <Bouton libelle={t('app.commun.annuler')} onPress={annuler} />
        </View>
      ) : null}
      {!fichier && progression === null ? (
        <Bouton libelle={poids ? t(modeDuType(rendu.type_mime) === 'externe' ? 'app.document.telechargerOuvrir' : 'app.document.telecharger', { taille: poids }) : t('app.document.confirmer')} onPress={telecharger} />
      ) : null}
      {fichier && progression === null ? <Bouton libelle={t('app.document.ouvrirAvec')} onPress={ouvrirAilleurs} /> : null}
    </View>
  );
}
