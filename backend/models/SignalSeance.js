import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/** Un étudiant est perdu en ce moment (COU-20) : une empreinte et une fin, jamais son numéro ni l'heure de son appui. */
const SignalSeance = sequelize.define(
    "SignalSeance",
    {
        id_affectation: { type: DataTypes.INTEGER, primaryKey: true },
        jeton: { type: DataTypes.CHAR(43), primaryKey: true },
        expire_le: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "SignauxSeance", freezeTableName: true, timestamps: false, indexes: [{ name: "signaux_seance_expire_le", fields: ["expire_le"] }] }
);

export default SignalSeance;
