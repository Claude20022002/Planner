import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/**
 * Énoncé d'un devoir (id_user nul) ou copie rendue par un étudiant.
 * Le contenu est dans MinIO (`cle_objet`) ; `contenu` ne sert plus aux nouveaux fichiers (COU-02).
 */
const FichierDevoir = sequelize.define(
    "FichierDevoir",
    {
        id_fichier: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_devoir: { type: DataTypes.INTEGER, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: true },
        nom: { type: DataTypes.STRING(200), allowNull: false },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        taille: { type: DataTypes.INTEGER, allowNull: false },
        contenu: { type: DataTypes.BLOB("medium"), allowNull: true },
        cle_objet: { type: DataTypes.STRING(500), allowNull: true },
        empreinte: { type: DataTypes.CHAR(64), allowNull: true },
    },
    { tableName: "FichiersDevoirs", freezeTableName: true }
);

export default FichierDevoir;
