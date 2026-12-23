// Remises, octets et messages de Mon stage, isolés dans la base de l’école.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const entier = () => ({ type: DataTypes.INTEGER, allowNull: false });
const cle = () => ({ ...entier(), primaryKey: true, autoIncrement: true });

export const RemiseStage = sequelize.define("RemiseStage", {
    id_remise: cle(),
    id_convention: entier(),
    type: { type: DataTypes.ENUM("rapport", "presentation"), allowNull: false },
    echeance_le: DataTypes.DATEONLY,
    canal: DataTypes.ENUM("numerique", "papier"),
    version: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    confirme_le: DataTypes.DATE(3),
    remis_le: DataTypes.DATEONLY,
    id_deposant: DataTypes.INTEGER,
    id_attestant: DataTypes.INTEGER,
    nom_fichier: DataTypes.STRING(200),
    type_mime: DataTypes.STRING(100),
    taille_octets: DataTypes.INTEGER.UNSIGNED,
    empreinte_sha256: DataTypes.CHAR(64),
}, { tableName: "RemisesStage", timestamps: false });

export const FichierRemiseStage = sequelize.define("FichierRemiseStage", {
    id_remise: { ...entier(), primaryKey: true },
    contenu: { type: DataTypes.BLOB("long"), allowNull: false },
}, { tableName: "FichiersRemiseStage", timestamps: false });

export const MessageStage = sequelize.define("MessageStage", {
    id_message: cle(),
    id_convention: entier(),
    id_auteur: DataTypes.INTEGER,
    role_auteur: { type: DataTypes.ENUM("etudiant", "referent"), allowNull: false },
    cle_client: { type: DataTypes.STRING(64), allowNull: false },
    texte: { type: DataTypes.STRING(2000), allowNull: false },
    envoye_le: { type: DataTypes.DATE(3), allowNull: false },
}, { tableName: "MessagesStage", timestamps: false });

export const relierRemisesStage = ({ ConventionStage }) => {
    const lien = (as, foreignKey) => ({ as, foreignKey, constraints: false });
    ConventionStage.hasMany(RemiseStage, lien("remises", "id_convention"));
    ConventionStage.hasMany(MessageStage, lien("messages", "id_convention"));
    RemiseStage.hasOne(FichierRemiseStage, lien("fichier", "id_remise"));
};
