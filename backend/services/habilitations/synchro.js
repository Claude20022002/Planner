import { Op } from "sequelize";
import { rolesDepuisAncien } from "./codes.js";

/**
 * Associations des rôles et miroir de l'ancien chemin d'écriture (ADM-01, lot a). Jusqu'au lot f,
 * le code d'avant écrit encore Users.role (création de comptes, imports) et ResponsablesFilieres
 * (responsables de filière) : ces crochets en tirent les rôles et les portées, pour que les deux
 * images restent d'accord. Une écriture faite par services/habilitations/attribution.js passe
 * l'option habilitationsGerees et n'est pas recopiée.
 *
 * Un compte dont un rôle a été attribué par un administrateur système (attribue_par renseigné)
 * n'est plus recalculé depuis l'ancien chemin : ses rôles ne suivent que l'attribution.
 * Sans import des modèles (appelé par models/definitions.js) : les modèles viennent de la
 * connexion de l'instance, donc de l'école courante.
 */

const modeles = (porteur) => porteur.sequelize.models;

/** Recalcule les rôles d'un compte depuis Users.role et ResponsablesFilieres. */
export const recopierDepuisAncien = async (m, idUser, transaction) => {
    const { Users, ResponsableFiliere, RoleCompte, PorteeRole } = m;
    const user = await Users.findByPk(idUser, { attributes: ["id_user", "role"], transaction });
    if (!user || user.role === "personnel") return;
    if ((await RoleCompte.count({ where: { id_user: idUser, attribue_par: { [Op.ne]: null } }, transaction })) > 0) return;

    const responsabilites = user.role === "etudiant" ? [] : await ResponsableFiliere.findAll({ where: { id_user: idUser }, attributes: ["id_filiere"], transaction });
    const roles = new Set(rolesDepuisAncien(user.role));
    const portees = [];
    // Un compte `admin` repris porte les huit rôles du personnel : ses rôles 4 et 9 ont la portée école
    for (const role of ["resp_pedagogique", "resp_planification"]) {
        if (roles.has(role)) portees.push({ role, type: "ecole", id_filiere: null, niveau: null, cycle: null });
    }
    // Un responsable de filière porte les rôles 4 et 9 à portée filière (A1, réponse 2)
    for (const role of ["resp_pedagogique", "resp_planification"]) {
        if (!responsabilites.length) break;
        roles.add(role);
        for (const r of responsabilites) portees.push({ role, type: "filiere", id_filiere: r.id_filiere, niveau: null, cycle: null });
    }

    await PorteeRole.destroy({ where: { id_user: idUser }, transaction });
    await RoleCompte.destroy({ where: { id_user: idUser }, transaction });
    const maintenant = new Date();
    await RoleCompte.bulkCreate([...roles].map((role) => ({ id_user: idUser, role, attribue_par: null, attribue_le: maintenant })), { transaction });
    if (portees.length) await PorteeRole.bulkCreate(portees.map((p) => ({ id_user: idUser, ...p })), { transaction });
};

const gere = (options) => Boolean(options?.habilitationsGerees);

export const relierHabilitations = ({ Users, ResponsableFiliere, RoleCompte, PorteeRole, Filiere }) => {
    Users.hasMany(RoleCompte, { foreignKey: "id_user", as: "rolesComptes", onDelete: "CASCADE" });
    RoleCompte.belongsTo(Users, { foreignKey: "id_user", as: "user", targetKey: "id_user" });
    Users.hasMany(PorteeRole, { foreignKey: "id_user", as: "porteesRoles", onDelete: "CASCADE" });
    PorteeRole.belongsTo(Users, { foreignKey: "id_user", as: "user", targetKey: "id_user" });
    PorteeRole.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere" });

    // Users : création, et changement de Users.role (une écriture en masse passe par les crochets d'instance)
    Users.afterCreate((user, options) => (gere(options) ? undefined : recopierDepuisAncien(modeles(user), user.id_user, options.transaction)));
    Users.afterUpdate((user, options) => {
        if (gere(options) || !(options.fields ?? []).includes("role")) return undefined;
        return recopierDepuisAncien(modeles(user), user.id_user, options.transaction);
    });
    Users.beforeBulkCreate((_instances, options) => {
        if (!gere(options)) options.individualHooks = true;
    });
    Users.beforeBulkUpdate((options) => {
        if (!gere(options) && options.attributes && "role" in options.attributes) options.individualHooks = true;
    });

    // ResponsablesFilieres : ajout et retrait d'un responsable
    const recopierResponsable = (ligne, options) => (gere(options) ? undefined : recopierDepuisAncien(modeles(ligne), ligne.id_user, options.transaction));
    ResponsableFiliere.afterCreate(recopierResponsable);
    ResponsableFiliere.afterDestroy(recopierResponsable);
    ResponsableFiliere.beforeBulkCreate((_lignes, options) => {
        if (!gere(options)) options.individualHooks = true;
    });
    ResponsableFiliere.beforeBulkDestroy((options) => {
        if (!gere(options)) options.individualHooks = true;
    });
};
