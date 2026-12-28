// Rôle : pièces de formulaire communes aux écrans d'accès (mise en page en carte sobre, champs, bouton, lien, message).
import { useId, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import Nuee, { debutContenu } from '../acces/Nuee';
import { CIBLE_TACTILE, useTheme } from '../theme';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import Icone from '../ui/Icone';
import { useAnnonceIphone } from '../ui/annoncer';
import { SAISIE } from '../ui/saisie';

/**
 * Pièces communes des écrans d'accès (connexion, code, mot de passe provisoire, mot de passe
 * oublié, réinitialisation, adresse de l'école), en « carte sobre » (avenant 2 du plan, § 15) :
 * le titre ou l'en-tête de l'école au-dessus, les champs et l'action groupés dans une carte,
 * le reste (aide, adresse de l'école, « avec Planner ») en pied, sous la carte.
 * Ni capitales forcées, ni espacement de lettres, ni couleur écrite en dur.
 */

/**
 * Écran défilant qui laisse la place au clavier ; `entete` remplace le titre (école de la connexion).
 * `decor` (« adresse » ou « connexion ») pose la nuée ; absent, l'écran est celui d'aujourd'hui.
 */
export function EcranAcces({ titre, aide, entete, pied, children, decor }) {
  const { sombre } = useTheme();
  const marges = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const haut = decor ? debutContenu(decor, width, fontScale, marges.top) : marges.top + 32;
  return (
    <KeyboardAvoidingView className="flex-1 bg-fond" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style={sombre ? 'light' : 'dark'} />
      {decor ? <Nuee variante={decor} /> : null}
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: haut, paddingBottom: marges.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {entete ?? (
          <Text className="font-gras text-3xl text-lettre" accessibilityRole="header">
            {titre}
          </Text>
        )}
        {aide ? <Text className="mt-2 font-texte text-base leading-6 text-lettre-attenuee">{aide}</Text> : null}
        <View className="mt-6 gap-1 rounded-carte bg-cellule p-4">{children}</View>
        {pied}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Champ sur le fond de l'écran, pour qu'il se détache de la carte ; libellé au-dessus, aide dessous. */
const CHAMP = 'rounded-commande border bg-fond';
const bordure = (erreur) => (erreur ? 'border-annule' : 'border-bord');

/** Relie le champ à son libellé écrit : sans ce lien, TalkBack lit le texte indicatif d'un champ vide à la place de son nom (MOB-20, N1) */
const useIdLibelle = () => `libelle-${useId().replace(/[^\w-]/g, '')}`;

function Libelle({ id, texte }) {
  return <Text nativeID={id} className="mb-1 mt-3 font-moyen text-sm text-lettre-attenuee">{texte}</Text>;
}

/** Sous le champ : l'erreur prend la place de l'aide, et s'annonce (audit MOB-15, G2-2) */
function Dessous({ texte, erreur }) {
  if (erreur) return <ErreurAnnoncee classe="mt-1" compact>{erreur}</ErreurAnnoncee>;
  return texte ? <Text className="mt-1 font-texte text-sm leading-5 text-lettre-attenuee">{texte}</Text> : null;
}

export function Champ({ libelle, aide, erreur, style, ...props }) {
  const { couleurs } = useTheme();
  const idLibelle = useIdLibelle();
  return (
    <>
      <Libelle id={idLibelle} texte={libelle} />
      <TextInput
        className={`${CHAMP} ${bordure(erreur)} px-4 font-texte text-lettre`}
        style={[SAISIE, { minHeight: CIBLE_TACTILE + 4 }, style]}
        placeholderTextColor={couleurs.lettreAttenuee}
        accessibilityLabel={libelle}
        accessibilityLabelledBy={idLibelle}
        accessibilityHint={erreur || aide}
        {...props}
      />
      <Dessous texte={aide} erreur={erreur} />
    </>
  );
}

/** Mot de passe masqué ; l'œil qui l'affiche est dans le champ, à droite. */
export function ChampMotDePasse({ libelle, aide, erreur, ...props }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [visible, setVisible] = useState(false);
  const idLibelle = useIdLibelle();
  return (
    <>
      <Libelle id={idLibelle} texte={libelle} />
      <View className={`${CHAMP} ${bordure(erreur)} flex-row items-center`}>
        <TextInput
          className="flex-1 font-texte text-lettre"
          style={{ ...SAISIE, minHeight: CIBLE_TACTILE + 4, paddingStart: 16, minWidth: 0 }}
          placeholderTextColor={couleurs.lettreAttenuee}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={libelle}
          accessibilityLabelledBy={idLibelle}
          accessibilityHint={erreur || aide}
          {...props}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          style={{ width: CIBLE_TACTILE + 4, height: CIBLE_TACTILE + 4, flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="button"
          accessibilityLabel={t(visible ? 'app.connexion.masquer' : 'app.connexion.afficher')}
        >
          <Icone de={visible ? EyeOff : Eye} taille={22} couleur={couleurs.lettreAttenuee} />
        </Pressable>
      </View>
      <Dessous texte={aide} erreur={erreur} />
    </>
  );
}

/**
 * Action principale, en pilule ; `desactive` tant qu'il manque une saisie (MOB-07, champ vide). Style
 * fixe et retour d'appui d'`Appui` : le style-fonction d'un Pressable était ignoré sur téléphone
 * (NativeWind), et le bouton s'affichait en blanc sans fond, invisible (essai du 9 déc.).
 */
export function Bouton({ titre, onPress, envoi = false, desactive = false }) {
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={onPress}
      disabled={envoi || desactive}
      style={{
        marginTop: 20,
        minHeight: CIBLE_TACTILE + 8,
        borderRadius: 9999,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.accent,
        opacity: desactive ? 0.45 : envoi ? 0.8 : 1,
      }}
      accessibilityRole="button"
      accessibilityState={{ busy: envoi, disabled: desactive }}
    >
      {envoi ? (
        <ActivityIndicator color={couleurs.surAccent} accessibilityLabel={titre} />
      ) : (
        <Text className="font-demi text-lg" style={{ color: couleurs.surAccent }}>
          {titre}
        </Text>
      )}
    </Appui>
  );
}

/** Action secondaire (retour, autre chemin) : texte discret à la couleur d'action, cible tactile pleine. */
export function Lien({ titre, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ minHeight: CIBLE_TACTILE, justifyContent: 'center', alignSelf: 'center', paddingHorizontal: 8, marginTop: 4 }} accessibilityRole="link">
      <Text className="text-center font-moyen text-base text-accent">{titre}</Text>
    </Pressable>
  );
}

/** Message annoncé par le lecteur d'écran : erreur en « annule » avec une icône, ou information. */
export function Message({ texte, erreur = false }) {
  useAnnonceIphone(erreur ? '' : texte);
  if (!texte) return null;
  if (!erreur) {
    return <Text className="mt-3 font-texte text-sm leading-5 text-lettre" accessibilityLiveRegion="polite">{texte}</Text>;
  }
  return <ErreurAnnoncee classe="mt-3" compact>{texte}</ErreurAnnoncee>;
}
