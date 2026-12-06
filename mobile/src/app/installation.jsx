// Rôle : écran de l'adresse de l'école (MOB-07) : saisie, vérification, confirmation, puis connexion.
import { useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { Bouton, Champ, EcranAcces, Lien, Message } from '../auth/Formulaire';
import { origine } from '../config';
import { adopterIdentite } from '../ecole';
import { nommerEcole } from '../i18n';
import { choisirInstallation, domaineDe, issueEnSession, normaliserAdresse, verifierInstallation } from '../installation';
import { creerStyles } from '../theme';

/**
 * L'adresse saisie, ou reçue par le lien iplanner://installation?adresse=…, qui ne fait que
 * préremplir le champ (question 1), est vérifiée sur le serveur de l'école, puis confirmée par
 * l'utilisateur avant que rien d'autre n'y parte. Avec une session ouverte, l'écran ne change
 * rien : il faut se déconnecter d'abord (questions 5 et 8).
 */

const CLES_ERREUR = { invalide: 'invalide', http: 'http', 'pas-planner': 'pasPlanner', injoignable: 'injoignable', enregistrement: 'enregistrement' };

// Le paramètre du lien : une chaîne, bornée (un lien reçu n'est jamais sûr)
const lireLien = (valeur) => {
  const premier = Array.isArray(valeur) ? valeur[0] : valeur;
  return typeof premier === 'string' ? premier.slice(0, 2048) : '';
};

export default function Installation() {
  const styles = useStyles();
  const { t } = useTranslation();
  const router = useRouter();
  const { etat } = useAuth();
  const lien = lireLien(useLocalSearchParams().adresse);
  const courante = origine();
  const [saisie, setSaisie] = useState(() => lien || domaineDe(courante));
  const [verifiee, setVerifiee] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [lienVu, setLienVu] = useState(lien);
  const tentative = useRef(0);

  // Un lien reçu alors que l'écran est ouvert remplace la saisie, et la confirmation est à refaire
  if (lien && lien !== lienVu) {
    setLienVu(lien);
    setSaisie(lien);
    setVerifiee(null);
    setErreur(null);
  }

  if (etat === 'chargement') return null;
  if (etat !== 'deconnecte') {
    if (issueEnSession(lien, courante) === 'retour') return <Redirect href="/" />;
    return (
      <EcranAcces titre={t('app.installation.titre')}>
        <Message texte={t('app.installation.session')} />
        <Bouton titre={t('app.installation.retour')} onPress={() => router.replace('/')} />
      </EcranAcces>
    );
  }

  const continuer = async () => {
    const { origine: adresse, erreur: refus } = normaliserAdresse(saisie);
    if (refus) return setErreur(refus === 'vide' ? null : refus);
    const numero = ++tentative.current;
    setErreur(null);
    setEnvoi(true);
    const resultat = await verifierInstallation(adresse);
    // Arrêtée par l'utilisateur, ou dépassée par une autre tentative : le résultat est ignoré
    if (numero !== tentative.current) return undefined;
    setEnvoi(false);
    if (resultat.erreur) return setErreur(resultat.erreur);
    return setVerifiee({ origine: adresse, ...resultat });
  };

  const arreter = () => {
    tentative.current += 1;
    setEnvoi(false);
  };

  const utiliser = async () => {
    setEnvoi(true);
    try {
      await choisirInstallation(verifiee.origine);
      nommerEcole(await adopterIdentite(verifiee.identite));
      router.replace('/connexion');
    } catch {
      setErreur('enregistrement');
      setEnvoi(false);
    }
  };

  const annuler = () => (router.canGoBack() ? router.back() : router.replace('/connexion'));
  const texteErreur = erreur ? t(`app.installation.erreurs.${CLES_ERREUR[erreur] ?? 'invalide'}`) : '';

  if (verifiee) {
    return (
      <EcranAcces titre={t('app.installation.confirmerTitre')}>
        <View style={styles.ecole}>
          {verifiee.logo ? (
            <View style={styles.cadreLogo}>
              <Image source={{ uri: verifiee.logo }} style={styles.logo} resizeMode="contain" accessibilityIgnoresInvertColors accessibilityLabel={verifiee.nom} />
            </View>
          ) : null}
          <Text style={styles.nom}>{verifiee.nom}</Text>
          <Text style={styles.domaine} selectable>
            {t('app.installation.domaine', { domaine: domaineDe(verifiee.origine) })}
          </Text>
        </View>
        <Text style={styles.aide}>{t('app.installation.confirmerAide')}</Text>
        <Message texte={texteErreur} erreur />
        <Bouton titre={t('app.installation.utiliser')} onPress={utiliser} envoi={envoi} />
        <Lien titre={t('app.installation.modifier')} onPress={() => { setVerifiee(null); setErreur(null); }} />
      </EcranAcces>
    );
  }

  return (
    <EcranAcces titre={t('app.installation.titre')} aide={t('app.installation.aide')}>
      <Champ
        libelle={t('app.installation.libelle')}
        value={saisie}
        onChangeText={(texte) => { setSaisie(texte); setErreur(null); }}
        placeholder={t('app.installation.exemple')}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        textContentType="URL"
        maxLength={2048}
        returnKeyType="go"
        onSubmitEditing={continuer}
        editable={!envoi}
      />
      <Message texte={texteErreur} erreur />
      <Bouton titre={t(erreur === 'injoignable' ? 'app.installation.reessayer' : 'app.installation.continuer')} onPress={continuer} envoi={envoi} desactive={!saisie.trim()} />
      {envoi ? <Lien titre={t('app.installation.arreter')} onPress={arreter} /> : null}
      {!envoi && courante ? <Lien titre={t('app.installation.annuler')} onPress={annuler} /> : null}
    </EcranAcces>
  );
}

const useStyles = creerStyles((t) => ({
  ecole: { alignItems: 'center', gap: 12, marginVertical: 16 },
  cadreLogo: { backgroundColor: '#FFFFFF', borderRadius: t.rayons.md, paddingHorizontal: 14, paddingVertical: 10 },
  logo: { width: 200, height: 44 },
  nom: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 22, textAlign: 'center' },
  domaine: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 16, textAlign: 'center' },
  aide: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20 },
}));
