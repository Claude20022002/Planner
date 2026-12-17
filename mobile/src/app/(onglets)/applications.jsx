// Rôle : route de l'onglet « Applications » (avenant 5, § 3.1) ; elle n'affiche jamais d'écran : le toucher ouvre la feuille par-dessus l'onglet courant.
import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { ouvrirApplications } from '../../navigation/applications';

/**
 * Comme l'onglet Scanner, un onglet d'Expo Router demande une route à son nom. Si l'on arrive ici
 * quand même (lien direct), on revient à Aujourd'hui, feuille ouverte.
 */
export default function OngletApplications() {
  useEffect(() => { ouvrirApplications(); }, []);
  return <Redirect href="/" />;
}
