// Rôle : préparer une convention avant l'envoi. Hors connexion, rien ne part.
import { estModifiable, verifierConvention } from '../../../shared/conventionsStage.js';

/** Réseau coupé ou injoignable. Inconnu : l'appel peut partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Contrôle partagé avec le site, puis le réseau. `envoi` faux : pas de corps, pas d'appel.
 */
export const preparerConvention = (champs, etat) => {
  const { motif, convention, tuteur } = verifierConvention(champs ?? {});
  if (motif) return { envoi: false, cle: motif };
  if (reseauCoupe(etat)) return { envoi: false, cle: 'horsLigne' };
  return { envoi: true, corps: { ...convention, tuteur } };
};

/** Brouillon : modifier, déposer, supprimer. Refusée : modifier et supprimer. Déposée ou signée : lecture. */
export const actionsConvention = (statut) => ({
  modifier: estModifiable(statut),
  deposer: statut === 'brouillon',
  supprimer: estModifiable(statut),
});

/** Erreur d'API après un appel qui a quitté le téléphone. */
export const cleEchecConvention = (erreur) => (erreur?.code === 'RESEAU' || erreur?.statut === 0 ? 'horsLigne' : 'erreur');

/** « 2026-09-01 au 2026-12-01 ». `au` vient de la langue de l'écran. */
export const textePeriode = (debut, fin, au) => (debut && fin ? `${debut} ${au} ${fin}` : debut || fin || '');
