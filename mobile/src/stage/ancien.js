// Rôle : préparer une fiche d'ancien. Hors connexion, rien ne part. Aucun identifiant de compte.
import { SITUATIONS, verifierAncien } from '../../../shared/anciens.js';

export { SITUATIONS };

/** Réseau coupé ou injoignable. Inconnu : l'appel peut partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

/**
 * Contrôle partagé avec le site, puis le réseau. Le consentement repart avec la fiche :
 * le serveur le relit, et il n'est pas dans la fiche nettoyée.
 */
export const preparerFiche = (champs, etat) => {
  const { motif, fiche } = verifierAncien({
    promotion: champs?.promotion,
    id_filiere: champs?.id_filiere || null,
    niveau_atteint: champs?.niveau_atteint,
    situation: champs?.situation,
    entreprise: champs?.entreprise,
    ville: champs?.ville,
    secteur: champs?.secteur,
    presentation: champs?.presentation,
    lien_externe: champs?.lien_externe,
    nom_complet: Boolean(champs?.nom_complet),
    consent: champs?.consent,
  });
  if (motif) return { envoi: false, cle: motif };
  if (reseauCoupe(etat)) return { envoi: false, cle: 'horsLigne' };
  return { envoi: true, corps: { ...fiche, consent: true } };
};

/** Erreur d'API après un appel qui a quitté le téléphone. */
export const cleEchecAncien = (erreur) => (erreur?.code === 'RESEAU' || erreur?.statut === 0 ? 'horsLigne' : 'erreur');

/** Un lien s'ouvre seulement en https. */
export const lienOuvrable = (lien) => (typeof lien === 'string' && lien.startsWith('https://') ? lien : '');
