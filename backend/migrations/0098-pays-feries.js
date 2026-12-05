/** ADM-11 : pays des jours fériés, facultatif et vide pour chaque école déjà en place. */
import { DataTypes } from "sequelize";

export const up = async ({ queryInterface }) => {
    const colonnes = await queryInterface.describeTable("ConfigurationEtablissement");
    if (!colonnes.pays_feries) {
        await queryInterface.addColumn("ConfigurationEtablissement", "pays_feries", {
            type: DataTypes.STRING(2),
            allowNull: true,
            defaultValue: null,
        });
    }
};

export const down = async ({ queryInterface }) => {
    const [[{ total }]] = await queryInterface.sequelize.query(
        "SELECT COUNT(*) AS total FROM ConfigurationEtablissement WHERE pays_feries IS NOT NULL"
    );
    if (Number(total) > 0) throw new Error("0098 (descente) : une école a choisi un pays des jours fériés ; retirez-le avant");
    await queryInterface.removeColumn("ConfigurationEtablissement", "pays_feries");
};
