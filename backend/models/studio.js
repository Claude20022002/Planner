import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/**
 * Modèles du Studio quiz (migration 0044, docs/archives/plans/studio-quiz.md), réunis ici pour ne pas
 * allonger models/index.js, qui les réexporte avec leurs relations.
 */

const options = (tableName) => ({ tableName, freezeTableName: true });

/** Un quiz de la banque de l'enseignant : sans classe ni module (étiquettes libres). */
export const Questionnaire = sequelize.define(
    "Questionnaire",
    {
        id_questionnaire: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        titre: { type: DataTypes.STRING(200), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        etiquettes: { type: DataTypes.JSON, allowNull: true },
        reglages: { type: DataTypes.JSON, allowNull: false },
        // null, « en_cours » ou « erreur » : génération par l'IA de ses questions
        generation_statut: { type: DataTypes.STRING(20), allowNull: true },
        generation_erreur: { type: DataTypes.STRING(500), allowNull: true },
        id_usage_ia: { type: DataTypes.INTEGER, allowNull: true },
        archive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        // QJE-14a : quiz noté ou questionnaire, choisie à la création
        nature: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "quiz" },
        anonyme: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    options("Questionnaires")
);

/** Une section du questionnaire (ou du quiz). Sans ligne, les questions restent dans la section implicite. */
export const SectionQuestionnaire = sequelize.define(
    "SectionQuestionnaire",
    {
        id_section: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_questionnaire: { type: DataTypes.INTEGER, allowNull: false },
        ordre: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        titre: { type: DataTypes.STRING(200), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        suite: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "suivante" },
        id_section_suite: { type: DataTypes.INTEGER, allowNull: true },
    },
    options("SectionsQuestionnaire")
);

/** Une question ; `donnees` dépend du type (shared/quiz/studio/types.js). */
export const QuestionQuiz = sequelize.define(
    "QuestionQuiz",
    {
        id_question: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_questionnaire: { type: DataTypes.INTEGER, allowNull: false },
        ordre: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        type: { type: DataTypes.STRING(30), allowNull: false },
        enonce: { type: DataTypes.TEXT, allowNull: false },
        points: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 1 },
        explication: { type: DataTypes.TEXT, allowNull: true },
        id_media: { type: DataTypes.INTEGER, allowNull: true },
        extrait: { type: DataTypes.JSON, allowNull: true },
        // Secondes pour répondre en direct ; vide : la durée de la diffusion
        duree_s: { type: DataTypes.INTEGER, allowNull: true },
        donnees: { type: DataTypes.JSON, allowNull: false },
        // Proposée par l'IA et pas encore relue : le quiz ne s'ouvre pas aux étudiants
        a_relire: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        origine: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "manuel" },
        source: { type: DataTypes.STRING(50), allowNull: true },
        // Vide tant qu'aucune section n'existe : la question est dans la section implicite
        id_section: { type: DataTypes.INTEGER, allowNull: true },
        obligatoire: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sauts: { type: DataTypes.JSON, allowNull: true },
    },
    options("QuestionsQuestionnaire")
);

/** Image, audio ou vidéo d'une question ; le contenu n'est lu qu'à la diffusion. */
export const MediaQuiz = sequelize.define(
    "MediaQuiz",
    {
        id_media: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        type: { type: DataTypes.STRING(10), allowNull: false },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        nom: { type: DataTypes.STRING(200), allowNull: false },
        taille: { type: DataTypes.INTEGER, allowNull: false },
        empreinte: { type: DataTypes.CHAR(64), allowNull: false },
        duree: { type: DataTypes.FLOAT, allowNull: true },
        origine: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "depot" },
        // Texte de remplacement d'une image, ou résumé d'un son (accessibilité)
        description: { type: DataTypes.STRING(500), allowNull: true },
        // { texte, segments: [{ debut, fin, texte }] } : transcription d'un audio ou d'une vidéo
        transcription: { type: DataTypes.JSON, allowNull: true },
        contenu: { type: DataTypes.BLOB("long"), allowNull: false },
    },
    options("MediasQuiz")
);

/** Passation ouverte par code ; `questions` est la copie figée au moment de l'ouverture. */
export const SessionQuiz = sequelize.define(
    "SessionQuiz",
    {
        id_session: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_questionnaire: { type: DataTypes.INTEGER, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        code: { type: DataTypes.STRING(8), allowNull: false, unique: true },
        titre: { type: DataTypes.STRING(200), allowNull: false },
        questions: { type: DataTypes.JSON, allowNull: false },
        reglages: { type: DataTypes.JSON, allowNull: false },
        ouverture: { type: DataTypes.DATE, allowNull: true },
        fermeture: { type: DataTypes.DATE, allowNull: true },
        statut: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "ouverte" },
        // Aperçu de l'enseignant : jamais montré aux étudiants ni compté dans les résultats
        essai: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        id_groupe: { type: DataTypes.INTEGER, allowNull: true },
        id_affectation: { type: DataTypes.INTEGER, allowNull: true },
        // QJE-14c : module de la classe visée, pour ranger un questionnaire dans son espace de cours
        id_cours: { type: DataTypes.INTEGER, allowNull: true },
        // « rythme » : chacun à son rythme ; « direct » : question par question au signal de l'enseignant (migration 0046)
        mode: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "rythme" },
        // En direct : étape (shared/quiz/studio/direct.js), question projetée, ouverture (ms), version de l'état
        direct_etape: { type: DataTypes.STRING(12), allowNull: true },
        direct_index: { type: DataTypes.INTEGER, allowNull: true },
        direct_debut_ms: { type: DataTypes.BIGINT, allowNull: true },
        direct_version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        // Copie figée à l'ouverture (QJE-14a). close_le est une date civile, nulle sur un quiz noté.
        nature: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "quiz" },
        anonyme: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sections: { type: DataTypes.JSON, allowNull: true },
        close_le: { type: DataTypes.DATEONLY, allowNull: true },
    },
    options("SessionsQuiz")
);

/** Copie d'un étudiant : ordre tiré, réponses enregistrées au fil de l'eau, correction. */
export const TentativeQuiz = sequelize.define(
    "TentativeQuiz",
    {
        id_tentative: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_session: { type: DataTypes.INTEGER, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        numero: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
        statut: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "en_cours" },
        debut: { type: DataTypes.DATE, allowNull: false },
        echeance: { type: DataTypes.DATE, allowNull: true },
        // EP-18 : `eleve` (passation) ou `enseignant` (copie saisie sans appareil)
        origine: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "eleve" },
        rendue_le: { type: DataTypes.DATE, allowNull: true },
        ordre: { type: DataTypes.JSON, allowNull: false },
        reponses: { type: DataTypes.JSON, allowNull: false },
        marquees: { type: DataTypes.JSON, allowNull: false },
        verrouillees: { type: DataTypes.JSON, allowNull: false },
        position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        corrections: { type: DataTypes.JSON, allowNull: true },
        points: { type: DataTypes.FLOAT, allowNull: true },
        max: { type: DataTypes.FLOAT, allowNull: true },
        pourcentage: { type: DataTypes.FLOAT, allowNull: true },
        complet: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    options("TentativesQuiz")
);

/**
 * Réponse à un questionnaire anonyme (QJE-14c, migration 0085) : ni étudiant, ni heure, ni numéro
 * croissant. L'identifiant est tiré au hasard par le serveur (crypto.randomUUID), jamais par
 * UUID() de MySQL, qui contient l'heure.
 */
export const ReponseAnonyme = sequelize.define(
    "ReponseAnonyme",
    {
        id_reponse: { type: DataTypes.CHAR(36), primaryKey: true },
        id_session: { type: DataTypes.INTEGER, allowNull: false },
        reponses: { type: DataTypes.JSON, allowNull: false },
    },
    { ...options("ReponsesAnonymes"), timestamps: false }
);

/** « A répondu », sans dire quoi ni quand. La clé double refuse une seconde réponse. */
export const ParticipationAnonyme = sequelize.define(
    "ParticipationAnonyme",
    {
        id_session: { type: DataTypes.INTEGER, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, primaryKey: true },
    },
    { ...options("ParticipationsAnonymes"), timestamps: false }
);

/** Un appel à l'IA : nature (quiz, question, image, voix, transcription), coût, support gardé 30 jours. */
export const UsageIaQuiz = sequelize.define(
    "UsageIaQuiz",
    {
        id_usage: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        nature: { type: DataTypes.STRING(20), allowNull: false },
        id_questionnaire: { type: DataTypes.INTEGER, allowNull: true },
        statut: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "en_cours" },
        erreur: { type: DataTypes.STRING(500), allowNull: true },
        modele: { type: DataTypes.STRING(100), allowNull: true },
        reglages: { type: DataTypes.JSON, allowNull: true },
        contexte: { type: DataTypes.TEXT("long"), allowNull: true },
        jetons_entree: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        jetons_sortie: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        duree_ms: { type: DataTypes.INTEGER, allowNull: true },
    },
    options("UsagesIaQuiz")
);

/** Relations, appelées par models/index.js une fois Users et Groupe définis. */
export const relierStudio = ({ Users, Cours }) => {
    Questionnaire.hasMany(QuestionQuiz, { foreignKey: "id_questionnaire", as: "questions", onDelete: "CASCADE" });
    QuestionQuiz.belongsTo(Questionnaire, { foreignKey: "id_questionnaire", as: "questionnaire" });
    Questionnaire.hasMany(SectionQuestionnaire, { foreignKey: "id_questionnaire", as: "sections", onDelete: "CASCADE" });
    SectionQuestionnaire.belongsTo(Questionnaire, { foreignKey: "id_questionnaire", as: "questionnaire" });
    QuestionQuiz.belongsTo(SectionQuestionnaire, { foreignKey: "id_section", as: "section", onDelete: "RESTRICT" });
    QuestionQuiz.belongsTo(MediaQuiz, { foreignKey: "id_media", as: "media" });
    Questionnaire.hasMany(SessionQuiz, { foreignKey: "id_questionnaire", as: "sessions", onDelete: "CASCADE" });
    SessionQuiz.belongsTo(Questionnaire, { foreignKey: "id_questionnaire", as: "questionnaire" });
    SessionQuiz.hasMany(TentativeQuiz, { foreignKey: "id_session", as: "tentatives", onDelete: "CASCADE" });
    TentativeQuiz.belongsTo(SessionQuiz, { foreignKey: "id_session", as: "session" });
    // Aucune relation entre ReponseAnonyme et Users ou ParticipationAnonyme : rien ne doit pouvoir les joindre
    SessionQuiz.hasMany(ReponseAnonyme, { foreignKey: "id_session", as: "reponsesAnonymes", onDelete: "CASCADE" });
    SessionQuiz.hasMany(ParticipationAnonyme, { foreignKey: "id_session", as: "participationsAnonymes", onDelete: "CASCADE" });
    ParticipationAnonyme.belongsTo(SessionQuiz, { foreignKey: "id_session", as: "session" });
    SessionQuiz.belongsTo(Cours, { foreignKey: "id_cours", as: "cours", onDelete: "SET NULL" });
    SessionQuiz.belongsTo(Users, { foreignKey: "id_user", as: "auteur", targetKey: "id_user" });
    TentativeQuiz.belongsTo(Users, { foreignKey: "id_user", as: "etudiant", targetKey: "id_user" });
};
