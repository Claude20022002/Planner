// Rôle : les deux étapes avant l'envoi d'une copie : choisir la photo ou le fichier, puis relire sa photo. Dans la page, pas dans une feuille : l'iPhone n'ouvre pas l'appareil photo pendant qu'une feuille se ferme.
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formaterPoids } from '../apercu/signatures';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import Appui from '../ui/Appui';

const Bouton = ({ libelle, onPress, occupe, discret = false }) => (
  <Appui onPress={onPress} disabled={occupe} accessibilityRole="button" accessibilityLabel={libelle} accessibilityState={{ disabled: occupe }} className={`min-h-12 items-center justify-center rounded-petit px-4 py-3 ${discret ? '' : 'border border-bord'}`}>
    <Text className="text-center font-demi text-base text-lettre">{libelle}</Text>
  </Appui>
);

const Preparation = ({ occupe }) => {
  const { t } = useTranslation();
  return occupe ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.remise.preparation')}</Text> : null;
};

export default function ChoisirCopie({ occupe, onChoisir, onAnnuler }) {
  const { t } = useTranslation();
  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.remise.comment')}</Text>
      <Bouton libelle={t('app.remise.prendrePhoto')} onPress={() => onChoisir('appareil')} occupe={occupe} />
      <Bouton libelle={t('app.remise.choisirPhoto')} onPress={() => onChoisir('galerie')} occupe={occupe} />
      <Bouton libelle={t('app.remise.choisirFichier')} onPress={() => onChoisir('fichier')} occupe={occupe} />
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.remise.uneSeulePhoto')}</Text>
      <Preparation occupe={occupe} />
      <Bouton libelle={t('app.commun.annuler')} onPress={onAnnuler} occupe={occupe} discret />
    </View>
  );
}

/** `photo.source` : d'où elle vient, donc ce que le second bouton rouvre. `raison` : pourquoi elle ne peut pas encore partir. */
export function RelirePhoto({ photo, occupe, raison, onEnvoyer, onReprendre, onAnnuler }) {
  const { t } = useTranslation();
  return (
    <View className="gap-3">
      <Image source={{ uri: photo.uri }} resizeMode="contain" className="w-full rounded-petit bg-cellule" style={{ aspectRatio: 3 / 4 }} accessible accessibilityRole="image" accessibilityLabel={t('app.remise.photoLue')} accessibilityIgnoresInvertColors />
      <Text className="font-texte text-sm leading-5 text-lettre">{t('app.remise.relirePhoto', { poids: formaterPoids(photo.taille) })}</Text>
      <Preparation occupe={occupe} />
      <BoutonEnvoi titre={t('app.remise.envoyer')} onPress={onEnvoyer} raison={raison} />
      <Bouton libelle={t(photo.source === 'appareil' ? 'app.remise.reprendrePhoto' : 'app.remise.autrePhoto')} onPress={onReprendre} occupe={occupe} />
      <Bouton libelle={t('app.commun.annuler')} onPress={onAnnuler} occupe={occupe} discret />
    </View>
  );
}
