// S3. Ajoute les liens de Bibliothèque à chaque base d'établissement et protège les liens présents au retour arrière.
import { DataTypes, QueryTypes } from "sequelize";

const TABLE = "LiensBibliotheque";
const INDEX = "liens_bibliotheque_actifs_tries";

/** Installe une table vide et son index si une exécution précédente a été interrompue. */
export const up = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(TABLE))) {
        await queryInterface.createTable(TABLE, {
            id_lien: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
            uid: { type: DataTypes.CHAR(36), allowNull: false, unique: true },
            titre: { type: DataTypes.STRING(200), allowNull: false },
            adresse: { type: DataTypes.STRING(2048), allowNull: false },
            description: { type: DataTypes.TEXT, allowNull: true },
            public_vise: { type: DataTypes.ENUM("tous", "etudiants", "enseignants"), allowNull: false },
            actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        });
    }
    if (!(await queryInterface.showIndex(TABLE)).some(({ name }) => name === INDEX)) {
        await queryInterface.addIndex(TABLE, ["actif", "titre", "uid"], { name: INDEX });
    }
};

/** Protège les liens déjà saisis, y compris les liens retirés. */
export const down = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(TABLE))) return;
    const lignes = await queryInterface.sequelize.query("SELECT id_lien FROM LiensBibliotheque LIMIT 1", { type: QueryTypes.SELECT });
    if (lignes.length) throw new Error("La Bibliothèque contient des liens. Conservez la table pour revenir à la version précédente.");
    await queryInterface.dropTable(TABLE);
};
