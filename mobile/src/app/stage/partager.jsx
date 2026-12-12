// Rôle : publier son retour de stage, avec accord explicite et photo facultative réduite sur le téléphone.
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ImagePlus from 'lucide-react-native/icons/image-plus';
import Star from 'lucide-react-native/icons/star';
import Ecran, { Message } from '../../board/Ecran';
import { partagerStage } from '../../api/donnees';
import { choisirPhoto, formatTaille, PHOTO_MAX_OCTETS, PhotoTropLourde } from '../../stage/photo';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';

export default function PartagerStage() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const [champs, setChamps] = useState({ company_name: '', company_city: '', position: '', description: '', rating: 0, is_paid: false });
  const [accord, setAccord] = useState(false);
  const [etat, setEtat] = useState({ envoi: false, message: '', ok: false });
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
  const maj = (cle) => (valeur) => setChamps((c) => ({ ...c, [cle]: valeur }));
  const valide = accord && champs.company_name.trim() && champs.description.trim().length >= 20 && champs.rating >= 1;

  const envoyer = async () => {
    if (!valide) return;
    setEtat({ envoi: true, message: '', ok: false });
    try {
      await partagerStage({ ...champs, company_name: champs.company_name.trim(), description: champs.description.trim(), consent: true }, photo);
      setEtat({ envoi: false, message: t('app.stage.merci'), ok: true });
      setTimeout(() => router.back(), 1200);
    } catch {
      setEtat({ envoi: false, message: t('app.stage.erreur'), ok: false });
    }
  };

  const champ = (cle, libelle, options = {}) => (
    <View className="mb-1.5 gap-1.5">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <TextInput
        className={`rounded-commande border border-filet bg-cellule px-3.5 font-texte text-base text-lettre ${options.multiline ? 'min-h-36 pt-3' : 'min-h-12'}`}
        value={champs[cle]}
        onChangeText={maj(cle)}
        placeholderTextColor={couleurs.lettreAttenuee}
        accessibilityLabel={libelle}
        maxLength={options.max ?? 150}
        multiline={Boolean(options.multiline)}
        textAlignVertical={options.textAlignVertical}
      />
    </View>
  );

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />
  );

  return (
    <Ecran titre={t('app.stage.titre')} retour={retour} espaces={false}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View className="gap-1.5 px-4 pt-4">
            {champ('company_name', t('app.stage.entreprise'))}
            {champ('company_city', t('app.stage.ville'), { max: 100 })}
            {champ('position', t('app.stage.poste'))}
            {champ('description', t('app.stage.avis'), { multiline: true, max: 3000, textAlignVertical: 'top' })}

            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.stage.photo')}</Text>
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
            {photoMessage ? <Message>{photoMessage}</Message> : null}

            <Text className="mt-2 font-texte text-sm text-lettre-attenuee">{t('app.stage.note')}</Text>
            <View className="flex-row gap-1" accessibilityRole="radiogroup" accessibilityLabel={t('app.stage.note')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Appui key={n} onPress={() => maj('rating')(n)} accessibilityRole="radio" accessibilityState={{ checked: n === champs.rating }} accessibilityLabel={t('app.bibliotheque.note', { note: n })} className="h-12 w-12 items-center justify-center">
                  <Star size={30} color={couleurs.lettre} fill={n <= champs.rating ? couleurs.lettre : 'none'} strokeWidth={2} accessibilityElementsHidden />
                </Appui>
              ))}
            </View>

            <View className="mt-2 min-h-12 flex-row items-center gap-3">
              <Text className="flex-1 font-texte text-sm leading-5 text-lettre">{t('app.stage.remunere')}</Text>
              <Switch value={champs.is_paid} onValueChange={maj('is_paid')} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={t('app.stage.remunere')} />
            </View>
            <View className="min-h-12 flex-row items-center gap-3">
              <Text className="flex-1 font-texte text-sm leading-5 text-lettre">{t('app.stage.consentement')}</Text>
              <Switch value={accord} onValueChange={setAccord} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={t('app.stage.consentement')} />
            </View>

            {etat.message ? <Message>{etat.message}</Message> : null}
            <Appui
              onPress={envoyer}
              disabled={!valide || etat.envoi || etat.ok}
              accessibilityRole="button"
              accessibilityState={{ disabled: !valide }}
              className={`mt-4 min-h-12 items-center justify-center rounded-pilule bg-accent ${!valide || etat.envoi ? 'opacity-40' : ''}`}
            >
              <Text className="font-demi text-base text-sur-accent">{t('app.stage.envoyer')}</Text>
            </Appui>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
