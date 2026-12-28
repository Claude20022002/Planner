// Rôle : stocker les coordonnées que l'enseignant choisit de partager.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export default sequelize.define("FicheEnseignant", {
    id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    // Titre choisi par l'enseignant (« Dr », « Pr »…), jamais deviné ; écrit par MOB-24, lot B
    titre: DataTypes.STRING(10),
    email_contact: DataTypes.STRING(254),
    lien_linkedin: DataTypes.STRING(300),
    lien_site: DataTypes.STRING(300),
    presentation: DataTypes.STRING(600),
    bureau: DataTypes.STRING(120),
    horaires_reception: DataTypes.STRING(200),
    photo_visible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    cv_cle: DataTypes.STRING(500),
    cv_depose_le: DataTypes.DATE,
}, { tableName: "FicheEnseignant", freezeTableName: true });
