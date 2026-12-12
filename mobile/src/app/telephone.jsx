// Rôle : déclarer un nouveau téléphone pour l'appel. L'administration accepte ou refuse.
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { chargerDemandeTelephone, demanderChangementTelephone } from '../api/donnees';
import { cleEtat } from '../telephone/etat';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { Squelette } from '../ui/Squelette';

export default function Telephone() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [demande, setDemande] = useState(undefined);
  const [motif, setMotif] = useState('');
  const [envoi, setEnvoi] = useState({ enCours: false, erreur: null, ok: false });

  useEffect(() => {
    chargerDemandeTelephone().then(setDemande).catch(() => setDemande(null));
  }, []);

  const declarer = async () => {
    setEnvoi({ enCours: true, erreur: null, ok: false });
    try {
      setDemande(await demanderChangementTelephone(motif.trim()));
      setEnvoi({ enCours: false, erreur: null, ok: true });
    } catch (e) {
      setEnvoi({ enCours: false, erreur: e?.message || t('app.telephone.erreur'), ok: false });
    }
  };

  const date = (valeur) => (valeur ? new Date(valeur).toLocaleDateString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }) : '');
  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/compte'))} />
  );

  return (
    <Ecran titre={t('app.telephone.titre')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
        <View className="gap-3 px-4 pt-4">
          <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.telephone.explication')}</Text>
          {demande === undefined ? (
            <View accessible accessibilityRole="progressbar" accessibilityLabel={t('app.commun.chargement')}>
              <Squelette className="h-16 w-full" />
            </View>
          ) : (
            <View className="gap-1.5 rounded-petit bg-cellule px-4 py-3" accessibilityLiveRegion="polite">
              <Text className="font-demi text-base leading-6 text-lettre">{t(`app.telephone.etats.${cleEtat(demande)}`, { le: date(demande?.decidee_le ?? demande?.demandee_le) })}</Text>
              {demande?.statut === 'refusee' ? <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.telephone.refusAide')}</Text> : null}
            </View>
          )}
          <Text className="font-demi text-base text-lettre">{t('app.telephone.motif')}</Text>
          <TextInput
            value={motif}
            onChangeText={setMotif}
            placeholder={t('app.telephone.motifExemple')}
            placeholderTextColor={couleurs.lettreAttenuee}
            maxLength={255}
            className="min-h-12 rounded-commande border border-bord px-3 font-texte text-base text-lettre"
            accessibilityLabel={t('app.telephone.motif')}
          />
          <Appui
            onPress={declarer}
            disabled={envoi.enCours}
            accessibilityRole="button"
            accessibilityState={{ disabled: envoi.enCours, busy: envoi.enCours }}
            className="min-h-12 items-center justify-center rounded-pilule bg-accent px-5"
          >
            {envoi.enCours ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.telephone.declarer')}</Text>}
          </Appui>
          {envoi.ok ? <Text accessibilityLiveRegion="polite" className="font-demi text-base leading-6 text-en-cours">{t('app.telephone.envoyee')}</Text> : null}
          <ErreurAnnoncee>{envoi.erreur}</ErreurAnnoncee>
        </View>
      </ScrollView>
    </Ecran>
  );
}
