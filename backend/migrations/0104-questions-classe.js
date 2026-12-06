/** COU-04 : ajoute les fils, les réponses, les signalements et les réglages fermés. */
import { DataTypes } from "sequelize";

const reglages = [["ConfigurationEtablissement", "questions_classe_actives"], ["Groupes", "questions_classe_eligibles"]];
const questions = "QuestionsClasse";
const reponses = "ReponsesQuestionClasse";
const signalements = "SignalementsQuestionClasse";
const identifiant = () => ({ type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true });
const cle = (model, key, onDelete = "CASCADE") => ({
    type: DataTypes.INTEGER, allowNull: onDelete === "SET NULL", references: { model, key }, onDelete, onUpdate: "CASCADE",
});
const texte = () => ({ type: DataTypes.TEXT, allowNull: false });
const date = () => ({ type: DataTypes.DATE(3), allowNull: false });
const visible = () => ({ type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true });
const reference = () => ({ type: DataTypes.STRING(36), allowNull: false });

const tables = [
    [questions, {
        id_question: identifiant(),
        id_cours: cle("Cours", "id_cours"),
        id_groupe: cle("Groupes", "id_groupe"),
        // Le groupe peut être réutilisé. Les fils restent dans leur année et leur filière d'origine.
        id_annee: { type: DataTypes.INTEGER, allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: false },
        id_user_auteur: cle("Users", "id_user"),
        role_auteur: { type: DataTypes.ENUM("etudiant", "enseignant"), allowNull: false },
        titre: { type: DataTypes.STRING(120), allowNull: false }, texte: texte(),
        cree_le: date(), expire_le: { type: DataTypes.DATEONLY, allowNull: false }, visible: visible(),
        reference_demande: reference(), version_moderation: DataTypes.STRING(36),
    }, [
        ["questions_demande", ["id_user_auteur", "id_cours", "id_groupe", "reference_demande"], true],
        ["questions_liste", ["id_cours", "id_groupe", "id_annee", "id_filiere", "visible", "cree_le", "id_question"]],
        ["questions_expire_le", ["expire_le"]],
        ["questions_annee", ["id_annee"]],
    ]],
    [reponses, {
        id_reponse: identifiant(),
        id_question: cle(questions, "id_question"), id_user_auteur: cle("Users", "id_user"),
        texte: texte(), cree_le: date(), visible: visible(), reference_demande: reference(),
    }, [["reponses_question_unique", ["id_question"], true]]],
    [signalements, {
        id_signalement: identifiant(),
        id_question: cle(questions, "id_question"),
        // NULL pour une question. La FK efface aussi les signalements si la réponse disparaît seule.
        id_reponse: { ...cle(reponses, "id_reponse"), allowNull: true },
        cible: { type: DataTypes.ENUM("question", "reponse"), allowNull: false },
        id_user_signalant: cle("Users", "id_user"),
        motif: { type: DataTypes.ENUM("contenu_personnel", "comportement", "autre"), allowNull: false },
        cree_le: date(), resolu_le: DataTypes.DATE(3),
        decision: DataTypes.ENUM("ecarte", "masque", "retabli"),
        id_user_responsable: cle("Users", "id_user", "SET NULL"),
        annulation: DataTypes.JSON,
    }, [
        ["signalements_cible_unique", ["id_question", "id_user_signalant", "cible"], true],
        ["signalements_resolu_le", ["resolu_le"]],
    ]],
];

export const up = async ({ queryInterface }) => {
    for (const [table, champs, index] of tables) {
        if (!(await queryInterface.tableExists(table))) await queryInterface.createTable(table, champs);
        const existants = await queryInterface.showIndex(table);
        for (const [name, colonnes, unique = false] of index) {
            if (!existants.some((i) => i.name === name)) await queryInterface.addIndex(table, colonnes, { name, unique });
        }
    }
    for (const [table, champ] of reglages) {
        if (!(await queryInterface.describeTable(table))[champ]) {
            await queryInterface.addColumn(table, champ, { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
        }
    }
};

export const down = async ({ queryInterface, sequelize }) => {
    const colonnes = [];
    const presentes = [];
    for (const [table, champ] of reglages) {
        if (!(await queryInterface.describeTable(table))[champ]) continue;
        const [actifs] = await sequelize.query(`SELECT 1 FROM ${table} WHERE ${champ} = TRUE LIMIT 1`);
        if (actifs.length) throw new Error("0104 : fermez les questions pour les écoles et les groupes avant de retirer le schéma");
        colonnes.push([table, champ]);
    }
    for (const [table] of tables) {
        if (!(await queryInterface.tableExists(table))) continue;
        const [donnees] = await sequelize.query(`SELECT 1 FROM ${table} LIMIT 1`);
        if (donnees.length) throw new Error("0104 : des échanges ou des signalements sont encore conservés");
        presentes.push(table);
    }
    for (const table of presentes.reverse()) await queryInterface.dropTable(table);
    for (const [table, champ] of colonnes) await queryInterface.removeColumn(table, champ);
};
