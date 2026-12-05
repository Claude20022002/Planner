/** Première ouverture enregistrée d'un support par compte étudiant (COU-05). */
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export const LectureSupportCours = sequelize.define("LectureSupportCours", {
    id_support: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    id_user_etudiant: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    ouvert_le: { type: DataTypes.DATE(3), allowNull: false },
}, { tableName: "LecturesSupportsCours", timestamps: false });
