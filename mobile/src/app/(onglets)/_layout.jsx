import { createElement, useEffect } from 'react';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { AppState, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Compass from 'lucide-react-native/icons/compass';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Sun from 'lucide-react-native/icons/sun';
import { useAuth } from '../../auth/AuthContext';
import { origine } from '../../config';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import { espace, useTheme } from '../../theme';
import { HAUTEUR_ONGLETS, Verre } from '../../verre/Verre';
import { prechargerSemaines } from '../../semaine/prechargement';

/**
 * Cinq onglets, rangés par fréquence d'usage (avenant 2, § 3, validé le 9 déc.) :
 * Aujourd'hui · Planning · Scanner · Études · Ressources. Le scan reste au milieu, sous le pouce :
 * il pointe la présence et rejoint un quiz ou un jeu (décisions du 11 et du 21 octobre 2026).
 * L'onglet pose l'écran /scanner par-dessus les onglets. Le compte quitte la barre pour l'avatar
 * en haut de chaque onglet ; la bibliothèque et les jeux passent dans Ressources (href nul : leurs
 * pages restent joignables par un lien ou une notification).
 * Icônes Lucide (UIX-10h) ; onglet actif en couleur d'action avec une barre de 2 px. Aucun mouvement
 * au changement d'onglet (geste répété : avenant 2, § 5). Barre en verre dépoli, contenu dessous.
 */
const ICONES = { index: Sun, semaine: CalendarDays, scan: ScanLine, etudes: GraduationCap, ressources: Compass };

export default function Onglets() {
  const { t } = useTranslation();
  const { etat } = useAuth();
  const theme = useTheme();
  const { couleurs, polices } = theme;
  const actif = couleurs.accent;
  const marges = useSafeAreaInsets();
  const router = useRouter();

  // MOB-06 : précharger les semaines à l'ouverture, puis au retour au premier plan
  useEffect(() => {
    if (etat !== 'connecte') return undefined;
    prechargerSemaines({ forcer: true });
    const abonnement = AppState.addEventListener('change', (prochain) => {
      if (prochain === 'active') prechargerSemaines();
    });
    return () => abonnement.remove();
  }, [etat]);

  if (etat === 'chargement') return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  // Mot de passe provisoire : rien d'autre tant qu'il n'est pas changé (MOB-11)
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;
  // Sans adresse d'école, son écran d'abord (MOB-07)
  if (etat !== 'connecte') return <Redirect href={origine() ? '/connexion' : '/installation'} />;

  const options = (nom, titre) => ({
    title: titre,
    tabBarIcon: ({ color, focused }) => (
      <View style={{ alignItems: 'center' }}>
        {/* Barre de 2 px au-dessus de l'onglet actif */}
        <View style={{ width: 28, height: 2, marginBottom: 4, borderRadius: 1, backgroundColor: focused ? actif : 'transparent' }} />
        {createElement(ICONES[nom], { size: 24, color, strokeWidth: focused ? 2.25 : 2 })}
      </View>
    ),
    tabBarAccessibilityLabel: titre,
  });

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: actif,
          tabBarInactiveTintColor: couleurs.lettreAttenuee,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopColor: theme.verre.bord,
            borderTopWidth: StyleSheet.hairlineWidth,
            elevation: 0,
            height: HAUTEUR_ONGLETS + marges.bottom,
            paddingBottom: marges.bottom,
          },
          tabBarBackground: () => <Verre style={StyleSheet.absoluteFill} opacite={0.62} />,
          tabBarLabelStyle: { fontFamily: polices.panneau, fontSize: 11, textTransform: theme.capitales, letterSpacing: espace(theme, 0.8) },
          tabBarItemStyle: { minHeight: 48 },
        }}
      >
        <Tabs.Screen name="index" options={options('index', t('app.onglets.aujourdhui'))} />
        <Tabs.Screen name="semaine" options={options('semaine', t('app.onglets.planning'))} />
        {/* L'onglet n'affiche pas d'écran à lui : le toucher pose le scanner par-dessus les onglets, sans
            changer d'onglet. Le bouton Fermer et le retour d'Android ramènent ainsi à l'onglet d'où l'on vient. */}
        <Tabs.Screen
          name="scan"
          options={options('scan', t('app.onglets.scanner'))}
          listeners={{
            tabPress: (evenement) => {
              evenement.preventDefault();
              router.push('/scanner');
            },
          }}
        />
        <Tabs.Screen name="etudes" options={options('etudes', t('app.onglets.etudes'))} />
        <Tabs.Screen name="ressources" options={options('ressources', t('app.onglets.ressources'))} />
        {/* Sans onglet (href nul) : joignables depuis Ressources, l'avatar ou une notification */}
        <Tabs.Screen name="bibliotheque" options={{ href: null }} />
        <Tabs.Screen name="jeux" options={{ href: null }} />
        <Tabs.Screen name="compte" options={{ href: null }} />
      </Tabs>
      {/* Premier lancement : proposer les alertes des changements (R-11) */}
      <PropositionAlertes />
    </>
  );
}
