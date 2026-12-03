/** Modèles de préparation, reçu et trace nominative interne de MOB-08. */
import { DataTypes as T } from "sequelize";
import sequelize from "../config/db.js";

const definir = (tableName, champs) => sequelize.define(tableName, champs, { tableName, timestamps: false });
const identifiant = { type: T.INTEGER, allowNull: false };
const uuid = { type: T.STRING(36), allowNull: false };
const date = { type: T.DATE(3), allowNull: false };

export const PreparationAppel = definir("PreparationsAppel", {
    id_user: { ...identifiant, primaryKey: true },
    id_affectation: { ...identifiant, primaryKey: true },
    expire_le: { ...date },
});

export const RecuAppel = definir("RecusAppelHorsLigne", {
    lot: { ...uuid, primaryKey: true },
    id_user: { ...identifiant },
    id_affectation: { ...identifiant },
    revision: { type: T.INTEGER.UNSIGNED, allowNull: false },
    empreinte: { type: T.STRING(64), allowNull: false },
    recu_le: { ...date },
    resultat: { type: T.JSON, allowNull: false },
});

export const ChoixAppel = definir("ChoixAppelHorsLigne", {
    lot: { ...uuid, primaryKey: true },
    id_user: { ...identifiant, primaryKey: true },
    statut: { type: T.STRING(10), allowNull: false },
    declare_le: { ...date },
});
