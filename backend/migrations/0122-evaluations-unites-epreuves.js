// Ajoute les unités, le catalogue et les épreuves figées à chaque base d'école.
import { DataTypes, QueryTypes } from "sequelize";

const MAQUETTES = "MaquettesEvaluation";
const MODULES = "ModulesEvaluation";
const EPREUVES = "EpreuvesEvaluation";
const RESULTATS = "ResultatsEvaluation";
const UNITES = "UnitesEvaluation";
const TYPES = "TypesEpreuveEvaluation";
const PUBLIEES = "EpreuvesPublieesEvaluation";

const requis = (type) => ({ type, allowNull: false });
const cle = { ...requis(DataTypes.INTEGER), primaryKey: true, autoIncrement: true };
const entier = requis(DataTypes.INTEGER);
const ordre = requis(DataTypes.INTEGER.UNSIGNED);
const montant = requis(DataTypes.DECIMAL(14, 6));
const texte = requis(DataTypes.STRING(255));
const horodatage = requis(DataTypes.DATE);

const tables = [
    [UNITES, {
        id_unite: cle, id_contexte: entier, id_maquette: entier, libelle: texte, credits: montant, coefficient: montant, ordre,
    }],
    [TYPES, {
        id_type_epreuve: cle, code: requis(DataTypes.STRING(80)), libelle: texte, ordre,
        actif: { ...requis(DataTypes.BOOLEAN), defaultValue: true },
    }],
    [PUBLIEES, {
        id_epreuve_publiee: cle, id_resultat: entier, id_epreuve: entier, id_unite: entier, id_module: entier,
        libelle: texte, libelle_unite: texte, libelle_matiere: texte, type: texte,
        date: DataTypes.DATEONLY, tentative: requis(DataTypes.TINYINT.UNSIGNED),
        etat: requis(DataTypes.ENUM("note", "absent")), bareme: montant,
        note: DataTypes.DECIMAL(14, 6), note_retenue: DataTypes.DECIMAL(14, 6),
    }],
];

const ajouts = [
    [MAQUETTES, "mode_unites", { ...requis(DataTypes.BOOLEAN), defaultValue: false }, "`mode_unites` <> 0"],
    [MODULES, "id_unite", DataTypes.INTEGER],
    [EPREUVES, "id_type_epreuve", DataTypes.INTEGER],
    [EPREUVES, "libelle_type", DataTypes.STRING(255)],
    [EPREUVES, "date_epreuve", DataTypes.DATEONLY],
    [EPREUVES, "date_rattrapage", DataTypes.DATEONLY],
    [RESULTATS, "lignes_unites", DataTypes.JSON],
    [RESULTATS, "echelle_publiee", DataTypes.DECIMAL(14, 6)],
];

const index = [
    [UNITES, "vsc08_0122_unite_ordre", ["id_maquette", "ordre"], true],
    [UNITES, "vsc08_0122_unite_contexte", ["id_contexte", "id_maquette", "id_unite"], true],
    [TYPES, "vsc08_0122_type_code", ["code"], true],
    [MODULES, "vsc08_0122_module_unite", ["id_contexte", "id_maquette", "id_unite"]],
    [EPREUVES, "vsc08_0122_epreuve_type", ["id_type_epreuve"]],
    [PUBLIEES, "vsc08_0122_tentative", ["id_resultat", "id_epreuve", "tentative"], true],
    [PUBLIEES, "vsc08_0122_date", ["date", "id_epreuve_publiee"]],
];

const liens = [
    [UNITES, "vsc08_0122_fk_maquette", ["id_contexte", "id_maquette"], MAQUETTES, ["id_contexte", "id_maquette"]],
    [MODULES, "vsc08_0122_fk_unite", ["id_contexte", "id_maquette", "id_unite"], UNITES, ["id_contexte", "id_maquette", "id_unite"]],
    [EPREUVES, "vsc08_0122_fk_type", ["id_type_epreuve"], TYPES, ["id_type_epreuve"]],
    [PUBLIEES, "vsc08_0122_fk_resultat", ["id_resultat"], RESULTATS, ["id_resultat"]],
];

const verifications = [
    [UNITES, "vsc08_0122_unite_valeurs", "coefficient > 0 AND credits >= 0 AND ordre >= 0"],
    [PUBLIEES, "vsc08_0122_tentative_valeurs", "tentative IN (1, 2) AND bareme > 0"],
    [PUBLIEES, "vsc08_0122_note_valeurs", `(etat = 'absent' AND note IS NULL AND note_retenue IS NULL)
        OR (etat = 'note' AND note IS NOT NULL AND note BETWEEN 0 AND bareme
            AND (note_retenue IS NULL OR (tentative = 2 AND note_retenue BETWEEN 0 AND note)))`],
];

async function contrainteExiste(sequelize, table, nom) {
    const lignes = await sequelize.query(
        "SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?",
        { replacements: [table, nom], type: QueryTypes.SELECT },
    );
    return lignes.length > 0;
}

const indexExiste = async (qi, table, nom) => (await qi.showIndex(table)).some(({ name }) => name === nom);

async function retablirIndexMaquette(qi) {
    const indices = await qi.showIndex(MODULES);
    const champs = ["id_contexte", "id_maquette"];
    // InnoDB peut remplacer l'index implicite de la FK 0119 par le nouvel index.
    const indexHistorique = indices.some(({ name, fields }) => name !== "vsc08_0122_module_unite"
        && champs.every((champ, rang) => fields[rang]?.attribute === champ));
    if (!indexHistorique) await qi.addIndex(MODULES, champs, { name: "vsc08_fk_module_maquette" });
}

export async function up({ queryInterface: qi, sequelize = qi.sequelize }) {
    for (const [table, colonnes] of tables) {
        if (!(await qi.tableExists(table))) {
            await qi.createTable(table, { ...colonnes, createdAt: horodatage, updatedAt: horodatage });
        }
    }
    for (const [table, champ, attribut] of ajouts) {
        if (!(await qi.describeTable(table))[champ]) await qi.addColumn(table, champ, attribut);
    }
    for (const [table, name, champs, unique = false] of index) {
        if (!(await indexExiste(qi, table, name))) await qi.addIndex(table, champs, { name, unique });
    }
    for (const [table, name, fields, cible, colonnes] of liens) {
        if (!(await contrainteExiste(sequelize, table, name))) {
            await qi.addConstraint(table, {
                name, fields, type: "foreign key", references: { table: cible, fields: colonnes }, onDelete: "RESTRICT",
            });
        }
    }
    for (const [table, nom, expression] of verifications) {
        if (!(await contrainteExiste(sequelize, table, nom))) {
            await sequelize.query(`ALTER TABLE \`${table}\` ADD CONSTRAINT \`${nom}\` CHECK (${expression})`);
        }
    }
}

async function verifierVide(sequelize, table, condition = "1") {
    const [{ present }] = await sequelize.query(
        `SELECT EXISTS (SELECT 1 FROM \`${table}\` WHERE ${condition}) AS present`, { type: QueryTypes.SELECT },
    );
    if (Number(present)) throw new Error(`0122 : retour arrière refusé, ${table} contient des données de 0122.`);
}

export async function down({ queryInterface: qi, sequelize = qi.sequelize }) {
    const presentes = [];
    const colonnes = [];
    for (const [table] of tables) {
        if (!(await qi.tableExists(table))) continue;
        await verifierVide(sequelize, table);
        presentes.push(table);
    }
    for (const [table, champ, , condition = `\`${champ}\` IS NOT NULL`] of ajouts) {
        if (!(await qi.tableExists(table)) || !(await qi.describeTable(table))[champ]) continue;
        await verifierVide(sequelize, table, condition);
        colonnes.push([table, champ]);
    }
    for (const [table, nom] of [...liens].reverse()) {
        if (await contrainteExiste(sequelize, table, nom)) await qi.removeConstraint(table, nom);
    }
    for (const [table, nom] of [...index].reverse()) {
        if (presentes.includes(table)) continue;
        if (!(await qi.tableExists(table)) || !(await indexExiste(qi, table, nom))) continue;
        if (table === MODULES) await retablirIndexMaquette(qi);
        await qi.removeIndex(table, nom);
    }
    for (const [table, champ] of colonnes.reverse()) await qi.removeColumn(table, champ);
    for (const table of presentes.reverse()) await qi.dropTable(table);
}
