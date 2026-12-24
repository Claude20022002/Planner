// Rôle : modèle des signatures de service dans la base de l'école.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export default sequelize.define("SignatureAnnonce", {
    id_signature: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    service: { type: DataTypes.STRING(150), allowNull: false },
    texte: { type: DataTypes.STRING(2000), allowNull: false },
    telephone: DataTypes.STRING(40),
    email: DataTypes.STRING(254),
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
    tableName: "SignaturesAnnonces",
    freezeTableName: true,
    indexes: [{ name: "signature_service", unique: true, fields: ["service"] }],
});
