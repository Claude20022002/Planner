// Rôle : COU-16, lot 1, et MOB-24, lot B (validés par le chef les 26 et 27 déc.) : le thème d'un devoir, la nature et l'objectif d'une section, le titre d'un enseignant.
// Quatre colonnes facultatives, aucune ligne modifiée : un devoir déjà donné reste sans thème.
import { DataTypes, QueryTypes } from "sequelize";

const TEXTES = [
    ["FicheEnseignant", "titre", 10],
    ["SectionsCours", "nature", 10],
    ["SectionsCours", "objectif", 300],
];
const CLE = "devoirs_section";

const existe = async (qi, table, colonne) => Boolean((await qi.describeTable(table))[colonne]);

export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    for (const [table, colonne, taille] of TEXTES) {
        if (!(await existe(qi, table, colonne))) await qi.addColumn(table, colonne, { type: DataTypes.STRING(taille), allowNull: true });
    }
    if (!(await existe(qi, "Devoirs", "id_section"))) {
        await sequelize.query(`ALTER TABLE Devoirs ADD COLUMN id_section INT NULL,
            ADD KEY ${CLE} (id_section),
            ADD CONSTRAINT ${CLE} FOREIGN KEY (id_section) REFERENCES SectionsCours (id_section) ON DELETE SET NULL`);
    }
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const presentes = [];
    for (const [table, colonne] of [...TEXTES, ["Devoirs", "id_section"]]) {
        if (await existe(qi, table, colonne)) presentes.push([table, colonne]);
    }
    for (const [table, colonne] of presentes) {
        const [{ present }] = await sequelize.query(`SELECT EXISTS (SELECT 1 FROM ${table} WHERE ${colonne} IS NOT NULL) AS present`, { type: QueryTypes.SELECT });
        if (Number(present)) throw new Error(`0135 : retour arrière refusé, ${table}.${colonne} contient encore des valeurs.`);
    }
    for (const [table, colonne] of presentes) {
        if (table === "Devoirs") await sequelize.query(`ALTER TABLE Devoirs DROP FOREIGN KEY ${CLE}, DROP KEY ${CLE}, DROP COLUMN id_section`);
        else await qi.removeColumn(table, colonne);
    }
};
