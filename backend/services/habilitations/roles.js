import { PorteeRole, RoleCompte } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { CODES_ROLES, ROLES_A_PORTEE, ROLES_PERSONNEL } from "./codes.js";

export { rolesDepuisAncien } from "./codes.js";

/**
 * Rôles d'un compte (ADM-01, § 4.1 et § 4.7 du plan) : lecture des rôles chargés, règles de cumul,
 * valeur de compatibilité écrite dans Users.role jusqu'au lot f.
 * Les rôles viennent toujours de la base (include de authMiddleware, ou avecRoles), jamais du jeton.
 */

/** À passer dans l'include d'une lecture de Users : rôles et portées en une requête. */
export const inclureHabilitations = () => [
    { model: RoleCompte, as: "rolesComptes", required: false },
    { model: PorteeRole, as: "porteesRoles", required: false },
];

const nonCharges = () => new Error("Rôles du compte non chargés : lire le compte avec inclureHabilitations() ou avecRoles()");

/** Codes des rôles du compte. Refuse de deviner si les rôles n'ont pas été chargés. */
export const codesRoles = (user) => {
    if (!user) return [];
    if (!Array.isArray(user.rolesComptes)) throw nonCharges();
    return [...new Set(user.rolesComptes.map((r) => r.role))];
};

/** Portées du compte pour un rôle (le responsable pédagogique aujourd'hui). */
export const porteesDe = (user, role = "resp_pedagogique") => {
    if (!user) return [];
    if (!Array.isArray(user.porteesRoles)) throw nonCharges();
    return user.porteesRoles.filter((p) => p.role === role).map(({ type, id_filiere, niveau, cycle }) => ({ type, id_filiere, niveau, cycle }));
};

/** Charge rôles et portées sur un compte lu sans eux (connexion, défi de double authentification). */
export const avecRoles = async (user, { transaction } = {}) => {
    if (!user || (Array.isArray(user.rolesComptes) && Array.isArray(user.porteesRoles))) return user;
    const [roles, portees] = await Promise.all([
        RoleCompte.findAll({ where: { id_user: user.id_user }, transaction }),
        PorteeRole.findAll({ where: { id_user: user.id_user }, transaction }),
    ]);
    // Propriétés simples, hors dataValues : la réponse JSON du compte reste inchangée
    user.rolesComptes = roles;
    user.porteesRoles = portees;
    return user;
};

export const aRole = (user, role) => codesRoles(user).includes(role);
export const aUnRoleDuPersonnel = (user) => codesRoles(user).some((r) => ROLES_PERSONNEL.includes(r));

/**
 * Valeur de compatibilité (V2) : « etudiant » si le compte est étudiant ; « admin » s'il a
 * admin_systeme (les six rôles repris le comprennent) ; « enseignant » s'il a ce rôle ; sinon
 * « personnel », qui n'ouvre rien dans l'ancien code, StudyLib ni ClassQuiz.
 */
export const valeurCompatibilite = (roles) => {
    if (roles.includes("etudiant")) return "etudiant";
    if (roles.includes("admin_systeme")) return "admin";
    if (roles.includes("enseignant")) return "enseignant";
    return "personnel";
};

/**
 * Règles de cumul (§ 4.1) : au moins un rôle, des codes connus, `parent` refusé avant ADM-05,
 * `etudiant` seul ; une portée seulement pour un rôle à portée, et le rôle 4 en a au moins une.
 */
export const verifierRoles = (roles, portees = []) => {
    const liste = [...new Set(roles)];
    if (liste.length === 0) throw new ErreurMetier("Un compte actif a au moins un rôle", 400, "role_requis");
    const inconnu = liste.find((r) => !CODES_ROLES.includes(r));
    if (inconnu) throw new ErreurMetier(`Rôle inconnu : ${inconnu}`, 400, "role_inconnu");
    if (liste.includes("parent")) throw new ErreurMetier("Le rôle parent n'est pas encore attribuable", 409, "role_non_attribuable");
    if (liste.includes("etudiant") && liste.length > 1) throw new ErreurMetier("Le rôle étudiant ne se cumule avec aucun autre", 409, "etudiant_seul");
    for (const p of portees) {
        if (!ROLES_A_PORTEE.includes(p.role) || !liste.includes(p.role)) throw new ErreurMetier("Portée sans le rôle qui la porte", 400, "portee_invalide");
    }
    for (const role of ROLES_A_PORTEE) {
        if (liste.includes(role) && !portees.some((p) => p.role === role)) throw new ErreurMetier("Le responsable pédagogique a au moins une portée", 400, "portee_requise");
    }
    return liste;
};
