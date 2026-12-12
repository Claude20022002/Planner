// Rôle : déclarer un nouveau téléphone pour l'appel. L'administration accepte ou refuse.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { chargerDemandeTelephone, demanderChangementTelephone } from '../api/donnees';
import { phraseRefus } from '../refus/phrase';
import { cleEtat } from '../telephone/etat';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import ChampTexte from '../formulaire/ChampTexte';
import BoutonEntete from '../ui/BoutonEntete';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { Squelette } from '../ui/Squelette';

export default function Telephone() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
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
      setEnvoi({ enCours: false, erreur: phraseRefus(t, e, 'app.telephone.erreur'), ok: false });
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
          <ChampTexte libelle={t('app.telephone.motif')} aide={t('app.telephone.motifExemple')} value={motif} onChangeText={setMotif} maxLength={255} />
          <BoutonEnvoi titre={t('app.telephone.declarer')} onPress={declarer} envoi={envoi.enCours} />
          {envoi.ok ? <Text accessibilityLiveRegion="polite" className="font-demi text-base leading-6 text-en-cours">{t('app.telephone.envoyee')}</Text> : null}
          <ErreurAnnoncee>{envoi.erreur}</ErreurAnnoncee>
        </View>
      </ScrollView>
    </Ecran>
  );
}
