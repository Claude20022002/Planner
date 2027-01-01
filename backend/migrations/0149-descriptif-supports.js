// Rôle : COU-21, avenant 1 (validé par le chef le 1er janv. 2027) : le descriptif d'un support de cours, lu par les étudiants sous le titre.
// Colonne facultative : vide veut dire « sans descriptif », donc les supports existants ne changent pas.
import { DataTypes, QueryTypes } from "sequelize";

const COLONNE = "description";

export const up = async ({ queryInterface: qi }) => {
    const supports = await qi.describeTable("SupportsCours");
    if (!supports[COLONNE]) await qi.addColumn("SupportsCours", COLONNE, { type: DataTypes.STRING(300), allowNull: true });
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const supports = await qi.describeTable("SupportsCours");
    if (!supports[COLONNE]) return;
    const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM SupportsCours WHERE ${COLONNE} IS NOT NULL) AS present`, { type: QueryTypes.SELECT });
    if (Number(present)) throw new Error("0149 : retour arrière refusé, des supports portent encore un descriptif.");
    await qi.removeColumn("SupportsCours", COLONNE);
};
