import { useEffect } from 'react';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { AppState, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthContext';
import { poserRoleDuCompte } from '../../api/donnees';
import { origine } from '../../config';
import PropositionAlertes from '../../alertes/PropositionAlertes';
import BarreOnglets from '../../navigation/BarreOnglets';
import FeuilleApplications from '../../navigation/FeuilleApplications';
import { animationOnglets } from '../../navigation/barre';
import { ouvrirApplications } from '../../navigation/applications';
import { useTheme } from '../../theme';
import { prechargerSemaines } from '../../semaine/prechargement';

/**
 * Cinq entrées (avenant 5, § 3.1, chef, 13 déc.) : Aujourd'hui · Planning · Scanner · Applications · Compte.
 * Le scan reste au milieu, sous le pouce : il pointe la présence et rejoint un quiz ou un jeu (décisions
 * du 11 et du 21 octobre 2026) ; l'onglet pose l'écran /scanner par-dessus les onglets. Applications
 * ouvre une feuille par-dessus l'onglet courant, comme Outlook : Études et Ressources y sont rangées.
 * Le compte est un onglet ; la bibliothèque et les jeux sont des pages de la pile.
 * La barre est une pilule flottante en verre (§ 10, validé le 9 déc.) : voir navigation/BarreOnglets.jsx.
 * Au changement d'onglet, l'écran se décale légèrement et la pastille glisse (chef, 9 déc. : « une
 * animation fluide »), sauf si le téléphone demande moins de mouvement.
 *
 * L'enseignant (MOB-02, MOB-16 lot 1a) garde sa journée, sa semaine, Applications et son compte : le scan
 * reste un écran étudiant, et les routes demeurent déclarées pour ne pas casser les liens reçus.
 */
export default function Onglets() {
  const { t } = useTranslation();
  const { etat, role: roleSession } = useAuth();
  const { couleurs } = useTheme();
  const router = useRouter();
  const reduire = useReducedMotion();
  // Hors réseau au démarrage, le rôle gardé de la dernière connexion (sinon l'enseignant retomberait étudiant)
  const role = roleSession ?? 'etudiant';
  const enseignant = role === 'enseignant';
  // Posé pendant le rendu : les écrans enfants lisent le rôle de leur première requête
  poserRoleDuCompte(role);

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
      <Tabs screenOptions={{ headerShown: false, animation: animationOnglets(reduire) }} tabBar={(props) => <BarreOnglets {...props} role={role} />}>
        <Tabs.Screen name="index" options={{ title: t('app.onglets.aujourdhui') }} />
        <Tabs.Screen name="semaine" options={{ title: t('app.onglets.planning') }} />
        {/* L'onglet n'affiche pas d'écran à lui : le toucher pose le scanner par-dessus les onglets, sans
            changer d'onglet. Le bouton Fermer et le retour d'Android ramènent ainsi à l'onglet d'où l'on vient. */}
        {enseignant ? null : (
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
        )}
        {/* Même principe : la feuille s'ouvre sur l'onglet courant, la fermer y ramène. L'enseignant l'a
            aussi (MOB-16, lot 1a) : sa feuille montre ses classes. */}
        <Tabs.Screen
          name="applications"
          options={{ title: t('app.onglets.applications') }}
          listeners={{
            tabPress: (evenement) => {
              evenement.preventDefault();
              ouvrirApplications();
            },
          }}
        />
        <Tabs.Screen name="compte" options={{ title: t('app.onglets.compte') }} />
      </Tabs>
      {/* Feuille Applications, par-dessus l'onglet courant (avenant 5, § 3.2) : Études et Ressources pour
          l'étudiant, Classes pour l'enseignant (MOB-16, lot 1a) */}
      <FeuilleApplications role={role} />
      {/* Premier lancement : proposer les alertes des changements (R-11) */}
      <PropositionAlertes />
    </>
  );
}
