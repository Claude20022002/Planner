import { useEffect } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import Clock from 'lucide-react-native/icons/clock';
import UserRound from 'lucide-react-native/icons/user-round';
import { useAuth } from '../../auth/AuthContext';
import { origine } from '../../config';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import { useTheme } from '../../theme';
import { prechargerSemaines } from '../../semaine/prechargement';
import '../../a/textes';
import { actualiserRappels, annulerRappels } from '../../a/rappelsTelephone';
import { ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from '../../a/style';

/**
 * Trois onglets de la version A (plan mob-version-a.md, § 4.1 et question 17) : Maintenant, Mes
 * cours, Moi. Barre à fond plein (UIX-10h), sur la surface du thème, sans bordure ni verre : le
 * contenu s'arrête au-dessus d'elle. Chaque onglet a son icône Lucide et son libellé (RI-05) ;
 * l'onglet actif porte son icône sur une pilule d'accent atténué et son libellé en accent : la
 * forme le dit autant que la couleur (RI-20), et le lecteur d'écran l'annonce « sélectionné ».
 * Texte agrandi : le libellé suit le téléphone jusqu'à 150 %, puis se resserre pour tenir en entier
 * dans son tiers de largeur (rendu à 200 % du 10 déc. : « Mainten… » coupé) ; le lecteur d'écran
 * lit toujours le nom entier.
 * Pas d'onglet Semaine (la semaine est dans Maintenant, question 6) ni Scanner (bouton de
 * l'en-tête et action de la carte du moment, question 7). Réglages et Bibliothèque sont des pages
 * de la pile, ouvertes depuis Moi.
 */
const ICONES = { index: Clock, cours: BookOpen, moi: UserRound };

function IconeOnglet({ nom, focused, color }) {
  const { palette } = useStyleA();
  const taille = useTailleIcone(TAILLES.petit);
  const Icone = ICONES[nom];
  return (
    <View style={[styles.pastille, { backgroundColor: focused ? palette.fondMoment : 'transparent' }]}>
      <Icone size={taille} color={color} />
    </View>
  );
}

function LibelleOnglet({ children, color }) {
  const { polices } = useTheme();
  return (
    <Text style={[styles.libelle, { color, fontFamily: polices.texteGras }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={1.5}>
      {children}
    </Text>
  );
}

export default function Onglets() {
  const { t } = useTranslation();
  const { etat } = useAuth();
  const { palette } = useStyleA();

  // MOB-06 : précharger les semaines à l'ouverture, puis au retour au premier plan ; de même,
  // reprogrammer les rappels avant chaque cours (A27), annulés dès que la session se ferme
  useEffect(() => {
    if (etat === 'chargement') return undefined;
    if (etat !== 'connecte') {
      annulerRappels().catch(() => {});
      return undefined;
    }
    prechargerSemaines({ forcer: true });
    actualiserRappels(t).catch(() => {});
    const abonnement = AppState.addEventListener('change', (prochain) => {
      if (prochain !== 'active') return;
      prechargerSemaines();
      actualiserRappels(t).catch(() => {});
    });
    return () => abonnement.remove();
  }, [etat, t]);

  if (etat === 'chargement') return <View style={{ flex: 1, backgroundColor: palette.fond }} />;
  // Mot de passe provisoire : rien d'autre tant qu'il n'est pas changé (MOB-11)
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;
  // Sans adresse d'école, son écran d'abord (MOB-07)
  if (etat !== 'connecte') return <Redirect href={origine() ? '/connexion' : '/installation'} />;

  const options = (nom, titre) => ({
    title: titre,
    tabBarIcon: (props) => <IconeOnglet nom={nom} {...props} />,
    tabBarLabel: (props) => <LibelleOnglet {...props} />,
    tabBarAccessibilityLabel: titre,
  });

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: palette.accent,
          tabBarInactiveTintColor: palette.texteAttenue,
          tabBarStyle: { backgroundColor: palette.surface, borderTopWidth: 0, elevation: 0, shadowOpacity: 0 },
          tabBarItemStyle: { minHeight: 48 },
        }}
      >
        <Tabs.Screen name="index" options={options('index', t('a.onglets.maintenant'))} />
        <Tabs.Screen name="cours" options={options('cours', t('a.onglets.cours'))} />
        <Tabs.Screen name="moi" options={options('moi', t('a.onglets.moi'))} />
      </Tabs>
      {/* Premier lancement : proposer les alertes des changements (R-11) */}
      <PropositionAlertes />
    </>
  );
}

const styles = StyleSheet.create({
  // Pilule derrière l'icône de l'onglet actif (UIX-10h : choix en pilule)
  libelle: { fontSize: TAILLES.petit, textAlign: 'center', paddingHorizontal: ESPACE.xs },
  pastille: { borderRadius: RAYON.pilule, paddingHorizontal: ESPACE.m, paddingVertical: ESPACE.xs / 2, alignItems: 'center', justifyContent: 'center' },
});
