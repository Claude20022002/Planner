/**
 * Codes des rôles et des types de portée (ADM-01, § 4.1 et § 4.3 du plan, **avenant des douze rôles**,
 * décisions A1 à A15 et V9 à V19) : seule liste, lue par les modèles, les migrations et les services.
 * Aucune dépendance : les modèles l'importent.
 */

/**
 * Les huit rôles du personnel (A15, V18) : un compte `admin` d'avant ADM-01 les reçoit tous, et eux
 * seuls portent la double authentification obligatoire avec l'observateur (A12).
 */
export const ROLES_PERSONNEL = [
    "admin_systeme",
    "direction",
    "scolarite",
    "resp_pedagogique",
    "resp_planification",
    "resp_salles",
    "comptabilite",
    "vie_scolaire",
];

/** Les treize codes : les douze rôles, `etudiant` et `parent` partageant le rôle 8. */
export const CODES_ROLES = [...ROLES_PERSONNEL, "enseignant", "intervenant", "observateur", "etudiant", "parent"];

/** `parent` existe dans l'énumération mais n'est pas attribuable avant ADM-05. */
export const ROLES_ATTRIBUABLES = CODES_ROLES.filter((r) => r !== "parent");

/** Rôles qui ne se cumulent avec aucun autre (409 `role_seul` : étudiant, A11 : observateur). */
export const ROLES_SEULS = ["etudiant", "observateur"];

/** Couples que le même compte ne peut pas porter : l'enseignant a déjà tout ce qu'a l'intervenant (A8). */
export const ROLES_EXCLUSIFS = [["enseignant", "intervenant"]];

/** Rôles à portée : responsable pédagogique, responsable de planification, observateur (V9, A10). */
export const ROLES_A_PORTEE = ["resp_pedagogique", "resp_planification", "observateur"];

/** Le seul rôle dont l'attribution porte une date de fin (A11) ; aucun autre n'en a dans ADM-01. */
export const ROLE_A_DATE_FIN = "observateur";

export const TYPES_PORTEE = ["ecole", "filiere", "filiere_niveau", "cycle"];

/**
 * Catalogue des rôles attribuables et de leurs règles (lot b, écran « Rôles ») : le site ne réécrit
 * aucune règle de cumul, il grise ce que le serveur refuse et dit pourquoi (RI-34).
 */
export const catalogueRoles = () =>
    ROLES_ATTRIBUABLES.map((code) => ({
        code,
        personnel: ROLES_PERSONNEL.includes(code),
        aPortee: ROLES_A_PORTEE.includes(code),
        seul: ROLES_SEULS.includes(code),
        exclusif: ROLES_EXCLUSIFS.filter((couple) => couple.includes(code)).flat().filter((r) => r !== code),
        dateFin: code === ROLE_A_DATE_FIN,
    }));

/** Rôles que donne l'ancienne valeur de Users.role (reprise, ancien chemin d'écriture). */
export const rolesDepuisAncien = (ancien) => {
    if (ancien === "admin") return [...ROLES_PERSONNEL];
    if (ancien === "enseignant" || ancien === "etudiant") return [ancien];
    return [];
};
