/**
 * QJE-14c : réponses aux questionnaires (plan docs/conception/jeux/qje-14c-reponses.md, § 6).
 *  - ReponsesAnonymes : la réponse, sans étudiant, sans heure, sans numéro croissant ;
 *  - ParticipationsAnonymes : qui a répondu, sans dire quoi ni quand ; la clé refuse un second envoi ;
 *  - SessionsQuiz.id_cours : module de la classe visée, vide sur toutes les passations existantes.
 * Additive. `up` arrêté au milieu se rejoue : chaque étape vérifie si elle est déjà faite.
 * `down` refuse, sans rien toucher, dès qu'une réponse ou une participation existe.
 */
import { DataTypes, QueryTypes } from "sequelize";

const TABLES = ["ParticipationsAnonymes", "ReponsesAnonymes"];
const INDEX = "reponses_anonymes_session";
const CLE = "sessions_quiz_id_cours_fk";

const colonnePosee = async (qi) => Boolean((await qi.describeTable("SessionsQuiz")).id_cours);
const clePosee = async (sequelize) => {
    const [{ total }] = await sequelize.query(
        "SELECT COUNT(*) AS total FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'SessionsQuiz' AND CONSTRAINT_NAME = :nom",
        { replacements: { nom: CLE }, type: QueryTypes.SELECT },
    );
    return Number(total) > 0;
};

export const up = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    const cascade = (model, key) => ({ references: { model, key }, onDelete: "CASCADE", onUpdate: "CASCADE" });

    // createTable ne fait rien si la table existe déjà
    await queryInterface.createTable("ReponsesAnonymes", {
        id_reponse: { type: DataTypes.CHAR(36), primaryKey: true, allowNull: false },
        id_session: { type: DataTypes.INTEGER, allowNull: false, ...cascade("SessionsQuiz", "id_session") },
        reponses: { type: DataTypes.JSON, allowNull: false },
    });
    if (!(await queryInterface.showIndex("ReponsesAnonymes")).some(({ name }) => name === INDEX)) {
        await queryInterface.addIndex("ReponsesAnonymes", ["id_session"], { name: INDEX });
    }

    await queryInterface.createTable("ParticipationsAnonymes", {
        id_session: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, ...cascade("SessionsQuiz", "id_session") },
        id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, ...cascade("Users", "id_user") },
    });

    if (!(await colonnePosee(queryInterface))) await queryInterface.addColumn("SessionsQuiz", "id_cours", { type: DataTypes.INTEGER, allowNull: true });
    // Clé nommée : MySQL refuse de retirer la colonne tant qu'elle existe, `down` la retire par son nom
    if (await clePosee(sequelize)) return;
    await queryInterface.addConstraint("SessionsQuiz", {
        name: CLE,
        fields: ["id_cours"],
        type: "foreign key",
        references: { table: "Cours", fields: ["id_cours"] },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
    });
};

export const down = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    for (const table of TABLES) {
        if (!(await queryInterface.tableExists(table))) continue;
        const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM ${table}) AS present`, { type: QueryTypes.SELECT });
        if (Number(present)) throw new Error(`0085 : retour arrière refusé, ${table} contient encore des lignes. Des étudiants ont répondu : leurs réponses seraient perdues.`);
    }
    if (await clePosee(sequelize)) await queryInterface.removeConstraint("SessionsQuiz", CLE);
    if (await colonnePosee(queryInterface)) await queryInterface.removeColumn("SessionsQuiz", "id_cours");
    for (const table of TABLES) await queryInterface.dropTable(table);
};
