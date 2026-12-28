// Rôle : déclarer ou corriger une convention. Hors connexion, le formulaire ne part pas.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../../board/Ecran';
import { chargerConvention, creerConvention, modifierConvention } from '../../../api/donnees';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import ChampDate from '../../../formulaire/ChampDate';
import ChampTexte from '../../../formulaire/ChampTexte';
import RappelErreurs from '../../../formulaire/RappelErreurs';
import useErreursChamps from '../../../formulaire/useErreursChamps';
import { cleEchecConvention, erreursConvention, preparerConvention } from '../../../stage/convention';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import BoutonEntete from '../../../ui/BoutonEntete';
import { laisserMessage } from '../../../ui/messageLaisse';
import { Squelette } from '../../../ui/Squelette';

const VIDE = { entreprise: '', ville: '', poste: '', missions: '', date_debut: '', date_fin: '', tuteur: { nom: '', fonction: '', email: '', telephone: '' } };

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
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { id } = useLocalSearchParams();
  const [champs, setChamps] = useState(VIDE);
  const [etat, setEtat] = useState({ envoi: false, cle: null, chargement: Boolean(id) });
  const { erreurs, nombre, montrer, corriger, placer, defile } = useErreursChamps();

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

  const maj = (cle) => (valeur) => {
    setChamps((c) => ({ ...c, [cle]: valeur }));
    corriger(cle);
    // L'erreur de période se lit sous la fin, mais le début peut la corriger
    if (cle === 'date_debut') corriger('date_fin');
  };
  const majTuteur = (cle, erreur) => (valeur) => {
    setChamps((c) => ({ ...c, tuteur: { ...c.tuteur, [cle]: valeur } }));
    corriger(erreur);
  };

  const envoyer = async () => {
    const trouvees = Object.entries(erreursConvention(champs));
    montrer(Object.fromEntries(trouvees.map(([nom, cle]) => [nom, t(`app.convention.champs.${cle}`)])), t('app.formulaire.aCorriger', { count: trouvees.length }));
    if (trouvees.length) {
      setEtat({ envoi: false, cle: null, chargement: false });
      return;
    }
    setEtat({ envoi: true, cle: null, chargement: false });
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerConvention(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: prepare.cle, chargement: false });
      return;
    }
    try {
      if (id) await modifierConvention(id, prepare.corps);
      else await creerConvention(prepare.corps);
      laisserMessage('monStage', t('app.convention.merci'));
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: cleEchecConvention(erreur) === 'horsLigne' ? 'horsLigne' : 'enregistrementErreur', chargement: false });
    }
  };

  const suivi = (cle) => ({ erreur: erreurs[cle], surPlace: placer(cle) });
  const champ = (cle, props) => <ChampTexte value={champs[cle]} onChangeText={maj(cle)} {...suivi(cle)} {...props} />;
  const champTuteur = (cle, erreur, props) => <ChampTexte value={champs.tuteur[cle]} onChangeText={majTuteur(cle, erreur)} {...suivi(erreur)} {...props} />;

  return (
    <Ecran titre={t(id ? 'app.convention.modifier' : 'app.convention.declarer')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={defile} contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          {etat.chargement ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : (
            <View className="gap-3 px-4 pt-4">
              <RappelErreurs nombre={nombre} />
              {champ('entreprise', { libelle: t('app.convention.entreprise'), maxLength: 150 })}
              {champ('ville', { libelle: t('app.convention.ville'), maxLength: 100 })}
              {champ('poste', { libelle: t('app.convention.poste'), maxLength: 150 })}
              {champ('missions', { libelle: t('app.convention.missions'), maxLength: 2000, multiline: true, compteur: true })}
              <ChampDate libelle={t('app.convention.debut')} valeur={champs.date_debut} onChoisir={maj('date_debut')} {...suivi('date_debut')} />
              <ChampDate libelle={t('app.convention.fin')} valeur={champs.date_fin} onChoisir={maj('date_fin')} min={champs.date_debut} {...suivi('date_fin')} />
              <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.convention.tuteur')}</Text>
              {champTuteur('nom', 'tuteur', { libelle: t('app.convention.nom'), maxLength: 100, autoCapitalize: 'words' })}
              {champTuteur('fonction', 'tuteur_fonction', { libelle: t('app.convention.fonction'), maxLength: 100 })}
              {champTuteur('email', 'tuteur_email', { libelle: t('app.convention.courriel'), maxLength: 190, keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false })}
              {champTuteur('telephone', 'tuteur_telephone', { libelle: t('app.convention.telephone'), maxLength: 30, keyboardType: 'phone-pad' })}
              <ErreurAnnoncee>{etat.cle ? t(`app.convention.${etat.cle}`) : ''}</ErreurAnnoncee>
              <BoutonEnvoi titre={t('app.convention.enregistrer')} onPress={envoyer} envoi={etat.envoi} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
