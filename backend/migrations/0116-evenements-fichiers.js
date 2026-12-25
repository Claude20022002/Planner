// EDT S1 : fichiers privés des événements, dans la base de chaque école.
import { DataTypes } from "sequelize";

const TABLE = "EvenementsFichiers";

export const up = async ({ queryInterface }) => {
    if (await queryInterface.tableExists(TABLE)) return;
    await queryInterface.createTable(TABLE, {
        id_evenement: {
            type: DataTypes.INTEGER, primaryKey: true, allowNull: false,
            references: { model: "Evenements", key: "id_evenement" }, onDelete: "CASCADE",
        },
        rang: { type: DataTypes.TINYINT.UNSIGNED, primaryKey: true, allowNull: false },
        nom: { type: DataTypes.STRING(200), allowNull: false },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        taille: { type: DataTypes.INTEGER, allowNull: false },
        contenu: { type: DataTypes.BLOB("medium"), allowNull: false },
        empreinte: { type: DataTypes.CHAR(64), allowNull: false },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
    });
};

export const down = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(TABLE))) return;
    const [[{ present }]] = await queryInterface.sequelize.query("SELECT EXISTS (SELECT 1 FROM EvenementsFichiers) AS present");
    if (Number(present)) throw new Error("0116 : retour arrière refusé, des fichiers d’événements sont encore présents.");
    await queryInterface.dropTable(TABLE);
};
