// Rôle : le titre choisi par un enseignant (« Dr », « Pr »…) : lecture dans la requête qui charge déjà son nom, et vue rendue à l'étudiant.
import { FicheEnseignant } from "../../models/index.js";

/** Colonnes et jointure à ajouter à la lecture d'un compte (Users) : aucune requête de plus pour les titres. */
export const COMPTE_AVEC_TITRE = {
    attributes: ["id_user", "nom", "prenom", "actif"],
    include: [{ model: FicheEnseignant, as: "ficheEnseignant", attributes: ["titre"], required: false }],
};

/** Titre à montrer, ou null : rien n'est deviné, et la fiche d'un compte désactivé reste masquée (registre, T-25). */
export const titreDe = (compte) => (compte?.actif === true && compte.ficheEnseignant?.titre) || null;

/** Nom rendu à l'étudiant ; `titre` n'y est que si l'enseignant en a choisi un. */
export const vueEnseignant = (compte) => {
    if (!compte) return null;
    const titre = titreDe(compte);
    return { id_user: compte.id_user, nom: compte.nom, prenom: compte.prenom, ...(titre && { titre }) };
};
