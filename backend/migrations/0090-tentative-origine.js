/**
 * EP-18 copie saisie : une tentative peut venir de l'élève ou être saisie par l'enseignant.
 * Défaut `eleve` pour toutes les lignes déjà présentes (étendre, puis contracter).
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    await queryInterface.addColumn("TentativesQuiz", "origine", {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "eleve",
    });
};

export const down = async ({ queryInterface }) => {
    await queryInterface.removeColumn("TentativesQuiz", "origine");
};
