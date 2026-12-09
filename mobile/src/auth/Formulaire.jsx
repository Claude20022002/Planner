// Rôle : pièces de formulaire communes aux écrans d'accès (mise en page, champs, bouton, lien, message).
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/**
 * Pièces communes des écrans d'accès (connexion, code, mot de passe provisoire, mot de passe
 * oublié, réinitialisation) : même sol, mêmes champs et même bouton que le panneau de connexion.
 */

/** Écran défilant qui laisse la place au clavier ; `entete` remplace le titre (logo de la connexion). */
export function EcranAcces({ titre, aide, entete, pied, children }) {
  const { sombre } = useTheme();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.ecran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style={sombre ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: marges.top + 32, paddingBottom: marges.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        {entete ?? (
          <Text style={styles.titre} accessibilityRole="header">
            {titre}
          </Text>
        )}
        {aide ? <Text style={styles.aide}>{aide}</Text> : null}
        <View style={styles.formulaire}>{children}</View>
        {pied}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Champ({ libelle, aide, style, ...props }) {
  const { couleurs } = useTheme();
  const styles = useStyles();
  return (
    <>
      <Text style={styles.libelle}>{libelle}</Text>
      <TextInput style={[styles.champ, style]} placeholderTextColor={couleurs.lettreAttenuee} accessibilityLabel={libelle} {...props} />
      {aide ? <Text style={styles.aideChamp}>{aide}</Text> : null}
    </>
  );
}

/** Mot de passe masqué, avec le bouton qui l'affiche. */
export function ChampMotDePasse({ libelle, aide, ...props }) {
  const { t } = useTranslation();
  const styles = useStyles();
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Text style={styles.libelle}>{libelle}</Text>
      <View style={styles.ligneMdp}>
        <TextInput style={[styles.champ, styles.champMdp]} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} accessibilityLabel={libelle} {...props} />
        <Pressable onPress={() => setVisible((v) => !v)} style={styles.oeil} accessibilityRole="button" accessibilityLabel={t(visible ? 'app.connexion.masquer' : 'app.connexion.afficher')}>
          <Icone de={visible ? EyeOff : Eye} taille={22} />
        </Pressable>
      </View>
      {aide ? <Text style={styles.aideChamp}>{aide}</Text> : null}
    </>
  );
}

/**
 * Action principale ; `desactive` tant qu'il manque une saisie (MOB-07, champ vide). Style fixe et
 * retour d'appui d'`Appui` : le style-fonction d'un Pressable était ignoré sur téléphone (NativeWind),
 * et le bouton s'affichait en blanc sans fond, invisible (essai du 9 déc.).
 */
export function Bouton({ titre, onPress, envoi = false, desactive = false }) {
  const { couleurs } = useTheme();
  const styles = useStyles();
  return (
    <Appui onPress={onPress} disabled={envoi || desactive} style={[styles.bouton, envoi && styles.boutonPresse, desactive && styles.boutonDesactive]} accessibilityRole="button" accessibilityState={{ busy: envoi, disabled: desactive }}>
      {envoi ? <ActivityIndicator color={couleurs.surAccent} accessibilityLabel={titre} /> : <Text style={styles.boutonTexte}>{titre}</Text>}
    </Appui>
  );
}

/** Action secondaire (retour, autre chemin) : texte souligné, cible tactile pleine. */
export function Lien({ titre, onPress }) {
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} style={styles.lien} accessibilityRole="link">
      <Text style={styles.lienTexte}>{titre}</Text>
    </Pressable>
  );
}

/** Message annoncé par le lecteur d'écran : erreur (rouge) ou information. */
export function Message({ texte, erreur = false }) {
  const styles = useStyles();
  if (!texte) return null;
  return (
    <Text style={erreur ? styles.erreur : styles.info} accessibilityLiveRegion="polite">
      {texte}
    </Text>
  );
}

// Boutons en pilule (style UIX-10h) ; les champs gardent le rayon de commande de la charte
const PILULE = 999;

const useStyles = creerStyles((t) => ({
  ecran: { flex: 1, backgroundColor: t.couleurs.fond },
  contenu: { paddingHorizontal: 24 },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 26, textTransform: t.capitales, letterSpacing: espace(t, 1.2), marginBottom: 8 },
  aide: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 15, lineHeight: 21, marginBottom: 8 },
  formulaire: { gap: 8 },
  libelle: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.panneau, fontSize: 14, textTransform: t.capitales, letterSpacing: espace(t, 1), marginTop: 8 },
  champ: {
    minHeight: CIBLE_TACTILE,
    backgroundColor: t.couleurs.cellule,
    borderRadius: t.rayons.sm,
    borderWidth: t.sombre ? 0 : 1,
    borderColor: t.couleurs.bord,
    color: t.couleurs.lettre,
    fontFamily: t.polices.texte,
    fontSize: 16,
    paddingHorizontal: 14,
  },
  aideChamp: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, lineHeight: 18 },
  ligneMdp: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champMdp: { flex: 1 },
  oeil: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center', backgroundColor: t.couleurs.cellule, borderRadius: t.rayons.sm, borderWidth: t.sombre ? 0 : 1, borderColor: t.couleurs.bord },
  erreur: { color: t.couleurs.annule, fontFamily: t.polices.texte, fontSize: 14, marginTop: 8, lineHeight: 20 },
  info: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 14, marginTop: 8, lineHeight: 20 },
  bouton: { marginTop: 20, minHeight: CIBLE_TACTILE + 4, backgroundColor: t.couleurs.accent, borderRadius: PILULE, alignItems: 'center', justifyContent: 'center' },
  boutonPresse: { opacity: 0.8 },
  boutonDesactive: { opacity: 0.45 },
  boutonTexte: { color: t.couleurs.surAccent, fontFamily: t.polices.panneauGras, fontSize: 18, textTransform: t.capitales, letterSpacing: espace(t, 1.2) },
  lien: { minHeight: CIBLE_TACTILE, justifyContent: 'center', alignSelf: 'center', marginTop: 8 },
  lienTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 15, textDecorationLine: 'underline' },
}));
