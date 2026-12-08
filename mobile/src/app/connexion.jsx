// Rôle : écran de connexion de l'application (identifiant, mot de passe, puis code de double authentification).
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErreurConnexion, useAuth } from '../auth/AuthContext';
import { Bouton, Champ, ChampMotDePasse, EcranAcces, Lien, Message } from '../auth/Formulaire';
import { creerStyles, espace } from '../theme';
import { adresseLogo, identiteEcole } from '../ecole';
import { origine } from '../config';
import { domaineDe } from '../installation';

/**
 * Panneau de connexion : logo de l'école, identifiant, mot de passe ; puis le code si le compte a
 * la double authentification (MOB-11). Les comptes viennent de l'administration. Sans adresse
 * d'école, l'écran de l'adresse d'abord ; l'adresse courante se change ici, déconnecté (MOB-07).
 */
export default function Connexion() {
  const styles = useStyles();
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, connexion, verifierCode } = useAuth();
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [defi, setDefi] = useState(null);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const ecole = identiteEcole();
  const logo = adresseLogo(ecole);

  if (etat === 'connecte') return <Redirect href="/" />;
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;
  if (!origine()) return <Redirect href="/installation" />;

  const tenter = async (action) => {
    setErreur('');
    setEnvoi(true);
    try {
      await action();
    } catch (e) {
      if (e instanceof ErreurConnexion && e.cle === 'app.code.expire') setDefi(null);
      setErreur(t(e instanceof ErreurConnexion ? e.cle : 'app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  const valider = () => {
    if (!identifiant.trim() || !motDePasse) return undefined;
    return tenter(async () => {
      try {
        const { defi: nouveau } = await connexion(identifiant.trim(), motDePasse);
        if (nouveau) {
          setDefi(nouveau);
          setCode('');
        }
      } finally {
        setMotDePasse('');
      }
    });
  };

  const validerCode = () => {
    if (!code.trim()) return undefined;
    return tenter(async () => {
      try {
        await verifierCode(defi, code.trim());
      } finally {
        setCode('');
      }
    });
  };

  const entete = (
    <View style={styles.entete}>
      {/* Logo servi par l'école (cadre blanc, comme sur le site) ; sans logo, le nom seul */}
      {logo ? (
        <View style={styles.cadreLogo}>
          <Image source={{ uri: logo }} style={styles.logo} resizeMode="contain" accessibilityIgnoresInvertColors accessibilityLabel={ecole.nom} />
        </View>
      ) : null}
      <Text style={styles.nom} accessibilityRole="header">
        {t('app.nom')}
      </Text>
    </View>
  );

  if (defi) {
    return (
      <EcranAcces entete={entete}>
        <Text style={styles.etape}>{t('app.code.aide')}</Text>
        <Champ
          libelle={t('app.code.libelle')}
          aide={t('app.code.secours')}
          value={code}
          onChangeText={setCode}
          autoFocus
          autoCapitalize="characters"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={12}
          returnKeyType="go"
          onSubmitEditing={validerCode}
        />
        <Message texte={erreur} erreur />
        <Bouton titre={t('app.code.valider')} onPress={validerCode} envoi={envoi} />
        <Lien titre={t('app.code.retour')} onPress={() => { setDefi(null); setErreur(''); }} />
      </EcranAcces>
    );
  }

  return (
    <EcranAcces entete={entete}>
      <Champ
        libelle={t('app.connexion.identifiant')}
        value={identifiant}
        onChangeText={setIdentifiant}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        placeholder={t('app.connexion.identifiantAide')}
        returnKeyType="next"
      />
      <ChampMotDePasse
        libelle={t('app.connexion.motDePasse')}
        value={motDePasse}
        onChangeText={setMotDePasse}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={valider}
      />
      <Message texte={erreur} erreur />
      <Bouton titre={t('app.connexion.valider')} onPress={valider} envoi={envoi} />
      <Lien titre={t('app.connexion.oublie')} onPress={() => router.push('/mot-de-passe-oublie')} />
      <Text style={styles.aide}>{t('app.connexion.aide')}</Text>
      <Lien titre={t('app.installation.ligne', { domaine: domaineDe(origine()) })} onPress={() => router.push('/installation')} />
    </EcranAcces>
  );
}

const useStyles = creerStyles((t) => ({
  entete: { alignItems: 'center', gap: 12, marginBottom: 32 },
  cadreLogo: { backgroundColor: '#FFFFFF', borderRadius: t.rayons.md, paddingHorizontal: 14, paddingVertical: 10 },
  logo: { width: 200, height: 44 },
  nom: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 28, textTransform: t.capitales, letterSpacing: espace(t, 1.5) },
  etape: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 15, lineHeight: 21 },
  aide: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, marginTop: 16, lineHeight: 19 },
}));
