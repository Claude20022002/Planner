/**
 * QJE-14c : réponses aux questionnaires (plan docs/conception/jeux/qje-14c-reponses.md, § 6).
 *  - ReponsesAnonymes : la réponse, sans étudiant, sans heure, sans numéro croissant ;
 *  - ParticipationsAnonymes : qui a répondu, sans dire quoi ni quand ; la clé refuse un second envoi ;
 *  - SessionsQuiz.id_cours : module de la classe visée, vide sur toutes les passations existantes.
 * Additive. `down` efface les réponses anonymes déjà reçues : ne pas le lancer après la première.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const cascade = (model, key) => ({ references: { model, key }, onDelete: "CASCADE", onUpdate: "CASCADE" });

    await queryInterface.createTable("ReponsesAnonymes", {
        id_reponse: { type: DataTypes.CHAR(36), primaryKey: true, allowNull: false },
        id_session: { type: DataTypes.INTEGER, allowNull: false, ...cascade("SessionsQuiz", "id_session") },
        reponses: { type: DataTypes.JSON, allowNull: false },
    });
    await queryInterface.addIndex("ReponsesAnonymes", ["id_session"], { name: "reponses_anonymes_session" });

    await queryInterface.createTable("ParticipationsAnonymes", {
        id_session: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, ...cascade("SessionsQuiz", "id_session") },
        id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, ...cascade("Users", "id_user") },
    });

    await queryInterface.addColumn("SessionsQuiz", "id_cours", { type: DataTypes.INTEGER, allowNull: true });
    // Clé nommée : MySQL refuse de retirer la colonne tant qu'elle existe, `down` la retire par son nom
    await queryInterface.addConstraint("SessionsQuiz", {
        name: "sessions_quiz_id_cours_fk",
        fields: ["id_cours"],
        type: "foreign key",
        references: { table: "Cours", fields: ["id_cours"] },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
    });
};

export const down = async ({ queryInterface }) => {
    await queryInterface.removeConstraint("SessionsQuiz", "sessions_quiz_id_cours_fk");
    await queryInterface.removeColumn("SessionsQuiz", "id_cours");
    await queryInterface.dropTable("ParticipationsAnonymes");
    await queryInterface.dropTable("ReponsesAnonymes");
};
