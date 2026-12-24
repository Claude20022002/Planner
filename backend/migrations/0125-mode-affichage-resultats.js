// MOB-21 B1 : ajoute le choix entre crédits et coefficients dans chaque base d'école.
import { DataTypes } from "sequelize";

const table = "ConfigurationEtablissement";
const colonne = "mode_affichage_resultats";

export async function up({ queryInterface }) {
    const colonnes = await queryInterface.describeTable(table);
    if (!Object.hasOwn(colonnes, colonne)) {
        await queryInterface.addColumn(table, colonne, {
            type: DataTypes.ENUM("credits", "coefficients"), allowNull: false, defaultValue: "credits",
        });
    }
}

export async function down({ queryInterface }) {
    const colonnes = await queryInterface.describeTable(table);
    if (Object.hasOwn(colonnes, colonne)) await queryInterface.removeColumn(table, colonne);
}
