import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import { CYCLES } from "../config/referentiel.js";
import { CODES_ROLES, TYPES_PORTEE } from "../services/habilitations/codes.js";

/**
 * Portée d'un rôle (ADM-01) : le responsable pédagogique n'agit que dans la réunion de ses
 * portées. Toujours écrite : « toute l'école » est une ligne de type « ecole », jamais l'absence
 * de ligne (un rôle 4 sans portée n'ouvre rien). Clé étrangère (id_user, role) vers RolesComptes,
 * posée par la migration 0106 : retirer le rôle retire ses portées.
 */
const PorteeRole = sequelize.define(
    "PorteeRole",
    {
        id_portee: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        // Même énumération que RolesComptes (clé composée) ; seul ROLES_A_PORTEE y est écrit
        role: { type: DataTypes.ENUM(...CODES_ROLES), allowNull: false },
        type: { type: DataTypes.ENUM(...TYPES_PORTEE), allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        niveau: { type: DataTypes.STRING, allowNull: true },
        cycle: { type: DataTypes.ENUM(...CYCLES), allowNull: true },
    },
    { tableName: "PorteesRoles", freezeTableName: true, timestamps: false }
);

export default PorteeRole;
