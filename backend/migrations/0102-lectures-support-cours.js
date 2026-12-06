/** COU-05 : installe le relevé des premières ouvertures, éteint dans chaque école. */
import { DataTypes } from "sequelize";

const configuration = "ConfigurationEtablissement";
const table = "LecturesSupportsCours";
const reglage = "lectures_supports_actives";
const index = [
    ["lectures_supports_ouvert_le", "ouvert_le"],
    ["lectures_supports_etudiant", "id_user_etudiant"],
];

const cle = (model, key) => ({
    type: DataTypes.INTEGER, allowNull: false, primaryKey: true,
    references: { model, key }, onDelete: "CASCADE", onUpdate: "CASCADE",
});

export const up = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(table))) {
        await queryInterface.createTable(table, {
            id_support: cle("SupportsCours", "id_support"),
            id_user_etudiant: cle("Users", "id_user"),
            ouvert_le: { type: DataTypes.DATE(3), allowNull: false },
        });
    }
    const existants = await queryInterface.showIndex(table);
    for (const [name, champ] of index) {
        if (!existants.some((i) => i.name === name)) await queryInterface.addIndex(table, [champ], { name });
    }
    if (!(await queryInterface.describeTable(configuration))[reglage]) {
        await queryInterface.addColumn(configuration, reglage, { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
    }
};

export const down = async ({ queryInterface, sequelize }) => {
    const aReglage = Boolean((await queryInterface.describeTable(configuration))[reglage]);
    const aTable = await queryInterface.tableExists(table);
    if (aReglage) {
        const [actifs] = await sequelize.query("SELECT 1 FROM ConfigurationEtablissement WHERE lectures_supports_actives = TRUE LIMIT 1");
        if (actifs.length) throw new Error("0102 : désactivez les ouvertures avant de retirer le schéma");
    }
    if (aTable) {
        const [traces] = await sequelize.query("SELECT 1 FROM LecturesSupportsCours LIMIT 1");
        if (traces.length) throw new Error("0102 : des ouvertures sont encore conservées");
    }
    if (aReglage) await queryInterface.removeColumn(configuration, reglage);
    if (aTable) await queryInterface.dropTable(table);
};
