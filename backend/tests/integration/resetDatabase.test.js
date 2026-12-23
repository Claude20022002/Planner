// Garde la remise à zéro rapide équivalente à une reconstruction et vérifie ses replis.
import { jest } from "@jest/globals";
import { readFile, writeFile } from "node:fs/promises";
import { deserialize, serialize } from "node:v8";
import sequelize from "../../config/db.js";
import { migrator } from "../../migrations/migrator.js";
import { Campus } from "../../models/index.js";
import { avecConnexionDeTest, identifiantSql } from "./helpers/connexionBaseTest.js";
import { dossierPhoto, fichierPhoto, invaliderPhoto } from "./helpers/photoBaseTest.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";

const delaiReconstruction = 400_000;

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});
afterAll(closeDatabase);

// SHOW CREATE donne une définition indépendante du relevé de métadonnées utilisé par le reset.
// Lire les octets rend la comparaison exacte, y compris pour les dates, les JSON et les décimaux.
async function releverBase() {
    return avecConnexionDeTest(async (connexion) => {
        await connexion.query("SET SESSION information_schema_stats_expiry = 0");
        const [tables] = await connexion.query({ sql: "SHOW FULL TABLES", rowsAsArray: true });
        const etat = {};
        for (const [nom, type] of tables) {
            const table = identifiantSql(nom);
            const objet = type === "VIEW" ? "VIEW" : "TABLE";
            const [[definition]] = await connexion.query({ sql: `SHOW CREATE ${objet} ${table}`, rowsAsArray: true });
            if (type === "VIEW") {
                etat[nom] = { definition };
                continue;
            }

            const [[{ prochain }]] = await connexion.execute(
                `SELECT CAST(AUTO_INCREMENT AS CHAR) AS prochain FROM information_schema.TABLES
                   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
                [nom],
            );
            const [colonnes] = await connexion.query(`SHOW FULL COLUMNS FROM ${table}`);
            const expressions = colonnes.map(({ Field }) => `HEX(CAST(${identifiantSql(Field)} AS BINARY))`);
            const [lignes] = await connexion.query({
                sql: `SELECT ${expressions.join(", ")} FROM ${table}`,
                rowsAsArray: true,
            });
            etat[nom] = { definition, prochain, lignes: lignes.map((ligne) => JSON.stringify(ligne)).sort() };
        }
        return etat;
    });
}

async function modifierPhoto(modifier) {
    const chemin = fichierPhoto(dossierPhoto());
    const photo = deserialize(await readFile(chemin));
    modifier(photo);
    await writeFile(chemin, serialize(photo));
}

const estConfiguration = ({ nom }) => nom.toLowerCase() === "configurationetablissement";
const etatTable = (etat, table) => etat[Object.keys(etat).find((nom) => nom.toLowerCase() === table)];

test("le reset rapide restitue tout le schéma, les données et les compteurs", async () => {
    // Les deux poses du jeu de départ doivent utiliser la même date pour les campus.
    jest.useFakeTimers({
        doNotFake: ["hrtime", "nextTick", "performance", "queueMicrotask", "setImmediate", "clearImmediate",
            "setInterval", "clearInterval", "setTimeout", "clearTimeout"],
    });
    await resetDatabase({ reconstruire: true });
    const avant = await releverBase();
    expect(etatTable(avant, "configurationetablissement").lignes).toHaveLength(1);

    await createUser("enseignant");
    await sequelize.query("UPDATE ConfigurationEtablissement SET classquiz_actif = 0 WHERE id = 1");
    await Campus.create({ id_campus: 250, code: "T", nom: "Campus temporaire" });
    const [[{ prochain }]] = await sequelize.query("SELECT MAX(id_campus) + 1 AS prochain FROM Campus");
    expect(Number(prochain)).toBeGreaterThan(Number(etatTable(avant, "campus").prochain));

    if (process.env.QUA20_PREUVE_ROUGE === "1") {
        await modifierPhoto((photo) => {
            expect(photo.donnees.some(estConfiguration)).toBe(true);
            photo.donnees = photo.donnees.filter((table) => !estConfiguration(table));
        });
    }
    const monter = jest.spyOn(migrator, "up");
    await resetDatabase();
    expect(monter).not.toHaveBeenCalled();

    const apres = await releverBase();
    expect(Object.keys(apres).sort()).toEqual(Object.keys(avant).sort());
    for (const nom of Object.keys(avant)) {
        expect({ table: nom, etat: apres[nom] }).toEqual({ table: nom, etat: avant[nom] });
    }
}, delaiReconstruction);

test("un nom ancien manquant dans SequelizeMeta déclenche une reconstruction", async () => {
    const [[{ name }]] = await sequelize.query("SELECT name FROM SequelizeMeta ORDER BY name LIMIT 1");
    await sequelize.query("DELETE FROM SequelizeMeta WHERE name = ?", { replacements: [name] });
    const monter = jest.spyOn(migrator, "up");
    await resetDatabase();
    expect(monter).toHaveBeenCalledTimes(1);
    const [lignes] = await sequelize.query("SELECT name FROM SequelizeMeta WHERE name = ?", { replacements: [name] });
    expect(lignes).toEqual([{ name }]);
}, delaiReconstruction);

test("une colonne ajoutée sans changer SequelizeMeta déclenche une reconstruction", async () => {
    await sequelize.query("ALTER TABLE Campus ADD COLUMN colonne_qua20 INT");
    const monter = jest.spyOn(migrator, "up");
    await resetDatabase();
    expect(monter).toHaveBeenCalledTimes(1);
    const [lignes] = await sequelize.query("SHOW COLUMNS FROM Campus LIKE 'colonne_qua20'");
    expect(lignes).toHaveLength(0);
}, delaiReconstruction);

test("une photo absente déclenche une reconstruction puis le reset redevient rapide", async () => {
    await invaliderPhoto(dossierPhoto());
    const monter = jest.spyOn(migrator, "up");
    await resetDatabase();
    await resetDatabase();
    expect(monter).toHaveBeenCalledTimes(1);
}, delaiReconstruction);

test("un échec de restauration invalide la photo et le reset suivant reconstruit", async () => {
    await modifierPhoto((photo) => {
        const configuration = photo.donnees.find(estConfiguration);
        configuration.lignes.push(configuration.lignes[0]);
    });
    const monter = jest.spyOn(migrator, "up");
    await expect(resetDatabase()).rejects.toMatchObject({ code: "ER_DUP_ENTRY" });
    expect(monter).not.toHaveBeenCalled();
    await expect(readFile(fichierPhoto(dossierPhoto()))).rejects.toMatchObject({ code: "ENOENT" });

    await resetDatabase();
    expect(monter).toHaveBeenCalledTimes(1);
    expect(await Campus.count()).toBe(2);
}, delaiReconstruction);

test("une base neuve est reconstruite et conserve les valeurs d’installation", async () => {
    const monter = jest.spyOn(migrator, "up");
    await resetDatabase({ neuve: true });
    expect(monter).toHaveBeenCalledTimes(1);
    expect(await Campus.count()).toBe(0);
    const [[configuration]] = await sequelize.query(
        "SELECT classquiz_actif, bibliotheque_active FROM ConfigurationEtablissement WHERE id = 1",
    );
    expect(configuration).toEqual({ classquiz_actif: 0, bibliotheque_active: 0 });
}, delaiReconstruction);
