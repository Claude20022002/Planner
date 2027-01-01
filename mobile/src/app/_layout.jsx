// Classes de NativeWind (avenant 2, réponse 22)
import '../../global.css';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import * as Network from 'expo-network';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Notifications } from '../notifications';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import FournisseurUi from '../ui/FournisseurUi';
import { restaurerHaptique } from '../ui/haptique';
import { restaurerReglagePieces } from '../ui/reglagePieces';
// Initialise les traductions au chargement du module
import { nommerEcole, restaurerLangue } from '../i18n';
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { GardeSession } from '../auth/garde';
import VoileDeconnexion from '../auth/VoileDeconnexion';
import { poserChemin, relireNonLues, viderNonLues } from '../alertes/compteNonLues';
import { poserNombreIcone } from '../push';
import { restaurerTheme, ThemeProvider, useTheme } from '../theme';
import IntroPlanner from '../intro/IntroPlanner';
import { adresseLogo, chargerIdentite, identiteEcole, nomOuverture } from '../ecole';
import { lireInstallation } from '../installation';
import { ECRANS_EN_FONDU, OPTIONS_FONDU, OPTIONS_PILE } from '../navigation/transitions';
import { appliquerMarque } from '../marque';
import { ecranDeNotification } from '../alertes/notification';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Racine() {
  const router = useRouter();
  const [langueChargee, setLangueChargee] = useState(false);
  const [ecoleChargee, setEcoleChargee] = useState(false);
  const [preferenceTheme, setPreferenceTheme] = useState(null);
  // Inter seule, la police de la charte (UIX-10d)
  const [policesChargees] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    restaurerLangue().finally(() => setLangueChargee(true));
    restaurerTheme().then(setPreferenceTheme);
    restaurerHaptique();
    restaurerReglagePieces();
    // L'installation, puis l'école, avant le premier écran : nom dans les textes, couleurs sur les
    // thèmes. AuthProvider n'est monté qu'ensuite : la session est lue pour la bonne installation (MOB-07)
    lireInstallation()
      .catch(() => null)
      .then(() => chargerIdentite())
      .then((identite) => {
        nommerEcole(identite);
        appliquerMarque(identite);
      })
      .finally(() => setEcoleChargee(true));
  }, []);

  useEffect(() => {
    if (policesChargees && langueChargee && ecoleChargee && preferenceTheme) SplashScreen.hideAsync().catch(() => {});
  }, [policesChargees, langueChargee, ecoleChargee, preferenceTheme]);

  // Toucher une notification ouvre l'écran correspondant
  useEffect(() => {
    if (!Notifications) return undefined;
    const abonnement = Notifications.addNotificationResponseReceivedListener((reponse) => {
      ecranDeNotification(reponse).then((ecran) => router.push(ecran));
    });
    return () => abonnement.remove();
  }, [router]);

  if (!policesChargees || !langueChargee || !ecoleChargee || !preferenceTheme) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider preferenceInitiale={preferenceTheme}>
          <FournisseurUi>
            <AuthProvider>
              <Pile />
            </AuthProvider>
          </FournisseurUi>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// L'animation du logo n'est jouée qu'au lancement de l'application
let introJouee = false;

const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/** Compte des non lues : relu au premier plan, envoyé à l'ouverture d'un module, effacé à la déconnexion. */
function usePastilles() {
  const chemin = usePathname();
  const { etat, utilisateur } = useAuth();
  const id = etat === 'connecte' ? utilisateur?.id_user : null;

  useEffect(() => {
    // « chargement » : la session n'est pas encore lue, l'icône déjà posée reste.
    if (etat === 'chargement') return undefined;
    if (!id) {
      viderNonLues();
      poserNombreIcone(0);
      return undefined;
    }
    relireNonLues(id);
    const abonnement = AppState.addEventListener('change', (phase) => {
      if (phase === 'active') relireNonLues(id);
    });
    return () => abonnement.remove();
  }, [etat, id]);

  useEffect(() => {
    if (!id) return undefined;
    let vivant = true;
    Network.getNetworkStateAsync()
      .then((reseau) => vivant && poserChemin(chemin, { enLigne: !reseauCoupe(reseau) }))
      .catch(() => vivant && poserChemin(chemin, { enLigne: false }));
    return () => { vivant = false; };
  }, [chemin, id]);

  useEffect(() => {
    if (!id || typeof Notifications?.addNotificationReceivedListener !== 'function') return undefined;
    const recu = Notifications.addNotificationReceivedListener((notification) => {
      const badge = notification?.request?.content?.badge;
      if (typeof badge === 'number' && Number.isFinite(badge)) poserNombreIcone(Math.max(0, Math.trunc(badge)));
      relireNonLues(id);
    });
    return () => recu.remove();
  }, [id]);
}

/** Navigation de l'application, aux couleurs du thème choisi ; le logo Planner puis celui de l'école passent par-dessus au lancement */
function Pile() {
  usePastilles();
  const { couleurs, barreStatut, polices } = useTheme();
  const ecole = identiteEcole();
  const [intro, setIntro] = useState(!introJouee);
  const finIntro = useCallback(() => {
    introJouee = true;
    setIntro(false);
  }, []);
  return (
    <>
      <StatusBar style={intro ? 'light' : barreStatut} />
      <GardeSession>
        <Stack screenOptions={{ ...OPTIONS_PILE, contentStyle: { backgroundColor: couleurs.fond } }}>
          {/* Poussée native pour toute page de détail ; fondu pour les onglets, le scanner et les parcours de connexion (avenant 2, § 10) */}
          {ECRANS_EN_FONDU.map((nom) => (
            <Stack.Screen key={nom} name={nom} options={OPTIONS_FONDU} />
          ))}
        </Stack>
      </GardeSession>
      <VoileDeconnexion />
      {intro ? <IntroPlanner logo={adresseLogo(ecole)} nom={nomOuverture(ecole)} produit={ecole.produit} police={polices.panneauGras} onFin={finIntro} /> : null}
    </>
  );
}
