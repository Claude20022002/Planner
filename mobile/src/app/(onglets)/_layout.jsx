import { Redirect, Tabs, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../auth/AuthContext';
import { roleDe } from '../../auth/regles';
import { origine } from '../../config';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import { espace, useTheme } from '../../theme';
import { HAUTEUR_ONGLETS, Verre } from '../../verre/Verre';

/**
 * Cinq onglets pour l'étudiant : Tableau · Semaine · Scanner · Bibliothèque · Compte. Le scan est au
 * milieu, sous le pouce : c'est par lui que l'étudiant pointe et qu'il rejoint un quiz, comme sur
 * Wooclap (décision du 11 octobre 2026). L'onglet pose l'écran /scanner par-dessus les onglets.
 * Pas d'onglet Activités (décision du 21 octobre 2026, R-10) : un quiz ou un jeu se rejoint par le
 * scanner. La page jeux.jsx reste joignable par une notification de quiz.
 * L'enseignant (MOB-02) n'a que Tableau · Semaine · Compte : ni Scanner, ni Bibliothèque, ni
 * Activités, qui restent à l'étudiant ; les écrans sont les mêmes.
 * Une icône par onglet ; onglet actif en couleur d'action (école ou charte), avec une barre de 2 px,
 * les autres atténués. La barre est en verre dépoli : le contenu défile dessous (chaque onglet garde
 * une marge, useMargeOnglets).
 */
const ICONES = { index: 'view-dashboard-outline', semaine: 'calendar-week', scan: 'qrcode-scan', bibliotheque: 'bookshelf', compte: 'account-circle-outline' };

export default function Onglets() {
  const { t } = useTranslation();
  const { etat, utilisateur } = useAuth();
  const theme = useTheme();
  const { couleurs, polices } = theme;
  const actif = couleurs.accent;
  const marges = useSafeAreaInsets();
  const router = useRouter();
  if (etat === 'chargement') return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  // Mot de passe provisoire : rien d'autre tant qu'il n'est pas changé (MOB-11)
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;
  // Sans adresse d'école, son écran d'abord (MOB-07)
  if (etat !== 'connecte') return <Redirect href={origine() ? '/connexion' : '/installation'} />;
  const enseignant = roleDe(utilisateur) === 'enseignant';

  const options = (nom, titre) => ({
    title: titre,
    tabBarIcon: ({ color, focused }) => (
      <View style={{ alignItems: 'center' }}>
        {/* Barre de 2 px au-dessus de l'onglet actif */}
        <View style={{ width: 28, height: 2, marginBottom: 4, borderRadius: 1, backgroundColor: focused ? actif : 'transparent' }} />
        <MaterialCommunityIcons name={ICONES[nom]} size={24} color={color} />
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
        <Tabs.Screen name="index" options={options('index', t('app.onglets.tableau'))} />
        <Tabs.Screen name="semaine" options={options('semaine', t('app.onglets.semaine'))} />
        {/* L'onglet n'affiche pas d'écran à lui : le toucher pose le scanner par-dessus les onglets, sans
            changer d'onglet. Le bouton Fermer et le retour d'Android ramènent ainsi à l'onglet d'où l'on vient.
            Absent chez l'enseignant (MOB-02) : le scan reste aux étudiants. */}
        <Tabs.Screen
          name="scan"
          options={enseignant ? { href: null } : options('scan', t('app.onglets.scanner'))}
          listeners={{
            tabPress: (evenement) => {
              evenement.preventDefault();
              router.push('/scanner');
            },
          }}
        />
        {/* Sans onglet (href nul) : la page reste joignable par une notification de quiz */}
        <Tabs.Screen name="jeux" options={{ href: null }} />
        {/* Bibliothèque : bloc étudiant ; l'enseignant n'y a pas droit pour le pilote (D3) */}
        <Tabs.Screen
          name="bibliotheque"
          options={enseignant ? { href: null } : options('bibliotheque', t('app.onglets.bibliotheque'))}
        />
        <Tabs.Screen name="compte" options={options('compte', t('app.onglets.compte'))} />
      </Tabs>
      {/* Premier lancement : proposer les alertes des changements (R-11) */}
      <PropositionAlertes />
    </>
  );
}
