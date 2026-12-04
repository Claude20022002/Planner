/** MOT-14 : ajoute les deux réglages de capacité facultatifs aux salles. */
import { DataTypes } from "sequelize";

export const up = async ({ queryInterface }) => {
    const colonnes = await queryInterface.describeTable("Salles");
    for (const nom of ["marge_places", "capacite_max"]) {
        if (!colonnes[nom]) await queryInterface.addColumn("Salles", nom, { type: DataTypes.INTEGER, allowNull: true });
    }
};

export const down = async () => {
    throw new Error("La migration 0100 est additive : conserver les colonnes lors d'un retour du code.");
};
