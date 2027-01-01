// Rôle : COU-19 (plan validé par le chef le 31 déc.) : la nature du travail d'un devoir, qui fixe les formats de copie acceptés.
// Colonne facultative : vide veut dire « autre travail », donc les devoirs existants ne changent pas.
import { DataTypes, QueryTypes } from "sequelize";

const COLONNE = "nature";

export const up = async ({ queryInterface: qi }) => {
    const devoirs = await qi.describeTable("Devoirs");
    if (!devoirs[COLONNE]) await qi.addColumn("Devoirs", COLONNE, { type: DataTypes.STRING(20), allowNull: true });
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const devoirs = await qi.describeTable("Devoirs");
    if (!devoirs[COLONNE]) return;
    const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM Devoirs WHERE ${COLONNE} IS NOT NULL) AS present`, { type: QueryTypes.SELECT });
    if (Number(present)) throw new Error("0140 : retour arrière refusé, des devoirs portent encore une nature.");
    await qi.removeColumn("Devoirs", COLONNE);
};
