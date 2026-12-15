// L'affiche (rang 0) et les pièces (rangs 1 à 5) d'un événement.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

export default sequelize.define("EvenementFichier", {
    id_evenement: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
    rang: { type: DataTypes.TINYINT.UNSIGNED, primaryKey: true, allowNull: false },
    nom: { type: DataTypes.STRING(200), allowNull: false },
    type_mime: { type: DataTypes.STRING(100), allowNull: false },
    taille: { type: DataTypes.INTEGER, allowNull: false },
    contenu: { type: DataTypes.BLOB("medium"), allowNull: false },
    empreinte: { type: DataTypes.CHAR(64), allowNull: false },
}, { tableName: "EvenementsFichiers", freezeTableName: true });
