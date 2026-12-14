// Équipes, rendus et octets des projets de filière, isolés dans la base de l'école.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// Sequelize enrichit chaque définition avec le nom et la colonne de l'attribut.
const entier = () => ({ type: DataTypes.INTEGER, allowNull: false });
const cle = () => ({ ...entier(), primaryKey: true, autoIncrement: true });

export const EquipeProjetFiliere = sequelize.define("EquipeProjetFiliere", {
    id_equipe: cle(),
    id_projet: entier(),
    id_responsable: entier(),
}, { tableName: "EquipesProjetFiliere" });

export const MembreEquipeProjetFiliere = sequelize.define("MembreEquipeProjetFiliere", {
    id_projet: { ...entier(), primaryKey: true },
    id_etudiant: { ...entier(), primaryKey: true },
    id_equipe: entier(),
}, { tableName: "MembresEquipeProjetFiliere", timestamps: false });

export const RenduProjetFiliere = sequelize.define("RenduProjetFiliere", {
    id_rendu: cle(),
    id_projet: entier(),
    id_jalon: entier(),
    id_etudiant: DataTypes.INTEGER,
    id_equipe: DataTypes.INTEGER,
    id_deposant: entier(),
    id_encadrant: DataTypes.INTEGER,
    canal: { type: DataTypes.ENUM("numerique", "papier"), allowNull: false },
    confirme_le: { type: DataTypes.DATE(3), allowNull: false },
    remis_le: DataTypes.DATEONLY,
    retard: { type: DataTypes.BOOLEAN, allowNull: false },
    version: { type: DataTypes.CHAR(36), allowNull: false },
    lien: DataTypes.STRING(2048),
}, { tableName: "RendusProjetFiliere", timestamps: false });

export const FichierRenduProjetFiliere = sequelize.define("FichierRenduProjetFiliere", {
    id_rendu: { ...entier(), primaryKey: true },
    nom: { type: DataTypes.STRING(200), allowNull: false },
    type_mime: { type: DataTypes.STRING(100), allowNull: false },
    taille: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    empreinte: { type: DataTypes.CHAR(64), allowNull: false },
    contenu: { type: DataTypes.BLOB("long"), allowNull: false },
}, { tableName: "FichiersRenduProjetFiliere", timestamps: false });

export const relierLivrablesProjets = ({ ProjetFiliere, JalonProjetFiliere }) => {
    const lien = (as, foreignKey) => ({ as, foreignKey, constraints: false });
    ProjetFiliere.hasMany(EquipeProjetFiliere, lien("equipes", "id_projet"));
    EquipeProjetFiliere.hasMany(MembreEquipeProjetFiliere, lien("membres", "id_equipe"));
    JalonProjetFiliere.hasMany(RenduProjetFiliere, lien("rendus", "id_jalon"));
    RenduProjetFiliere.hasOne(FichierRenduProjetFiliere, lien("fichier", "id_rendu"));
};
