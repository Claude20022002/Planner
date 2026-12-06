/** MOT-14 : ajoute les deux réglages de capacité facultatifs aux salles. */
import { DataTypes } from "sequelize";

export const up = async ({ queryInterface }) => {
    const colonnes = await queryInterface.describeTable("Salles");
    for (const nom of ["marge_places", "capacite_max"]) {
        if (!colonnes[nom]) await queryInterface.addColumn("Salles", nom, { type: DataTypes.INTEGER, allowNull: true });
    }
};

export const down = async ({ queryInterface }) => {
    const [[{ total }]] = await queryInterface.sequelize.query(
        "SELECT COUNT(*) AS total FROM Salles WHERE marge_places IS NOT NULL OR capacite_max IS NOT NULL"
    );
    if (Number(total) > 0) throw new Error("0100 (descente) : des salles ont une marge ou un plafond saisis ; retirez-les avant");
    await queryInterface.removeColumn("Salles", "capacite_max");
    await queryInterface.removeColumn("Salles", "marge_places");
};
