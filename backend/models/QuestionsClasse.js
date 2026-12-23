/** Modèles des échanges pédagogiques et de leur modération (COU-04). */
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const identifiant = () => ({ type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true });
const entier = () => ({ type: DataTypes.INTEGER, allowNull: false });
const texte = () => ({ type: DataTypes.TEXT, allowNull: false });
const date = () => ({ type: DataTypes.DATE(3), allowNull: false });
const visible = () => ({ type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true });
const reference = () => ({ type: DataTypes.STRING(36), allowNull: false });

export const QuestionClasse = sequelize.define("QuestionClasse", {
    id_question: identifiant(), id_cours: entier(), id_groupe: entier(), id_annee: entier(), id_filiere: entier(), id_user_auteur: entier(),
    role_auteur: { type: DataTypes.ENUM("etudiant", "enseignant"), allowNull: false },
    titre: { type: DataTypes.STRING(120), allowNull: false }, texte: texte(),
    cree_le: date(), expire_le: { type: DataTypes.DATEONLY, allowNull: false }, visible: visible(),
    reference_demande: reference(), version_moderation: DataTypes.STRING(36),
}, { tableName: "QuestionsClasse", timestamps: false });

export const ReponseQuestionClasse = sequelize.define("ReponseQuestionClasse", {
    id_reponse: identifiant(), id_question: entier(), id_user_auteur: entier(), texte: texte(),
    cree_le: date(), visible: visible(), reference_demande: reference(),
}, { tableName: "ReponsesQuestionClasse", timestamps: false });

export const SignalementQuestionClasse = sequelize.define("SignalementQuestionClasse", {
    id_signalement: identifiant(), id_question: entier(), id_reponse: DataTypes.INTEGER, id_user_signalant: entier(),
    cible: { type: DataTypes.ENUM("question", "reponse"), allowNull: false },
    motif: { type: DataTypes.ENUM("contenu_personnel", "comportement", "autre"), allowNull: false },
    cree_le: date(), resolu_le: DataTypes.DATE(3), decision: DataTypes.ENUM("ecarte", "masque", "retabli"),
    id_user_responsable: DataTypes.INTEGER, annulation: DataTypes.JSON,
}, { tableName: "SignalementsQuestionClasse", timestamps: false });
