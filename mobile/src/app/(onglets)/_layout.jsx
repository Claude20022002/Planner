import { Redirect, Tabs, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthContext';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import { melanger } from '../../../../shared/couleurs.js';
import { espace, useTheme } from '../../theme';
import { HAUTEUR_ONGLETS } from '../../verre/Verre';
import IconeVivante from '../../ui/IconeVivante';

/**
 * Cinq onglets : Tableau · Semaine · Scanner · Bibliothèque · Compte. Le scan est au milieu, sous
 * le pouce : c'est par lui que l'étudiant pointe et qu'il rejoint un quiz, comme sur Wooclap
 * (décision du 11 octobre 2026). L'onglet pose l'écran /scanner par-dessus les onglets.
 * Pas d'onglet Activités (décision du 21 octobre 2026, R-10) : un quiz ou un jeu se rejoint par le
 * scanner. La page jeux.jsx reste joignable par une notification de quiz.
 * Étude du style (§ 5.3) : une icône Lucide par onglet ; l'onglet actif en couleur d'action (école ou
 * charte), sur une pilule pâle, avec un petit rebond quand on le choisit ; les autres atténués. Fond
 * plein, sans verre (question 5 de l'étude) ; chaque onglet garde sa marge (useMargeOnglets).
 */
const ICONES = { index: 'tableau', semaine: 'semaine', scan: 'scanner', bibliotheque: 'bibliotheque', compte: 'compte' };

export default function Onglets() {
  const { t } = useTranslation();
  const { etat } = useAuth();
  const theme = useTheme();
  const { couleurs, polices } = theme;
  const actif = couleurs.accent;
  const pilule = melanger(couleurs.cadre, actif, theme.sombre ? 0.22 : 0.12);
  const marges = useSafeAreaInsets();
  const router = useRouter();
  if (etat === 'chargement') return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  if (etat !== 'connecte') return <Redirect href="/connexion" />;

  const options = (nom, titre) => ({
    title: titre,
    tabBarIcon: ({ color, focused }) => (
      <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? pilule : 'transparent' }}>
        <IconeVivante nom={ICONES[nom]} animation="rebond" declencheur={focused} taille={22} couleur={color} epaisseur={focused ? 2.25 : 2} />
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
            backgroundColor: couleurs.cadre,
            borderTopColor: couleurs.bordCadre,
            borderTopWidth: StyleSheet.hairlineWidth,
            elevation: 0,
            height: HAUTEUR_ONGLETS + marges.bottom,
            paddingBottom: marges.bottom,
          },
          // 11 px, sous l'échelle : « Bibliothèque » tient en entier sur un téléphone de 412 dp
          tabBarLabelStyle: { fontFamily: polices.panneau, fontSize: 11, marginTop: 2, textTransform: theme.capitales, letterSpacing: espace(theme, 0.8) },
          tabBarItemStyle: { minHeight: 48 },
        }}
      >
        <Tabs.Screen name="index" options={options('index', t('app.onglets.tableau'))} />
        <Tabs.Screen name="semaine" options={options('semaine', t('app.onglets.semaine'))} />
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
        {/* Sans onglet (href nul) : la page reste joignable par une notification de quiz */}
        <Tabs.Screen name="jeux" options={{ href: null }} />
        <Tabs.Screen name="bibliotheque" options={options('bibliotheque', t('app.onglets.bibliotheque'))} />
        <Tabs.Screen name="compte" options={options('compte', t('app.onglets.compte'))} />
      </Tabs>
      {/* Premier lancement : proposer les alertes des changements (R-11) */}
      <PropositionAlertes />
    </>
  );
}
