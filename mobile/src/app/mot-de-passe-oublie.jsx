// Rôle : écran « Mot de passe oublié » : demande du lien, puis collage du lien reçu par e-mail (MOB-11).
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { planner } from '../api/client';
import { lireLienReinitialisation } from '../auth/regles';
import { Bouton, Champ, EcranAcces, Lien, Message } from '../auth/Formulaire';

/**
 * Mot de passe oublié (MOB-11), en deux temps : demander le lien (réponse neutre du serveur, qui
 * ne dit pas si le compte existe ni s'il a une adresse), puis coller dans l'application le lien
 * reçu par courriel. Pas de lien profond : le courriel garde le lien du site. Sans adresse,
 * l'étudiant demande un mot de passe provisoire à l'administration.
 */
export default function MotDePasseOublie() {
  const { t } = useTranslation();
  const router = useRouter();
  const [etape, setEtape] = useState('demande');
  const [identifiant, setIdentifiant] = useState('');
  const [lien, setLien] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const demander = async () => {
    if (!identifiant.trim()) return;
    setErreur('');
    setEnvoi(true);
    try {
      await planner('/auth/forgot-password', { method: 'POST', body: { identifiant: identifiant.trim() }, auth: false });
      setEtape('envoye');
    } catch (e) {
      setErreur(t(e.statut === 429 ? 'app.connexion.erreurTrop' : 'app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  const continuer = () => {
    const lu = lireLienReinitialisation(lien);
    if (!lu) {
      setErreur(t('app.oubli.lienInvalide'));
      return;
    }
    setErreur('');
    setLien('');
    router.replace({ pathname: '/reinitialiser-mot-de-passe', params: lu });
  };

  if (etape === 'demande') {
    return (
      <EcranAcces titre={t('app.oubli.titre')} aide={t('app.oubli.aide')}>
        <Champ
          libelle={t('app.connexion.identifiant')}
          value={identifiant}
          onChangeText={setIdentifiant}
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          placeholder={t('app.connexion.identifiantAide')}
          returnKeyType="go"
          onSubmitEditing={demander}
        />
        <Message texte={erreur} erreur />
        <Bouton titre={t('app.oubli.demander')} onPress={demander} envoi={envoi} />
        <Lien titre={t('app.oubli.dejaLien')} onPress={() => { setErreur(''); setEtape('lien'); }} />
        <Lien titre={t('app.oubli.retour')} onPress={() => router.back()} />
      </EcranAcces>
    );
  }

  return (
    <EcranAcces titre={t('app.oubli.titre')} aide={etape === 'envoye' ? t('app.oubli.envoye') : undefined}>
      {etape === 'envoye' ? <Message texte={t('app.oubli.sansAdresse')} /> : null}
      <Champ
        libelle={t('app.oubli.lien')}
        aide={t('app.oubli.lienAide')}
        value={lien}
        onChangeText={setLien}
        autoCapitalize="none"
        autoCorrect={false}
        multiline
        style={{ minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' }}
      />
      <Message texte={erreur} erreur />
      <Bouton titre={t('app.oubli.continuer')} onPress={continuer} />
      <Lien titre={t('app.oubli.retour')} onPress={() => router.back()} />
    </EcranAcces>
  );
}
