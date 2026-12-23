// Rôle : préparer un retour de stage avant l'envoi : le contrôle du serveur, rejoué champ par champ.
import { verifierAvis } from '../../../shared/avisStage.js';
import { releverMotifs } from '../formulaire/motifs';

// Par motif : le champ de l'écran, et une valeur acceptée pour lire les erreurs suivantes
const CHAMPS = { entreprise: 'company_name', ville: 'company_city', poste: 'position', description: 'description', note: 'rating', consentement: 'consent' };
const VALIDES = {
  entreprise: { company_name: 'xx' },
  ville: { company_city: '' },
  poste: { position: '' },
  description: { description: 'x'.repeat(20) },
  note: { rating: 1 },
  consentement: { consent: true },
};

/** { champ de l'écran : clé de app.stage.champs } ; vide si le retour peut partir */
export const erreursAvis = (champs) => Object.fromEntries(releverMotifs(verifierAvis, champs, VALIDES).map((motif) => [CHAMPS[motif] ?? motif, motif]));
