import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/**
 * Devoir noté dans un module : quiz ClassQuiz (questions copiées au moment du devoir, corrigé par
 * Planner) ou devoir « fichier » (consignes, énoncé facultatif, copie notée par l'enseignant).
 */
const Devoir = sequelize.define(
    "Devoir",
    {
        id_devoir: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        titre: { type: DataTypes.STRING(255), allowNull: false },
        type: { type: DataTypes.ENUM("quiz", "fichier"), allowNull: false, defaultValue: "quiz" },
        consignes: { type: DataTypes.TEXT, allowNull: true },
        quiz_id: { type: DataTypes.STRING(64), allowNull: true },
        questions: { type: DataTypes.JSON, allowNull: true },
        id_cours: { type: DataTypes.INTEGER, allowNull: false },
        id_groupe: { type: DataTypes.INTEGER, allowNull: true },
        // Thème du devoir : une section de sa classe, facultative (COU-16)
        id_section: { type: DataTypes.INTEGER, allowNull: true },
        id_user_enseignant: { type: DataTypes.INTEGER, allowNull: false },
        date_limite: { type: DataTypes.DATE, allowNull: false },
        // Devoir fichier, après la date limite (COU-02, lot 2) : accepter en retard, accepter jusqu'à la fermeture, ou fermer
        regle_retard: { type: DataTypes.ENUM("accepter", "delai", "fermer"), allowNull: false, defaultValue: "accepter" },
        date_fermeture: { type: DataTypes.DATE, allowNull: true },
        // Devoir fichier : points que l'étudiant vérifie avant de rendre sa copie, facultatifs (COU-17)
        points_a_verifier: { type: DataTypes.JSON, allowNull: true },
        // Devoir fichier : nature du travail, qui fixe les formats d'une copie ; vide, tous sont acceptés (COU-19)
        nature: { type: DataTypes.STRING(20), allowNull: true },
        // Activités : but (vérifier la compréhension ou s'entraîner) et notion visée, facultative
        but: { type: DataTypes.ENUM("verifier", "entrainer"), allowNull: false, defaultValue: "verifier" },
        notion: { type: DataTypes.STRING(120), allowNull: true },
    },
    { tableName: "Devoirs", freezeTableName: true }
);

export default Devoir;
