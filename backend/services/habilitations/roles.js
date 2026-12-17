import { Op } from "sequelize";
import { PorteeRole, RoleCompte } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { CODES_ROLES, ROLES_A_PORTEE, ROLES_EXCLUSIFS, ROLES_PERSONNEL, ROLES_SEULS, ROLE_A_DATE_FIN } from "./codes.js";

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

/** Un rôle est en cours tant qu'il n'a pas de date de fin, ou qu'elle est à venir (A11). */
const enCours = (role, maintenant = new Date()) => !role.fin_le || new Date(role.fin_le) > maintenant;

/** Codes des rôles en cours du compte. Refuse de deviner si les rôles n'ont pas été chargés. */
export const codesRoles = (user) => {
    if (!user) return [];
    if (!Array.isArray(user.rolesComptes)) throw nonCharges();
    return [...new Set(user.rolesComptes.filter((r) => enCours(r)).map((r) => r.role))];
};

/** Codes des rôles échus (date de fin passée) : l'écran les montre, aucun droit ne s'y attache. */
export const codesRolesEchus = (user) => {
    if (!user) return [];
    if (!Array.isArray(user.rolesComptes)) throw nonCharges();
    return [...new Set(user.rolesComptes.filter((r) => !enCours(r)).map((r) => r.role))];
};

/** Portées du compte pour un rôle (responsable pédagogique, de planification ou observateur). */
export const porteesDe = (user, role = "resp_pedagogique") => {
    if (!user) return [];
    if (!Array.isArray(user.porteesRoles)) throw nonCharges();
    return user.porteesRoles.filter((p) => p.role === role).map(({ type, id_filiere, niveau, cycle }) => ({ type, id_filiere, niveau, cycle }));
};

/** Réunion des portées des rôles en cours : un rôle échu n'en ouvre plus aucune (§ 4.3). */
export const porteesToutes = (user) => {
    if (!user) return [];
    if (!Array.isArray(user.porteesRoles)) throw nonCharges();
    const roles = codesRoles(user);
    return user.porteesRoles
        .filter((p) => roles.includes(p.role))
        .map(({ role, type, id_filiere, niveau, cycle }) => ({ role, type, id_filiere, niveau, cycle }));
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
 * Compte géré : au moins un de ses rôles a été attribué par un administrateur système
 * (attribue_par renseigné). Ses rôles ne suivent plus l'ancien chemin d'écriture (Users.role,
 * ResponsablesFilieres) : c'est le miroir de services/habilitations/synchro.js qui pose la règle,
 * et les écrans d'avant s'y conforment en refusant d'y toucher (409 compte_gere, role_gere).
 */
export const estCompteGere = async (idUser, { transaction } = {}) =>
    (await RoleCompte.count({ where: { id_user: Number(idUser) || 0, attribue_par: { [Op.ne]: null } }, transaction })) > 0;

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
 * `etudiant` et `observateur` seuls (409 `role_seul`), `intervenant` sans `enseignant` (A8),
 * une portée seulement pour un rôle à portée et une portée au moins pour chacun, une date de fin
 * à venir pour l'observateur (400 `date_fin_requise`).
 */
export const verifierRoles = (roles, portees = [], { finLe = null } = {}) => {
    const liste = [...new Set(roles)];
    if (liste.length === 0) throw new ErreurMetier("Un compte actif a au moins un rôle", 400, "role_requis");
    const inconnu = liste.find((r) => !CODES_ROLES.includes(r));
    if (inconnu) throw new ErreurMetier(`Rôle inconnu : ${inconnu}`, 400, "role_inconnu");
    if (liste.includes("parent")) throw new ErreurMetier("Le rôle parent n'est pas encore attribuable", 409, "role_non_attribuable");
    const seul = liste.find((r) => ROLES_SEULS.includes(r));
    if (seul && liste.length > 1) {
        const nom = seul === "etudiant" ? "étudiant" : "observateur";
        throw new ErreurMetier(`Le rôle ${nom} ne se cumule avec aucun autre`, 409, "role_seul");
    }
    const exclusif = ROLES_EXCLUSIFS.find((paire) => paire.every((r) => liste.includes(r)));
    if (exclusif) {
        const [a, b] = exclusif;
        throw new ErreurMetier(`Le rôle ${b} ne se cumule pas avec ${a} : ${a} a déjà tout ce qu'il permet`, 409, "intervenant_enseignant");
    }
    for (const p of portees) {
        if (!ROLES_A_PORTEE.includes(p.role) || !liste.includes(p.role)) throw new ErreurMetier("Portée sans le rôle qui la porte", 400, "portee_invalide");
    }
    for (const role of ROLES_A_PORTEE) {
        if (liste.includes(role) && !portees.some((p) => p.role === role)) throw new ErreurMetier("Un rôle à portée a au moins une portée", 400, "portee_requise");
    }
    if (liste.includes(ROLE_A_DATE_FIN) && !(finLe && new Date(finLe) > new Date())) {
        throw new ErreurMetier("Le rôle observateur exige une date de fin à venir", 400, "date_fin_requise");
    }
    return liste;
};
