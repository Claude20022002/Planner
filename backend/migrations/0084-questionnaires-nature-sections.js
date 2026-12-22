/**
 * QJE-14a : nature, sections et sauts partagés par les quiz notés et les questionnaires.
 * Additive : les lignes déjà en base deviennent des quiz nominatifs, sans section.
 * `questionnaires_actifs` reste faux partout. `down` retire la clé, la table, puis les colonnes.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.addColumn("Questionnaires", "nature", { type: DataTypes.STRING(20), allowNull: false, defaultValue: "quiz" });
    await queryInterface.addColumn("Questionnaires", "anonyme", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });

    await queryInterface.createTable("SectionsQuestionnaire", {
        id_section: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_questionnaire: { type: DataTypes.INTEGER, allowNull: false, references: { model: "Questionnaires", key: "id_questionnaire" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
        ordre: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        titre: { type: DataTypes.STRING(200), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        suite: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "suivante" },
        id_section_suite: { type: DataTypes.INTEGER, allowNull: true },
        ...dates,
    });
    await queryInterface.addIndex("SectionsQuestionnaire", ["id_questionnaire", "ordre"], { name: "sections_questionnaire_ordre" });

    await queryInterface.addColumn("QuestionsQuestionnaire", "id_section", { type: DataTypes.INTEGER, allowNull: true });
    await queryInterface.addConstraint("QuestionsQuestionnaire", {
        name: "questions_id_section_fk",
        fields: ["id_section"],
        type: "foreign key",
        references: { table: "SectionsQuestionnaire", fields: ["id_section"] },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
    });
    await queryInterface.addColumn("QuestionsQuestionnaire", "obligatoire", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
    await queryInterface.addColumn("QuestionsQuestionnaire", "sauts", { type: DataTypes.JSON, allowNull: true });

    await queryInterface.addColumn("SessionsQuiz", "nature", { type: DataTypes.STRING(20), allowNull: false, defaultValue: "quiz" });
    await queryInterface.addColumn("SessionsQuiz", "anonyme", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
    await queryInterface.addColumn("SessionsQuiz", "sections", { type: DataTypes.JSON, allowNull: true });
    await queryInterface.addColumn("SessionsQuiz", "close_le", { type: DataTypes.DATEONLY, allowNull: true });

    await queryInterface.addColumn("ConfigurationEtablissement", "questionnaires_actifs", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
};

export const down = async ({ queryInterface }) => {
    await queryInterface.removeConstraint("QuestionsQuestionnaire", "questions_id_section_fk");
    await queryInterface.removeColumn("QuestionsQuestionnaire", "id_section");
    await queryInterface.dropTable("SectionsQuestionnaire");
    await queryInterface.removeColumn("QuestionsQuestionnaire", "obligatoire");
    await queryInterface.removeColumn("QuestionsQuestionnaire", "sauts");
    await queryInterface.removeColumn("Questionnaires", "nature");
    await queryInterface.removeColumn("Questionnaires", "anonyme");
    await queryInterface.removeColumn("SessionsQuiz", "nature");
    await queryInterface.removeColumn("SessionsQuiz", "anonyme");
    await queryInterface.removeColumn("SessionsQuiz", "sections");
    await queryInterface.removeColumn("SessionsQuiz", "close_le");
    await queryInterface.removeColumn("ConfigurationEtablissement", "questionnaires_actifs");
};
