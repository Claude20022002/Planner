// Rôle : COU-02, lot 2 (validé par le chef le 27 déc.) : la règle de retard d'un devoir et les délais accordés à un étudiant.
// Les devoirs existants gardent la règle d'aujourd'hui : une copie tardive est acceptée et marquée en retard.
import { DataTypes, QueryTypes } from "sequelize";

const TABLE = "DelaisDevoirs";

export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const devoirs = await qi.describeTable("Devoirs");
    if (!devoirs.regle_retard) {
        await qi.addColumn("Devoirs", "regle_retard", { type: DataTypes.ENUM("accepter", "delai", "fermer"), allowNull: false, defaultValue: "accepter" });
    }
    if (!devoirs.date_fermeture) {
        await qi.addColumn("Devoirs", "date_fermeture", { type: DataTypes.DATE, allowNull: true });
    }
    await sequelize.query(`CREATE TABLE IF NOT EXISTS \`${TABLE}\` (
        id_devoir INT NOT NULL,
        id_user INT NOT NULL,
        jusqu_au DATETIME NOT NULL,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL,
        PRIMARY KEY (id_devoir, id_user),
        KEY delais_devoirs_user (id_user),
        FOREIGN KEY (id_devoir) REFERENCES Devoirs (id_devoir) ON DELETE CASCADE,
        FOREIGN KEY (id_user) REFERENCES Users (id_user) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const devoirs = await qi.describeTable("Devoirs");
    const table = await qi.tableExists(TABLE);
    for (const [existe, source] of [
        [table, TABLE],
        [Boolean(devoirs.regle_retard), "Devoirs WHERE regle_retard <> 'accepter'"],
    ]) {
        if (!existe) continue;
        const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM ${source}) AS present`, { type: QueryTypes.SELECT });
        if (Number(present)) throw new Error("0136 : retour arrière refusé, des règles de retard ou des délais sont encore posés.");
    }
    if (table) await qi.dropTable(TABLE);
    if (devoirs.date_fermeture) await qi.removeColumn("Devoirs", "date_fermeture");
    if (devoirs.regle_retard) await qi.removeColumn("Devoirs", "regle_retard");
};
