// Modèles des projets, de leurs jalons, de leurs groupes cibles et de leurs pièces privées.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const cle = { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true };
const entierRequis = { type: DataTypes.INTEGER, allowNull: false };

export const ProjetFiliere = sequelize.define("ProjetFiliere", {
    id_projet: { ...cle },
    id_filiere: { ...entierRequis },
    id_annee: { ...entierRequis },
    id_cours: DataTypes.INTEGER,
    nom_projet_annuel: DataTypes.STRING,
    id_encadrant_principal: DataTypes.INTEGER,
    titre: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    etat: { type: DataTypes.ENUM("brouillon", "publie"), allowNull: false, defaultValue: "brouillon" },
    garder: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    mode_livrable: DataTypes.ENUM("individuel", "groupe"),
    taille_equipe: DataTypes.INTEGER.UNSIGNED,
    date_limite_equipes: DataTypes.DATEONLY,
}, { tableName: "ProjetsFiliere" });

export const JalonProjetFiliere = sequelize.define("JalonProjetFiliere", {
    id_jalon: { ...cle },
    id_projet: { ...entierRequis },
    titre: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    date_jalon: { type: DataTypes.DATEONLY, allowNull: false },
    type_livrable: DataTypes.ENUM("fichier", "presentation", "lien"),
}, { tableName: "JalonsProjetFiliere", timestamps: false });

export const CibleProjetFiliere = sequelize.define("CibleProjetFiliere", {
    id_projet: { ...entierRequis, primaryKey: true },
    id_groupe: { ...entierRequis, primaryKey: true },
}, { tableName: "CiblesProjetFiliere", timestamps: false });

export const FichierProjetFiliere = sequelize.define("FichierProjetFiliere", {
    id_projet: { ...entierRequis, primaryKey: true },
    rang: { type: DataTypes.TINYINT.UNSIGNED, primaryKey: true, allowNull: false },
    nom: { type: DataTypes.STRING(200), allowNull: false },
    type_mime: { type: DataTypes.STRING(100), allowNull: false },
    taille: { ...entierRequis },
    contenu: { type: DataTypes.BLOB("medium"), allowNull: false },
    empreinte: { type: DataTypes.CHAR(64), allowNull: false },
}, { tableName: "FichiersProjetFiliere" });
