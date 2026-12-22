// Rôle : appels serveur des classes de l'enseignant (MOB-16, lot 1a) : sa liste de couples cours et groupe, sans copie sur le téléphone.
import { planner } from '../../api/client';

/**
 * Classes attribuées à l'enseignant, séance en cours d'abord (backend/services/planning/mesClasses.js) :
 * [{ id_cours, code_cours, nom_cours, id_filiere, id_groupe, nom_groupe, type_groupe, effectif,
 *   sources, en_cours, prochaine_seance }]. Sans droit `presences.saisir`, le serveur répond 403.
 */
export const chargerMesClasses = async () => (await planner('/enseignants/mes-classes')) ?? [];
