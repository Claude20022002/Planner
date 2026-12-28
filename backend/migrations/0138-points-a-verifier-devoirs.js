// Rôle : COU-17 (plan révisé, validé par le chef le 28 déc.) : points que l'étudiant vérifie avant de rendre sa copie.
// Colonne facultative : vide veut dire « aucun point », donc les devoirs existants ne changent pas.
import { DataTypes, QueryTypes } from "sequelize";

const COLONNE = "points_a_verifier";

export const up = async ({ queryInterface: qi }) => {
    const devoirs = await qi.describeTable("Devoirs");
    if (!devoirs[COLONNE]) await qi.addColumn("Devoirs", COLONNE, { type: DataTypes.JSON, allowNull: true });
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const devoirs = await qi.describeTable("Devoirs");
    if (!devoirs[COLONNE]) return;
    const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM Devoirs WHERE ${COLONNE} IS NOT NULL) AS present`, { type: QueryTypes.SELECT });
    if (Number(present)) throw new Error("0138 : retour arrière refusé, des devoirs portent encore des points à vérifier.");
    await qi.removeColumn("Devoirs", COLONNE);
};
