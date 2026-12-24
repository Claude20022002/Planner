// Rôle : ajouter les signatures de service et le texte figé dans les annonces publiées.
import { DataTypes, QueryTypes } from "sequelize";

const TABLE = "SignaturesAnnonces";

export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    await sequelize.query(`CREATE TABLE IF NOT EXISTS \`${TABLE}\` (
        id_signature INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        service VARCHAR(150) NOT NULL,
        texte VARCHAR(2000) NOT NULL,
        telephone VARCHAR(40) NULL,
        email VARCHAR(254) NULL,
        active TINYINT(1) NOT NULL DEFAULT 1,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL,
        UNIQUE KEY signature_service (service)
    ) ENGINE=InnoDB`);
    if (!(await qi.describeTable("Annonces")).signature) {
        await qi.addColumn("Annonces", "signature", { type: DataTypes.TEXT, allowNull: true });
    }
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const catalogue = await qi.tableExists(TABLE);
    const copie = Boolean((await qi.describeTable("Annonces")).signature);
    for (const [existe, source] of [
        [catalogue, "SignaturesAnnonces"],
        [copie, "Annonces WHERE signature IS NOT NULL"],
    ]) {
        if (!existe) continue;
        const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM ${source}) AS present`, { type: QueryTypes.SELECT });
        if (Number(present)) throw new Error("0126 : retour arrière refusé, des signatures sont encore présentes.");
    }
    if (copie) await qi.removeColumn("Annonces", "signature");
    if (catalogue) await qi.dropTable(TABLE);
};
