// Rôle : envoi automatique des lots scellés (MOB-08, plan § 4) : au démarrage avec une session
// valide, au retour au premier plan et au retour du réseau, un seul branchement pour toute l'application.
import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Network from 'expo-network';
import { useAuth } from '../../auth/AuthContext';
import { synchroniser } from './file';

const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Relance `synchroniser(compte)` quand la session est valide (`connecte`). Le serveur relit la
 * session et les droits à chaque envoi ; un refus ou une panne laisse le lot en attente pour la
 * relance suivante. Un envoi déjà en cours n'est jamais doublé : la demande attend son terme.
 */
export default function useEnvoiAutomatique() {
  const { etat, compte } = useAuth();
  const actif = etat === 'connecte' && Boolean(compte);

  useEffect(() => {
    if (!actif) return undefined;
    let vivant = true;
    let enCours = false;
    let aRelancer = false;
    const relancer = () => {
      if (!vivant) return;
      if (enCours) {
        aRelancer = true;
        return;
      }
      enCours = true;
      Promise.resolve()
        .then(() => synchroniser(compte))
        .catch(() => {})
        .finally(() => {
          enCours = false;
          if (aRelancer && vivant) {
            aRelancer = false;
            relancer();
          }
        });
    };
    relancer();
    const arretApp = AppState.addEventListener('change', (phase) => {
      if (phase === 'active') relancer();
    });
    let enLigne = null;
    const arretReseau = typeof Network.addNetworkStateListener === 'function'
      ? Network.addNetworkStateListener((reseau) => {
          const maintenant = !reseauCoupe(reseau);
          if (maintenant && enLigne === false) relancer();
          enLigne = maintenant;
        })
      : null;
    return () => {
      vivant = false;
      arretApp?.remove?.();
      arretReseau?.remove?.();
    };
  }, [actif, compte]);
}
