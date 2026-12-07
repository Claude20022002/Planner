// Rôle : écran du premier accès, où l'étudiant remplace son mot de passe provisoire (MOB-11).
import { useState } from 'react';
import { Redirect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErreurConnexion, useAuth } from '../auth/AuthContext';
import { Bouton, ChampMotDePasse, EcranAcces, Lien, Message } from '../auth/Formulaire';

/**
 * Premier accès (MOB-11) : le compte a un mot de passe provisoire, remis par l'école. L'étudiant
 * choisit le sien ici, sans passer par le site ; tant qu'il ne l'a pas fait, le serveur refuse
 * tout le reste et l'application ne montre que cet écran.
 */
export default function ChangerMotDePasse() {
  const { t } = useTranslation();
  const { etat, choisirMotDePasse, deconnexion } = useAuth();
  const [actuel, setActuel] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  if (etat === 'deconnecte') return <Redirect href="/connexion" />;
  if (etat === 'connecte') return <Redirect href="/" />;

  const valider = async () => {
    if (!actuel || !nouveau) return;
    if (nouveau !== confirmation) {
      setErreur(t('app.motDePasse.differents'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      await choisirMotDePasse(actuel, nouveau);
    } catch (e) {
      setErreur(e instanceof ErreurConnexion ? e.texte ?? t(e.cle) : t('app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <EcranAcces titre={t('app.motDePasse.titre')} aide={t('app.motDePasse.aide')}>
      <ChampMotDePasse libelle={t('app.motDePasse.actuel')} value={actuel} onChangeText={setActuel} autoComplete="current-password" textContentType="password" />
      <ChampMotDePasse
        libelle={t('app.motDePasse.nouveau')}
        aide={t('app.motDePasse.regles')}
        value={nouveau}
        onChangeText={setNouveau}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <ChampMotDePasse
        libelle={t('app.motDePasse.confirmation')}
        value={confirmation}
        onChangeText={setConfirmation}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={valider}
      />
      <Message texte={erreur} erreur />
      <Bouton titre={t('app.motDePasse.valider')} onPress={valider} envoi={envoi} />
      <Lien titre={t('app.motDePasse.deconnexion')} onPress={deconnexion} />
    </EcranAcces>
  );
}
