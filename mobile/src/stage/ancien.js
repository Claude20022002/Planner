// Rôle : préparer une fiche d'ancien. Hors connexion, rien ne part. Aucun identifiant de compte.
import { SITUATIONS, verifierAncien } from '../../../shared/anciens.js';
import { releverMotifs } from '../formulaire/motifs';

export { SITUATIONS };

/** Réseau coupé ou injoignable. Inconnu : l'appel peut partir. */
export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

const corpsDe = (champs) => ({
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

// Par motif : le champ de l'écran, et une valeur acceptée pour lire les erreurs suivantes
const CHAMPS = { filiere: 'id_filiere', niveau: 'niveau_atteint', lien: 'lien_externe', consentement: 'consent' };
const VALIDES = {
  promotion: { promotion: 2000 },
  filiere: { id_filiere: null },
  niveau: { niveau_atteint: '' },
  situation: { situation: SITUATIONS[0] },
  entreprise: { entreprise: '' },
  ville: { ville: '' },
  secteur: { secteur: '' },
  presentation: { presentation: '' },
  lien: { lien_externe: '' },
  consentement: { consent: true },
};

/** { champ de l'écran : clé de app.anciens.champs } ; vide si la fiche peut partir */
export const erreursFiche = (champs) => Object.fromEntries(releverMotifs(verifierAncien, corpsDe(champs), VALIDES).map((motif) => [CHAMPS[motif] ?? motif, motif]));

/**
 * Contrôle partagé avec le site, puis le réseau. Le consentement repart avec la fiche :
 * le serveur le relit, et il n'est pas dans la fiche nettoyée.
 */
export const preparerFiche = (champs, etat) => {
  const { motif, fiche } = verifierAncien(corpsDe(champs));
  if (motif) return { envoi: false, cle: motif };
  if (reseauCoupe(etat)) return { envoi: false, cle: 'horsLigne' };
  return { envoi: true, corps: { ...fiche, consent: true } };
};

/** Erreur d'API après un appel qui a quitté le téléphone. */
export const cleEchecAncien = (erreur) => (erreur?.code === 'RESEAU' || erreur?.statut === 0 ? 'horsLigne' : 'erreur');

/** Un lien s'ouvre seulement en https. */
export const lienOuvrable = (lien) => (typeof lien === 'string' && lien.startsWith('https://') ? lien : '');
