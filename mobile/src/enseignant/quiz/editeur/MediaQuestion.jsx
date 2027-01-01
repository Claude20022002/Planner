// Rôle : l'image d'une question (MOB-29, étape 1) : l'ajouter, la changer, la retirer, la décrire. Dans la carte, pas dans une feuille : l'iPhone n'ouvre pas l'appareil photo pendant qu'une feuille se ferme.
import { useEffect, useRef, useState } from 'react';
import { Image, Keyboard, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useEnvoiSuivi from '../../../api/useEnvoiSuivi';
import ChampTexte from '../../../formulaire/ChampTexte';
import { effacerCopie } from '../../../fichiers/copies';
import { phraseRefus } from '../../../refus/phrase';
import { useTheme } from '../../../theme';
import { annoncer } from '../../../ui/annoncer';
import Appui from '../../../ui/Appui';
import ErreurAction from '../../../ui/ErreurAction';
import Icone from '../../../ui/Icone';
import ProgressionEnvoi from '../../../ui/ProgressionEnvoi';
import { DESCRIPTION_MAX, cleRefus, envoyerImage, obtenirImage, sourceMedia } from '../medias';
import AjouterLigne from './AjouterLigne';
import FeuilleMedias from './FeuilleMedias';
import { iconeDuMedia } from './typesQuestion';

const Bouton = ({ libelle, lu = libelle, onPress, discret = false }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lu} className={`min-h-12 items-center justify-center rounded-petit px-4 ${discret ? '' : 'border border-bord'}`}>
    <Text className="text-center font-demi text-base text-lettre">{libelle}</Text>
  </Appui>
);

/** Un son ou une vidéo, ajoutés sur le site, se nomment ; une image se montre. */
function Apercu({ idMedia, media, description }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (media?.type === 'image') {
    return <Image source={sourceMedia(idMedia)} resizeMode="contain" style={{ width: '100%', height: 200 }} className="rounded-petit bg-fond" accessible accessibilityRole="image" accessibilityLabel={description || t('app.quizProf.media.image')} accessibilityIgnoresInvertColors />;
  }
  return (
    <View className="min-h-12 flex-row items-center gap-3" accessible accessibilityLabel={[t(`app.quizProf.media.avec.${media?.type ?? 'media'}`), media?.nom].filter(Boolean).join('. ')}>
      <Icone de={iconeDuMedia(media?.type)} taille={20} couleur={couleurs.lettreAttenuee} />
      <Text className="flex-1 font-texte text-base text-lettre">{media?.nom ?? t('app.quizProf.media.avec.media')}</Text>
    </View>
  );
}

/**
 * `b` : le brouillon ; `media` : ce qu'on sait de son média, absent tant que la liste n'est pas lue.
 * `onMedia(media | null)`, `onDecrire(texte)` ; `onEnvoi(vrai | faux)` : la carte ne se ferme pas pendant l'envoi.
 * Fermer la carte arrête l'envoi : une image ne se pose jamais sur une autre question.
 */
export default function MediaQuestion({ b, media, onMedia, onDecrire, onEnvoi }) {
  const { t } = useTranslation();
  const [choix, setChoix] = useState(false);
  const [liste, setListe] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [refus, setRefus] = useState('');
  const suivi = useEnvoiSuivi(envoyerImage);
  const monte = useRef(true);
  const sortie = useRef(null);
  useEffect(() => {
    sortie.current = () => { suivi.arreter(); onEnvoi(false); };
  });

  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
      sortie.current();
    };
  }, []);

  const poser = (choisi) => {
    setChoix(false);
    onMedia(choisi);
  };

  const prendre = async (source) => {
    if (occupe) return;
    Keyboard.dismiss();
    setRefus('');
    setOccupe(true);
    onEnvoi(true);
    try {
      const image = await obtenirImage(source);
      if (!monte.current) effacerCopie(image?.uri);
      if (!image || !monte.current) return;
      const cree = await suivi.envoyer(image);
      if (!monte.current) return;
      poser(cree);
      annoncer(t('app.quizProf.media.ajoutee'));
    } catch (e) {
      if (!monte.current || e?.code === 'ARRETE') return;
      const cle = cleRefus(e);
      setRefus(cle ? t(cle) : phraseRefus(t, e, 'app.quizProf.media.echec'));
    } finally {
      if (monte.current) {
        setOccupe(false);
        onEnvoi(false);
      }
    }
  };

  const description = b.description_media ?? media?.description ?? '';
  const sources = (
    <View className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.quizProf.media.source')}</Text>
      <Bouton libelle={t('app.remise.prendrePhoto')} onPress={() => prendre('appareil')} />
      <Bouton libelle={t('app.remise.choisirPhoto')} onPress={() => prendre('galerie')} />
      <Bouton libelle={t('app.quizProf.media.mesImages')} onPress={() => { Keyboard.dismiss(); setRefus(''); setListe(true); }} />
      <Bouton libelle={t('app.commun.annuler')} onPress={() => { setRefus(''); setChoix(false); }} discret />
    </View>
  );

  return (
    <View className="gap-3">
      {b.id_media ? <Apercu idMedia={b.id_media} media={media} description={description} /> : null}
      {occupe && suivi.pourcent === null ? <Text className="font-texte text-sm text-lettre-attenuee" accessibilityLiveRegion="polite">{t('app.quizProf.media.preparation')}</Text> : null}
      <ProgressionEnvoi pourcent={suivi.pourcent} onArreter={suivi.arretable ? suivi.arreter : undefined} />
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      {choix && !occupe ? sources : null}
      {!choix && !b.id_media ? <AjouterLigne libelle={t('app.quizProf.media.ajouter')} onPress={() => setChoix(true)} /> : null}
      {!choix && b.id_media ? (
        <>
          {media?.type === 'image' ? (
            <ChampTexte libelle={t('app.quizProf.media.description')} aide={t('app.quizProf.media.descriptionAide')} value={description} onChangeText={onDecrire} maxLength={DESCRIPTION_MAX} />
          ) : null}
          <View className="flex-row flex-wrap gap-2">
            <Bouton libelle={t('app.quizProf.media.changer')} lu={t('app.quizProf.media.changerLu')} onPress={() => setChoix(true)} />
            <Bouton libelle={t('app.quizProf.media.retirer')} lu={t('app.quizProf.media.retirerLu')} onPress={() => { onMedia(null); annoncer(t('app.quizProf.media.retiree')); }} />
          </View>
        </>
      ) : null}
      {liste ? <FeuilleMedias fermer={() => setListe(false)} onChoisir={poser} /> : null}
    </View>
  );
}
