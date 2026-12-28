// Rôle : COU-17 (validé par le chef le 28 déc.) : règles de dépôt d'un devoir, soit types de fichier, poids et points à vérifier.
// Colonnes facultatives : vide veut dire « ce que Planner accepte », donc les devoirs existants ne changent pas.
import { DataTypes, QueryTypes } from "sequelize";

const COLONNES = {
    types_acceptes: DataTypes.JSON,
    poids_max_mo: DataTypes.INTEGER,
    points_a_verifier: DataTypes.JSON,
};

export const up = async ({ queryInterface: qi }) => {
    const devoirs = await qi.describeTable("Devoirs");
    for (const [nom, type] of Object.entries(COLONNES)) {
        if (!devoirs[nom]) await qi.addColumn("Devoirs", nom, { type, allowNull: true });
    }
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const devoirs = await qi.describeTable("Devoirs");
    const presentes = Object.keys(COLONNES).filter((nom) => devoirs[nom]);
    if (!presentes.length) return;
    const posee = presentes.map((nom) => `${nom} IS NOT NULL`).join(" OR ");
    const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM Devoirs WHERE ${posee}) AS present`, { type: QueryTypes.SELECT });
    if (Number(present)) throw new Error("0138 : retour arrière refusé, des règles de dépôt sont encore posées.");
    for (const nom of presentes) await qi.removeColumn("Devoirs", nom);
};
