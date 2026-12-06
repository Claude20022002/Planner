/**
 * Codes des rôles et des types de portée (ADM-01, § 4.1 et § 4.3 du plan) : seule liste, lue par
 * les modèles, la migration 0106 et les services. Aucune dépendance : les modèles l'importent.
 */

/** Les six rôles du personnel : un compte `admin` d'avant ADM-01 les reçoit tous (réponse 1). */
export const ROLES_PERSONNEL = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_salles", "comptabilite"];

/** Les neuf codes ; `parent` existe dans l'énumération mais n'est pas attribuable avant ADM-05. */
export const CODES_ROLES = [...ROLES_PERSONNEL, "enseignant", "etudiant", "parent"];

export const ROLES_ATTRIBUABLES = CODES_ROLES.filter((r) => r !== "parent");

/** Rôles qui portent une portée (aujourd'hui le seul responsable pédagogique). */
export const ROLES_A_PORTEE = ["resp_pedagogique"];

export const TYPES_PORTEE = ["ecole", "filiere", "filiere_niveau", "cycle"];

/** Rôles que donne l'ancienne valeur de Users.role (reprise, ancien chemin d'écriture). */
export const rolesDepuisAncien = (ancien) => {
    if (ancien === "admin") return [...ROLES_PERSONNEL];
    if (ancien === "enseignant" || ancien === "etudiant") return [ancien];
    return [];
};
