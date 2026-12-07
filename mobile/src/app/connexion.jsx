import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ErreurConnexion, useAuth } from '../auth/AuthContext';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../theme';
import { adresseLogo, identiteEcole } from '../ecole';
import Bouton from '../ui/Bouton';
import Icone from '../ui/Icone';

/**
 * Panneau de connexion : logo de l'école, email, mot de passe. Les comptes viennent de l'administration.
 * Étude du style (§ 5.3) : bouton principal en pilule, œil Lucide pour afficher le mot de passe.
 */
export default function Connexion() {
  const { couleurs, sombre } = useTheme();
  const styles = useStyles();
  const { t } = useTranslation();
  const { etat, connexion } = useAuth();
  const marges = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const ecole = identiteEcole();
  const logo = adresseLogo(ecole);

  if (etat === 'connecte') return <Redirect href="/" />;

  const valider = async () => {
    if (!email.trim() || !motDePasse) return;
    setErreur('');
    setEnvoi(true);
    try {
      await connexion(email.trim(), motDePasse);
    } catch (e) {
      setErreur(t(e instanceof ErreurConnexion ? e.cle : 'app.connexion.erreurReseau'));
      setMotDePasse('');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.ecran, { paddingTop: marges.top + 32 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Pas de barre de titre ici : la barre d'état se lit sur le sol */}
      <StatusBar style={sombre ? 'light' : 'dark'} />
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

      <View style={styles.formulaire}>
        <Text style={styles.libelle}>{t('app.connexion.identifiant')}</Text>
        <TextInput
          style={styles.champ}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          placeholderTextColor={couleurs.lettreAttenuee}
          placeholder={t('app.connexion.identifiantAide')}
          accessibilityLabel={t('app.connexion.identifiant')}
          returnKeyType="next"
        />
        <Text style={styles.libelle}>{t('app.connexion.motDePasse')}</Text>
        <View style={styles.ligneMdp}>
          <TextInput
            style={[styles.champ, styles.champMdp]}
            value={motDePasse}
            onChangeText={setMotDePasse}
            secureTextEntry={!visible}
            autoComplete="current-password"
            textContentType="password"
            accessibilityLabel={t('app.connexion.motDePasse')}
            returnKeyType="go"
            onSubmitEditing={valider}
          />
          <Pressable onPress={() => setVisible((v) => !v)} style={styles.oeil} accessibilityRole="button" accessibilityLabel={t(visible ? 'app.connexion.masquer' : 'app.connexion.afficher')}>
            <Icone nom={visible ? 'oeilBarre' : 'oeil'} taille={22} couleur={couleurs.lettreAttenuee} />
          </Pressable>
        </View>

        {erreur ? (
          <Text style={styles.erreur} accessibilityLiveRegion="polite">
            {erreur}
          </Text>
        ) : null}

        <Bouton titre={t('app.connexion.valider')} onPress={valider} chargement={envoi} style={styles.bouton} />
        <Text style={styles.aide}>{t('app.connexion.aide')}</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = creerStyles((t) => ({
  ecran: { flex: 1, backgroundColor: t.couleurs.fond, paddingHorizontal: 24 },
  entete: { alignItems: 'center', gap: t.espaces.moyen, marginBottom: t.espaces.ample },
  cadreLogo: { backgroundColor: '#FFFFFF', borderRadius: t.rayons.md, paddingHorizontal: 14, paddingVertical: 10 },
  logo: { width: 200, height: 44 },
  nom: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.titreEcran, textTransform: t.capitales, letterSpacing: espace(t, 1.5) },
  formulaire: { gap: t.espaces.petit },
  libelle: { color: t.couleurs.lettre, fontFamily: t.polices.panneau, fontSize: t.texte.petit, textTransform: t.capitales, letterSpacing: espace(t, 1), marginTop: t.espaces.petit },
  champ: {
    minHeight: CIBLE_TACTILE,
    backgroundColor: t.couleurs.cellule,
    borderRadius: t.rayons.md,
    borderWidth: t.sombre ? 0 : 1,
    borderColor: t.couleurs.bord,
    color: t.couleurs.lettre,
    fontFamily: t.polices.texte,
    fontSize: t.texte.texte,
    paddingHorizontal: t.espaces.base,
  },
  ligneMdp: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champMdp: { flex: 1 },
  oeil: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center', backgroundColor: t.couleurs.cellule, borderRadius: t.rayons.md, borderWidth: t.sombre ? 0 : 1, borderColor: t.couleurs.bord },
  erreur: { color: t.couleurs.annule, fontFamily: t.polices.texte, fontSize: t.texte.petit, marginTop: t.espaces.petit },
  bouton: { marginTop: t.espaces.large },
  aide: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, marginTop: t.espaces.base, lineHeight: 20 },
}));
