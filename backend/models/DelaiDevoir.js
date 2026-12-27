// Rôle : délai accordé à un étudiant pour un devoir fichier (COU-02, lot 2) : une date, sans motif.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const DelaiDevoir = sequelize.define(
    "DelaiDevoir",
    {
        id_devoir: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
        id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
        jusqu_au: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "DelaisDevoirs", freezeTableName: true, indexes: [{ name: "delais_devoirs_user", fields: ["id_user"] }] }
);

export default DelaiDevoir;
