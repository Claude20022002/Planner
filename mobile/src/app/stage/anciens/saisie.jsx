// Rôle : publier ou reprendre sa fiche d'ancien. Hors connexion, le formulaire ne part pas.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../../board/Ecran';
import { chargerFilieres, chargerMaFiche, enregistrerMaFiche } from '../../../api/donnees';
import { SITUATIONS, preparerFiche } from '../../../stage/ancien';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import BoutonEntete from '../../../ui/BoutonEntete';
import { Squelette } from '../../../ui/Squelette';

const VIDE = { promotion: '', id_filiere: '', niveau_atteint: '', situation: '', entreprise: '', ville: '', secteur: '', presentation: '', lien_externe: '', nom_complet: false, consent: false };
const CHAMPS = ['promotion', 'filiere', 'niveau', 'situation', 'entreprise', 'ville', 'secteur', 'presentation', 'lien', 'consentement', 'champ'];

const depuis = (reponse) => {
  const fiche = reponse?.fiche;
  if (!fiche) return VIDE;
  return {
    promotion: fiche.promotion ? String(fiche.promotion) : '',
    id_filiere: fiche.id_filiere ?? '',
    niveau_atteint: fiche.niveau_atteint ?? '',
    situation: fiche.situation ?? '',
    entreprise: fiche.entreprise ?? '',
    ville: fiche.ville ?? '',
    secteur: fiche.secteur ?? '',
    presentation: fiche.presentation ?? '',
    lien_externe: fiche.lien_externe ?? '',
    nom_complet: Boolean(reponse.nom_complet),
    consent: false,
  };
};

export default function SaisieAncien() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [champs, setChamps] = useState(VIDE);
  const [filieres, setFilieres] = useState([]);
  const [etat, setEtat] = useState({ envoi: false, cle: null, chargement: true });

  useEffect(() => {
    let vivant = true;
    Promise.all([chargerMaFiche().catch(() => null), chargerFilieres().catch(() => [])])
      .then(([moi, liste]) => {
        if (!vivant) return;
        if (moi) setChamps(depuis(moi));
        setFilieres(liste);
      })
      .finally(() => vivant && setEtat((e) => ({ ...e, chargement: false })));
    return () => { vivant = false; };
  }, []);

  const maj = (cle) => (valeur) => setChamps((c) => ({ ...c, [cle]: valeur }));

  const envoyer = async () => {
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerFiche(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: prepare.cle, chargement: false });
      return;
    }
    setEtat({ envoi: true, cle: null, chargement: false });
    try {
      await enregistrerMaFiche(prepare.corps);
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: erreur?.code === 'RESEAU' || erreur?.statut === 0 ? 'horsLigne' : 'erreur', chargement: false });
    }
  };

  const message = etat.cle ? t(CHAMPS.includes(etat.cle) ? `app.anciens.champs.${etat.cle}` : `app.anciens.${etat.cle}`) : '';
  const champ = (valeur, onChange, libelle, max, extra = {}) => (
    <View className="gap-1.5">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <TextInput value={valeur} onChangeText={onChange} maxLength={max} placeholderTextColor={couleurs.lettreAttenuee} accessibilityLabel={libelle} className={`rounded-commande border border-filet bg-cellule px-3 font-texte text-base text-lettre ${extra.multiline ? 'min-h-36 py-3' : 'min-h-12'}`} {...extra} />
    </View>
  );

  return (
    <Ecran titre={t('app.anciens.paraitre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          {etat.chargement ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : (
            <View className="gap-3 px-4 pt-4">
              {champ(champs.promotion, maj('promotion'), t('app.anciens.promotion'), 4, { keyboardType: 'number-pad' })}
              <Text className="font-texte text-sm text-lettre-attenuee">{t('app.anciens.filiere')}</Text>
              <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t('app.anciens.filiere')}>
                {[{ id: '', nom: t('app.anciens.filiereAucune') }, ...filieres].map((filiere) => {
                  const actif = String(champs.id_filiere) === String(filiere.id);
                  return (
                    <Appui key={filiere.id || 'aucune'} onPress={() => maj('id_filiere')(filiere.id)} accessibilityRole="radio" accessibilityState={{ checked: actif }} className={`min-h-12 justify-center rounded-pilule px-3.5 ${actif ? 'bg-accent' : 'border border-filet'}`}>
                      <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{filiere.nom || filiere.code}</Text>
                    </Appui>
                  );
                })}
              </View>
              {champ(champs.niveau_atteint, maj('niveau_atteint'), t('app.anciens.niveau'), 50)}
              <Text className="font-texte text-sm text-lettre-attenuee">{t('app.anciens.situation')}</Text>
              <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t('app.anciens.situation')}>
                {SITUATIONS.map((situation) => {
                  const actif = champs.situation === situation;
                  return (
                    <Appui key={situation} onPress={() => maj('situation')(situation)} accessibilityRole="radio" accessibilityState={{ checked: actif }} className={`min-h-12 justify-center rounded-pilule px-3.5 ${actif ? 'bg-accent' : 'border border-filet'}`}>
                      <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{t(`app.anciens.situations.${situation}`)}</Text>
                    </Appui>
                  );
                })}
              </View>
              {champ(champs.entreprise, maj('entreprise'), t('app.anciens.entreprise'), 150)}
              {champ(champs.ville, maj('ville'), t('app.anciens.ville'), 100)}
              {champ(champs.secteur, maj('secteur'), t('app.anciens.secteur'), 100)}
              {champ(champs.presentation, maj('presentation'), t('app.anciens.presentation'), 1000, { multiline: true, textAlignVertical: 'top' })}
              {champ(champs.lien_externe, maj('lien_externe'), t('app.anciens.lien'), 500, { autoCapitalize: 'none' })}
              <View className="min-h-12 flex-row items-center justify-between gap-3">
                <Text className="flex-1 font-texte text-base text-lettre">{t('app.anciens.nomComplet')}</Text>
                <Switch value={champs.nom_complet} onValueChange={maj('nom_complet')} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={t('app.anciens.nomComplet')} />
              </View>
              <View className="min-h-12 flex-row items-center justify-between gap-3">
                <Text className="flex-1 font-texte text-base leading-6 text-lettre">{t('app.anciens.consentement')}</Text>
                <Switch value={champs.consent} onValueChange={maj('consent')} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={t('app.anciens.consentement')} />
              </View>
              <Appui onPress={envoyer} disabled={etat.envoi} haptique accessibilityRole="button" accessibilityState={{ busy: etat.envoi, disabled: etat.envoi }} className="min-h-12 items-center justify-center rounded-pilule bg-accent px-5">
                {etat.envoi ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.anciens.enregistrer')}</Text>}
              </Appui>
              <ErreurAnnoncee>{message}</ErreurAnnoncee>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
