// Rôle : publier son retour de stage, avec accord explicite et photo facultative réduite sur le téléphone.
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ImagePlus from 'lucide-react-native/icons/image-plus';
import Star from 'lucide-react-native/icons/star';
import Ecran, { Message } from '../../board/Ecran';
import { partagerStage } from '../../api/donnees';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte, { Libelle, SousChamp } from '../../formulaire/ChampTexte';
import Interrupteur from '../../formulaire/Interrupteur';
import RappelErreurs from '../../formulaire/RappelErreurs';
import useErreursChamps from '../../formulaire/useErreursChamps';
import { erreursAvis } from '../../stage/avis';
import { choisirPhoto, formatTaille, PHOTO_MAX_OCTETS, PhotoTropLourde } from '../../stage/photo';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import Icone from '../../ui/Icone';

export default function PartagerStage() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const [champs, setChamps] = useState({ company_name: '', company_city: '', position: '', description: '', rating: 0, is_paid: false, consent: false });
  const [etat, setEtat] = useState({ envoi: false, echec: false, ok: false });
  const { erreurs, nombre, montrer, corriger, placer, defile } = useErreursChamps();
  const [photo, setPhoto] = useState(null);
  const [photoMessage, setPhotoMessage] = useState('');
  const max = formatTaille(PHOTO_MAX_OCTETS);

  const ajouterPhoto = async () => {
    setPhotoMessage('');
    try {
      const choisie = await choisirPhoto();
      if (choisie) setPhoto(choisie);
    } catch (e) {
      setPhotoMessage(t(e instanceof PhotoTropLourde ? 'app.stage.photoTropLourde' : 'app.stage.photoLecture', { max }));
    }
  };
  const maj = (cle) => (valeur) => {
    setChamps((c) => ({ ...c, [cle]: valeur }));
    corriger(cle);
  };

  const envoyer = async () => {
    const trouvees = Object.entries(erreursAvis(champs));
    montrer(Object.fromEntries(trouvees.map(([nom, cle]) => [nom, t(`app.stage.champs.${cle}`)])), t('app.formulaire.aCorriger', { count: trouvees.length }));
    if (trouvees.length) {
      setEtat({ envoi: false, echec: false, ok: false });
      return;
    }
    setEtat({ envoi: true, echec: false, ok: false });
    try {
      await partagerStage({ ...champs, company_name: champs.company_name.trim(), description: champs.description.trim() }, photo);
      setEtat({ envoi: false, echec: false, ok: true });
      setTimeout(() => router.back(), 1200);
    } catch {
      setEtat({ envoi: false, echec: true, ok: false });
    }
  };

  const suivi = (cle) => ({ erreur: erreurs[cle], surPlace: placer(cle) });
  const champ = (cle, props) => <ChampTexte value={champs[cle]} onChangeText={maj(cle)} {...suivi(cle)} {...props} />;

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />
  );

  return (
    <Ecran titre={t('app.stage.titre')} retour={retour} espaces={false}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={defile} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View className="gap-3 px-4 pt-4">
            <RappelErreurs nombre={nombre} />
            {champ('company_name', { libelle: t('app.stage.entreprise'), maxLength: 150 })}
            {champ('company_city', { libelle: t('app.stage.ville'), maxLength: 100 })}
            {champ('position', { libelle: t('app.stage.poste'), maxLength: 150 })}
            {champ('description', { libelle: t('app.stage.avis'), aide: t('app.stage.avisAide'), multiline: true, maxLength: 3000, compteur: true })}

            <Libelle>{t('app.stage.photo')}</Libelle>
            {photo ? (
              <View className="gap-1">
                <Image source={{ uri: photo.uri }} className="w-full max-h-80 rounded-petit bg-cellule" style={{ aspectRatio: photo.largeur / photo.hauteur }} resizeMode="cover" accessibilityLabel={t('app.stage.photoApercu')} />
                <Text className="font-texte text-sm text-lettre-attenuee">{`${photo.largeur} × ${photo.hauteur} px`}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{formatTaille(photo.octets)}</Text>
                <View className="flex-row items-center gap-3">
                  <Appui onPress={ajouterPhoto} accessibilityRole="button" className="min-h-12 justify-center px-1">
                    <Text className="font-demi text-sm text-accent">{t('app.stage.photoRemplacer')}</Text>
                  </Appui>
                  <Appui onPress={() => setPhoto(null)} accessibilityRole="button" className="min-h-12 justify-center px-1">
                    <Text className="font-demi text-sm text-accent">{t('app.stage.photoRetirer')}</Text>
                  </Appui>
                </View>
              </View>
            ) : (
              <Appui onPress={ajouterPhoto} accessibilityRole="button" className="min-h-16 flex-row items-center justify-center gap-2 rounded-petit border border-dashed border-filet bg-cellule">
                <Icone de={ImagePlus} taille={22} />
                <Text className="font-texte text-sm text-lettre">{t('app.stage.photoAjouter')}</Text>
              </Appui>
            )}
            <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.stage.photoAide', { max })}</Text>
            <ErreurAnnoncee compact>{photoMessage}</ErreurAnnoncee>

            <View className="gap-1.5" onLayout={placer('rating')}>
              <Libelle>{t('app.stage.note')}</Libelle>
              <View className="flex-row gap-1" accessibilityRole="radiogroup" accessibilityLabel={t('app.stage.note')}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Appui key={n} onPress={() => maj('rating')(n)} accessibilityRole="radio" accessibilityState={{ checked: n === champs.rating }} accessibilityLabel={t('app.bibliotheque.note', { note: n })} className="h-12 w-12 items-center justify-center">
                    <Star size={30} color={couleurs.lettre} fill={n <= champs.rating ? couleurs.lettre : 'none'} strokeWidth={2} accessibilityElementsHidden />
                  </Appui>
                ))}
              </View>
              <SousChamp erreur={erreurs.rating} />
            </View>

            <Interrupteur libelle={t('app.stage.remunere')} valeur={champs.is_paid} onChanger={maj('is_paid')} />
            <Interrupteur libelle={t('app.stage.consentement')} valeur={champs.consent} onChanger={maj('consent')} {...suivi('consent')} />

            <ErreurAnnoncee>{etat.echec ? t('app.stage.erreur') : ''}</ErreurAnnoncee>
            {etat.ok ? <Message>{t('app.stage.merci')}</Message> : <BoutonEnvoi titre={t('app.stage.envoyer')} onPress={envoyer} envoi={etat.envoi} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
