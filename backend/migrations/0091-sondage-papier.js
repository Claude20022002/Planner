/**
 * EP-18 sondage papier : voix ramassées hors ligne, par choix.
 * Défaut 0 pour les sondages déjà présents (étendre, puis contracter).
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    await queryInterface.addColumn("SondagesChoix", "papier", {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    });
};

export const down = async ({ queryInterface }) => {
    await queryInterface.removeColumn("SondagesChoix", "papier");
};
