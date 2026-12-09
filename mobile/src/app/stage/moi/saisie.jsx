// Rôle : déclarer ou corriger une convention. Hors connexion, le formulaire ne part pas.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../../board/Ecran';
import { chargerConvention, creerConvention, modifierConvention } from '../../../api/donnees';
import { cleEchecConvention, preparerConvention } from '../../../stage/convention';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import { Squelette } from '../../../ui/Squelette';

const VIDE = { entreprise: '', ville: '', poste: '', missions: '', date_debut: '', date_fin: '', tuteur: { nom: '', fonction: '', email: '', telephone: '' } };
const CHAMPS = ['entreprise', 'ville', 'poste', 'missions', 'dates', 'tuteur', 'tuteur_email', 'tuteur_telephone'];

const depuis = (convention) => ({
  entreprise: convention.entreprise ?? '',
  ville: convention.ville ?? '',
  poste: convention.poste ?? '',
  missions: convention.missions ?? '',
  date_debut: convention.date_debut ?? '',
  date_fin: convention.date_fin ?? '',
  tuteur: {
    nom: convention.tuteur?.nom ?? '',
    fonction: convention.tuteur?.fonction ?? '',
    email: convention.tuteur?.email ?? '',
    telephone: convention.tuteur?.telephone ?? '',
  },
});

export default function SaisieConvention() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { id } = useLocalSearchParams();
  const [champs, setChamps] = useState(VIDE);
  const [etat, setEtat] = useState({ envoi: false, cle: null, chargement: Boolean(id) });

  useEffect(() => {
    if (!id) return undefined;
    let vivant = true;
    chargerConvention(id)
      .then((convention) => vivant && setChamps(depuis(convention)))
      .catch((erreur) => vivant && setEtat({ envoi: false, cle: cleEchecConvention(erreur), chargement: false }))
      .finally(() => vivant && setEtat((e) => ({ ...e, chargement: false })));
    return () => {
      vivant = false;
    };
  }, [id]);

  const maj = (cle) => (valeur) => setChamps((c) => ({ ...c, [cle]: valeur }));
  const majTuteur = (cle) => (valeur) => setChamps((c) => ({ ...c, tuteur: { ...c.tuteur, [cle]: valeur } }));

  const envoyer = async () => {
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerConvention(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: prepare.cle, chargement: false });
      return;
    }
    setEtat({ envoi: true, cle: null, chargement: false });
    try {
      if (id) await modifierConvention(id, prepare.corps);
      else await creerConvention(prepare.corps);
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: cleEchecConvention(erreur), chargement: false });
    }
  };

  const message = etat.cle ? t(CHAMPS.includes(etat.cle) ? `app.convention.champs.${etat.cle}` : `app.convention.${etat.cle}`) : '';

  const champ = (valeur, onChange, libelle, max, multiline = false) => (
    <View className="gap-1.5">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <TextInput
        value={valeur}
        onChangeText={onChange}
        maxLength={max}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor={couleurs.lettreAttenuee}
        accessibilityLabel={libelle}
        className={`rounded-commande border border-filet bg-cellule px-3 font-texte text-base text-lettre ${multiline ? 'min-h-36 py-3' : 'min-h-12'}`}
      />
    </View>
  );

  return (
    <Ecran titre={t(id ? 'app.convention.modifier' : 'app.convention.declarer')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          {etat.chargement ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : (
            <View className="gap-3 px-4 pt-4">
              {champ(champs.entreprise, maj('entreprise'), t('app.convention.entreprise'), 150)}
              {champ(champs.ville, maj('ville'), t('app.convention.ville'), 100)}
              {champ(champs.poste, maj('poste'), t('app.convention.poste'), 150)}
              {champ(champs.missions, maj('missions'), t('app.convention.missions'), 2000, true)}
              {champ(champs.date_debut, maj('date_debut'), t('app.convention.debut'), 10)}
              {champ(champs.date_fin, maj('date_fin'), t('app.convention.fin'), 10)}
              <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.convention.tuteur')}</Text>
              {champ(champs.tuteur.nom, majTuteur('nom'), t('app.convention.nom'), 100)}
              {champ(champs.tuteur.fonction, majTuteur('fonction'), t('app.convention.fonction'), 100)}
              {champ(champs.tuteur.email, majTuteur('email'), t('app.convention.courriel'), 190)}
              {champ(champs.tuteur.telephone, majTuteur('telephone'), t('app.convention.telephone'), 30)}
              <Appui onPress={envoyer} disabled={etat.envoi} haptique accessibilityRole="button" accessibilityState={{ busy: etat.envoi, disabled: etat.envoi }} className="min-h-12 items-center justify-center rounded-pilule bg-accent px-5">
                {etat.envoi ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.convention.enregistrer')}</Text>}
              </Appui>
              {message ? <Text accessibilityLiveRegion="polite" className="font-demi text-base leading-6 text-reporte">{message}</Text> : null}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
