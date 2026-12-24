// Note les gestes de la file enseignant avec des identifiants techniques.
import { journaliser } from "../journalSecurite.js";

/** La frise conserve les motifs privés. Le journal reçoit le geste et l'identifiant du dossier. */
export const journaliserDemande = (contexte, user, id, geste) => journaliser(contexte, {
    evenement: "document_demande_enseignant", acteur: user, details: { id_demande: id, geste },
});
