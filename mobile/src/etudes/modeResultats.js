// Rôle : le réglage de l'école pour les résultats (crédits ou coefficients), lu dans l'identité gardée au lancement. Aucun appel réseau.
import { identiteEcole } from '../ecole';
import { modeAffichage } from './resultatsApi';

/** La liste des semestres ne reçoit pas le marqueur du détail : elle suit la copie de GET /api/etablissement. */
export const coefficientsEcole = (identite = identiteEcole()) => modeAffichage(identite?.mode_affichage_resultats) === 'coefficients';
