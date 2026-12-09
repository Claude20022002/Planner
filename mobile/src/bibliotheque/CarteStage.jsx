// Rôle : retour de stage d'un ancien, en carte : photo, entreprise, note et texte déplié au toucher.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { sourcePhotoStage } from '../api/donnees';
import Appui from '../ui/Appui';
import Etoiles from '../ui/Etoiles';

export default function CarteStage({ avis }) {
  const { t } = useTranslation();
  const [deplie, setDeplie] = useState(false);
  const [photo, setPhoto] = useState(null);
  const meta = [avis.year_done ? t('app.bibliotheque.stageAnnee', { annee: avis.year_done }) : null, avis.filiere, avis.city, t(avis.is_paid ? 'app.bibliotheque.remunere' : 'app.bibliotheque.nonRemunere')].filter(Boolean);

  // Le lien de la photo est signé à la demande : il ne se lit qu'à l'affichage de la carte
  useEffect(() => {
    if (!avis.has_photo) return undefined;
    let actif = true;
    sourcePhotoStage(avis.id).then(
      (source) => {
        if (actif) setPhoto(source);
      },
      () => {}
    );
    return () => {
      actif = false;
    };
  }, [avis.id, avis.has_photo]);

  return (
    <Appui onPress={() => setDeplie((d) => !d)} accessibilityRole="button" accessibilityState={{ expanded: deplie }} className="mx-4 mb-3 overflow-hidden rounded-petit bg-cellule">
      {photo ? (
        <Image
          source={photo}
          className="w-full bg-filet"
          style={{ aspectRatio: 16 / 10 }}
          resizeMode="cover"
          onError={() => setPhoto(null)}
          accessibilityLabel={t('app.bibliotheque.photoStage', { entreprise: avis.company })}
        />
      ) : null}
      <View className="gap-1.5 p-4">
        <Text className="font-demi text-base text-lettre">{avis.company}</Text>
        {avis.position ? <Text className="font-texte text-sm text-lettre">{avis.position}</Text> : null}
        <Etoiles note={avis.rating} libelle={t('app.bibliotheque.note', { note: avis.rating })} />
        {meta.map((ligne) => (
          <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>
        ))}
        <Text className="font-texte text-sm leading-5 text-lettre-attenuee" numberOfLines={deplie ? undefined : 4}>{avis.description}</Text>
      </View>
    </Appui>
  );
}
