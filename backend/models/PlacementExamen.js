/** Place d'un étudiant à une épreuve d'examen : sa salle et son numéro, posés à la publication (EDT-06). */
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export const PlacementExamen = sequelize.define(
    "PlacementExamen",
    {
        id_session: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
        id_user_etudiant: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
        id_salle: { type: DataTypes.INTEGER, allowNull: false },
        place: { type: DataTypes.INTEGER, allowNull: false },
        attribue_le: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "PlacementsExamen", freezeTableName: true, timestamps: false }
);
