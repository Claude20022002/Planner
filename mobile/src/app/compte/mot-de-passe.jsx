// Rôle : changement du mot de passe d'un compte déjà connecté, depuis le Compte.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../board/Ecran';
import { ErreurApi, planner } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { Bouton, ChampMotDePasse, Message } from '../../auth/Formulaire';
import { phraseRefus } from '../../refus/phrase';
import BoutonEntete from '../../ui/BoutonEntete';

/** Compte connecté : trois champs, règles sous le nouveau, confirmation dès la sortie du champ. */
export default function MotDePasseCompte() {
  const { t } = useTranslation();
  const { etat } = useAuth();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [actuel, setActuel] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [manques, setManques] = useState({});
  const [envoi, setEnvoi] = useState(false);

  if (etat === 'deconnecte') return <Redirect href="/connexion" />;
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;

  const verifierConfirmation = () => {
    const differents = confirmation && nouveau !== confirmation;
    setManques((m) => ({ ...m, confirmation: differents ? t('app.motDePasse.differents') : '' }));
  };

  const valider = async () => {
    const vus = {
      actuel: actuel ? '' : t('app.compte.motDePasseManqueActuel'),
      nouveau: nouveau ? '' : t('app.motDePasse.manqueNouveau'),
      confirmation: nouveau && nouveau !== confirmation ? t('app.motDePasse.differents') : '',
    };
    setErreur('');
    setManques(vus);
    if (Object.values(vus).some(Boolean)) return;
    setEnvoi(true);
    try {
      await planner('/auth/change-password', { method: 'POST', body: { current_password: actuel, password: nouveau } });
      router.replace({ pathname: '/compte', params: { motDePasseChange: '1' } });
    } catch (e) {
      setErreur(e instanceof ErreurApi ? phraseRefus(t, e, 'app.motDePasse.refuse') : t('app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/compte'))} />
  );

  return (
    <Ecran titre={t('app.compte.motDePasseTitre')} retour={retour} espaces={false}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          <View className="px-4 pt-2">
            <ChampMotDePasse
              libelle={t('app.compte.motDePasseActuel')}
              erreur={manques.actuel}
              value={actuel}
              onChangeText={(v) => { setActuel(v); setManques((m) => ({ ...m, actuel: '' })); }}
              autoComplete="current-password"
              textContentType="password"
            />
            <ChampMotDePasse
              libelle={t('app.motDePasse.nouveau')}
              aide={t('app.motDePasse.regles')}
              erreur={manques.nouveau}
              value={nouveau}
              onChangeText={(v) => { setNouveau(v); setManques((m) => ({ ...m, nouveau: '', confirmation: '' })); }}
              autoComplete="new-password"
              textContentType="newPassword"
            />
            <ChampMotDePasse
              libelle={t('app.motDePasse.confirmation')}
              erreur={manques.confirmation}
              value={confirmation}
              onChangeText={(v) => { setConfirmation(v); setManques((m) => ({ ...m, confirmation: '' })); }}
              onBlur={verifierConfirmation}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={valider}
            />
            <Message texte={erreur} erreur />
            <Bouton titre={t('app.motDePasse.valider')} onPress={valider} envoi={envoi} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
