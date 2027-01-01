// Rôle : « Mes images » (MOB-29) : les images déjà déposées par le prof, sur le site ou le téléphone, dix à la fois.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formaterPoids } from '../../../apercu/signatures';
import Appui from '../../../ui/Appui';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import Defilement from '../../../verre/Defilement';
import Feuille from '../../../verre/Feuille';
import ListeParDix from '../ListeParDix';
import { listerMedias, sourceMedia } from '../medias';

function Ligne({ media, onPress }) {
  const nom = media.description || media.nom;
  const poids = formaterPoids(media.taille);
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={[nom, poids].filter(Boolean).join('. ')} className="min-h-[72px] flex-row items-center gap-3 px-4 py-2">
      <Image source={sourceMedia(media.id_media)} resizeMode="cover" style={{ width: 56, height: 56, borderRadius: 8 }} accessible={false} accessibilityIgnoresInvertColors />
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={2}>{nom}</Text>
        {poids ? <Text className="font-texte text-sm text-lettre-attenuee">{poids}</Text> : null}
      </View>
    </Appui>
  );
}

/** Montée à l'ouverture : la liste est relue à chaque fois. */
export default function FeuilleMedias({ fermer, onChoisir }) {
  const { t } = useTranslation();
  const [images, setImages] = useState(null);
  const [echec, setEchec] = useState(null);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    listerMedias()
      .then((medias) => actif && setImages(medias.filter((m) => m.type === 'image')))
      .catch((e) => actif && setEchec(classerLecture(e)));
    return () => { actif = false; };
  }, [essai]);

  const relire = () => { setEchec(null); setEssai((n) => n + 1); };
  const titre = t('app.quizProf.media.mesImages');
  return (
    <Feuille visible fermer={fermer} titre={titre} style={{ maxHeight: '90%' }}>
      <Defilement style={{ flexShrink: 1 }}>
        {echec ? <EtatLecture etat={echec} phrase={t('app.quizProf.media.listeEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={relire} /> : null}
        {!echec && !images ? <EtatLecture etat="chargement" /> : null}
        {images && !images.length ? <EtatLecture etat="vide" phrase={t('app.quizProf.media.aucune')} /> : null}
        {images?.length ? <ListeParDix liste={images} libelle={titre} rendre={(m) => <Ligne key={m.id_media} media={m} onPress={() => { onChoisir(m); fermer(); }} />} /> : null}
      </Defilement>
    </Feuille>
  );
}
