// Rôle : stocker les coordonnées que l'enseignant choisit de partager.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export default sequelize.define("FicheEnseignant", {
    id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    email_contact: DataTypes.STRING(254),
    lien_linkedin: DataTypes.STRING(300),
    lien_site: DataTypes.STRING(300),
    presentation: DataTypes.STRING(600),
    bureau: DataTypes.STRING(120),
    horaires_reception: DataTypes.STRING(200),
    photo_visible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: "FicheEnseignant", freezeTableName: true });
