import { useEffect } from 'react';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { AppState, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthContext';
import { origine } from '../../config';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import BarreOnglets from '../../navigation/BarreOnglets';
import { animationOnglets } from '../../navigation/barre';
import { useTheme } from '../../theme';
import { prechargerSemaines } from '../../semaine/prechargement';

/**
 * Cinq onglets, rangés par fréquence d'usage (avenant 2, § 3, validé le 9 déc.) :
 * Aujourd'hui · Planning · Scanner · Études · Ressources. Le scan reste au milieu, sous le pouce :
 * il pointe la présence et rejoint un quiz ou un jeu (décisions du 11 et du 21 octobre 2026).
 * L'onglet pose l'écran /scanner par-dessus les onglets. Le compte quitte la barre pour l'avatar
 * en haut de chaque onglet ; la bibliothèque et les jeux passent dans Ressources (href nul : leurs
 * pages restent joignables par un lien ou une notification).
 * La barre est une pilule flottante en verre (§ 10, validé le 9 déc.) : voir navigation/BarreOnglets.jsx.
 * Au changement d'onglet, l'écran se décale légèrement et la pastille glisse (chef, 9 déc. : « une
 * animation fluide »), sauf si le téléphone demande moins de mouvement.
 */
export default function Onglets() {
  const { t } = useTranslation();
  const { etat } = useAuth();
  const { couleurs } = useTheme();
  const router = useRouter();
  const reduire = useReducedMotion();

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

  return (
    <>
      <Tabs screenOptions={{ headerShown: false, animation: animationOnglets(reduire) }} tabBar={(props) => <BarreOnglets {...props} />}>
        <Tabs.Screen name="index" options={{ title: t('app.onglets.aujourdhui') }} />
        <Tabs.Screen name="semaine" options={{ title: t('app.onglets.planning') }} />
        {/* L'onglet n'affiche pas d'écran à lui : le toucher pose le scanner par-dessus les onglets, sans
            changer d'onglet. Le bouton Fermer et le retour d'Android ramènent ainsi à l'onglet d'où l'on vient. */}
        <Tabs.Screen
          name="scan"
          options={{ title: t('app.onglets.scanner') }}
          listeners={{
            tabPress: (evenement) => {
              evenement.preventDefault();
              router.push('/scanner');
            },
          }}
        />
        <Tabs.Screen name="etudes" options={{ title: t('app.onglets.etudes') }} />
        <Tabs.Screen name="ressources" options={{ title: t('app.onglets.ressources') }} />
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
