// Rôle : préparer le dépôt d'une idée. Hors connexion, rien ne part.
import { verifierIdee } from '../../../shared/avisStage.js';
import { releverMotifs } from '../formulaire/motifs';

// Par motif, une valeur acceptée : elle laisse lire les erreurs suivantes
const VALIDES = {
  titre: { titre: 'x'.repeat(5) },
  description: { description: 'x'.repeat(30) },
  niveau: { niveau: '' },
  semaines: { semaines: '' },
  difficulte: { difficulte: '' },
};

/** Tous les champs à corriger, dans l'ordre du formulaire */
export const motifsIdee = (champs) => releverMotifs(verifierIdee, champs ?? {}, VALIDES);

/** Réseau coupé ou injoignable. Inconnu (`null`) : l'appel peut partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Contrôle partagé avec le site, puis le réseau. `envoi` faux : le corps n'existe pas,
 * l'appel ne se fait pas. `cle` est un motif de champ, ou `horsLigne`.
 */
export const preparerDepot = (champs, etat) => {
  const { motif, idee } = verifierIdee(champs ?? {});
  if (motif) return { envoi: false, cle: motif };
  if (reseauCoupe(etat)) return { envoi: false, cle: 'horsLigne' };
  const id = Number(champs?.id_filiere);
  return {
    envoi: true,
    corps: { ...idee, id_filiere: Number.isInteger(id) && id > 0 ? id : null },
  };
};

/** Erreur d'API après un envoi qui a quitté le téléphone. */
export const cleEchecIdee = (erreur, action = 'depot') => {
  const horsLigne = erreur?.code === 'RESEAU' || erreur?.statut === 0;
  if (action === 'retrait') return horsLigne ? 'retraitHorsLigne' : 'retrait';
  return horsLigne ? 'horsLigne' : 'erreur';
};
