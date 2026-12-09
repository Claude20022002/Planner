// Rôle : écran de connexion de l'application (identifiant, mot de passe, puis code de double authentification).
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErreurConnexion, useAuth } from '../auth/AuthContext';
import { Bouton, Champ, ChampMotDePasse, EcranAcces, Lien, Message } from '../auth/Formulaire';
import { creerStyles } from '../theme';
import { adresseLogo, identiteEcole } from '../ecole';
import LogoPlanner from '../intro/LogoPlanner';
import { couleurs } from '../../../shared/charte/index.js';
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

  // Logo de l'école en tête (cadre blanc, comme sur le site) ; sans logo, son nom ; Planner seul
  // sans école. « avec Planner » en pied : jamais au même rang que l'école.
  const plannerSeul = !logo && ecole.nom === ecole.produit;
  const entete = (
    <View style={styles.entete}>
      {logo ? (
        <View style={styles.cadreLogo} accessible accessibilityRole="header" accessibilityLabel={ecole.nom}>
          <Image source={{ uri: logo }} style={styles.logo} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <>
          {plannerSeul ? <LogoPlanner largeur={160} /> : null}
          <Text style={styles.nom} accessibilityRole="header">
            {plannerSeul ? ecole.produit : ecole.nom}
          </Text>
        </>
      )}
      <Text style={styles.titre}>{t('app.connexion.titre')}</Text>
    </View>
  );
  const pied = plannerSeul ? null : (
    <View style={styles.pied}>
      <LogoPlanner largeur={30} />
      <Text style={styles.piedTexte}>{t('app.intro.avec', { produit: ecole.produit })}</Text>
    </View>
  );

  if (defi) {
    return (
      <EcranAcces entete={entete} pied={pied}>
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
    <EcranAcces entete={entete} pied={pied}>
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
  entete: { alignItems: 'center', gap: 16, marginBottom: 28 },
  cadreLogo: { backgroundColor: couleurs.blanc, borderRadius: t.rayons.md, paddingHorizontal: 20, paddingVertical: 14, alignSelf: 'center' },
  logo: { width: 240, height: 88 },
  nom: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 28 },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 22, alignSelf: 'flex-start', marginTop: 8 },
  etape: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 15, lineHeight: 21 },
  aide: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, marginTop: 16, lineHeight: 19 },
  pied: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32 },
  piedTexte: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.panneau, fontSize: 14 },
}));
