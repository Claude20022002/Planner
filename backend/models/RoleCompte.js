import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import { CODES_ROLES } from "../services/habilitations/codes.js";

/**
 * Rôle métier porté par un compte (ADM-01, migrations 0108 et 0112). Un compte en a un ou plusieurs ;
 * les droits sont la réunion de ceux de ses rôles (services/habilitations/matrice.js).
 * attribue_par : l'administrateur système qui l'a donné ; nul pour la reprise (migration) et pour
 * l'ancien chemin d'écriture (Users.role, ResponsablesFilieres), tenu en miroir jusqu'au lot f.
 * fin_le : date de fin de l'observateur seul (A11) ; un rôle échu n'ouvre plus rien (roles.js).
 */
const RoleCompte = sequelize.define(
    "RoleCompte",
    {
        id_user: { type: DataTypes.INTEGER, primaryKey: true },
        role: { type: DataTypes.ENUM(...CODES_ROLES), primaryKey: true },
        attribue_par: { type: DataTypes.INTEGER, allowNull: true },
        attribue_le: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        fin_le: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: "RolesComptes", freezeTableName: true, timestamps: false }
);

export default RoleCompte;
