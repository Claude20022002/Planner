// Rôle : écran du nouveau mot de passe, après le lien de réinitialisation collé (MOB-11).
import { useState } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { planner } from '../api/client';
import { Bouton, ChampMotDePasse, EcranAcces, Message } from '../auth/Formulaire';
import { phraseRefus } from '../refus/phrase';

/**
 * Nouveau mot de passe après le lien collé (MOB-11) : le jeton et le compte viennent de l'écran
 * « Mot de passe oublié ». Le serveur vérifie le jeton (usage unique, 1 h) et ferme toutes les
 * sessions du compte ; l'étudiant se connecte ensuite avec son nouveau mot de passe.
 */
export default function ReinitialiserMotDePasse() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token, id } = useLocalSearchParams();
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [manques, setManques] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const [reussi, setReussi] = useState(false);

  if (!token || !id) return <Redirect href="/mot-de-passe-oublie" />;

  // Dès la sortie du champ, sans attendre l'envoi (audit MOB-15, G2-7)
  const verifierConfirmation = () => {
    const differents = confirmation && nouveau !== confirmation;
    setManques((m) => ({ ...m, confirmation: differents ? t('app.motDePasse.differents') : '' }));
  };

  const valider = async () => {
    const vus = {
      nouveau: nouveau ? '' : t('app.motDePasse.manqueNouveau'),
      confirmation: nouveau && nouveau !== confirmation ? t('app.motDePasse.differents') : '',
    };
    setErreur('');
    setManques(vus);
    if (Object.values(vus).some(Boolean)) return;
    setEnvoi(true);
    try {
      await planner('/auth/reset-password', { method: 'POST', body: { token, id_user: id, password: nouveau }, auth: false });
      setReussi(true);
    } catch (e) {
      // 400 : lien expiré ou déjà utilisé, ou mot de passe refusé ; le serveur dit lequel
      if (e.statut === 400) setErreur(phraseRefus(t, e, 'app.motDePasse.refuse'));
      else setErreur(t(e.statut === 429 ? 'app.connexion.erreurTrop' : 'app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  if (reussi) {
    return (
      <EcranAcces titre={t('app.reinitialisation.titre')} aide={t('app.reinitialisation.reussi')}>
        <Bouton titre={t('app.reinitialisation.seConnecter')} onPress={() => router.replace('/connexion')} />
      </EcranAcces>
    );
  }

  return (
    <EcranAcces titre={t('app.reinitialisation.titre')} aide={t('app.reinitialisation.aide')}>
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
      <Bouton titre={t('app.reinitialisation.valider')} onPress={valider} envoi={envoi} />
    </EcranAcces>
  );
}
