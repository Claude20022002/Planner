// Capture et restitue les lignes de migration dans le dossier temporaire du lot Jest.
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { deserialize, serialize } from "node:v8";
import { identifiantSql, sansClesEtrangeres } from "./connexionBaseTest.js";
import { estHistoriqueMigrations, lireCompteurs } from "./schemaBaseTest.js";

export const dossierPhoto = () => process.env.QUA20_DOSSIER_PHOTO;
export const fichierPhoto = (dossier) => join(dossier, "base.v8");
export const invaliderPhoto = (dossier) => rm(fichierPhoto(dossier), { force: true });

export async function lirePhoto(dossier) {
    let octets;
    try {
        octets = await readFile(fichierPhoto(dossier));
    } catch (erreur) {
        if (erreur.code === "ENOENT") return null;
        throw erreur;
    }
    try {
        return deserialize(octets);
    } catch {
        return null;
    }
}

export async function ecrirePhoto(dossier, photo) {
    const temporaire = join(dossier, "base.en-cours");
    try {
        await writeFile(temporaire, serialize(photo), { flag: "wx", mode: 0o600 });
        await rename(temporaire, fichierPhoto(dossier));
    } finally {
        await rm(temporaire, { force: true });
    }
}

const typesRestituables = new Set([
    "tinyint", "smallint", "mediumint", "int", "bigint", "decimal", "float", "double", "bit",
    "date", "datetime", "timestamp", "time", "year",
    "char", "varchar", "tinytext", "text", "mediumtext", "longtext", "enum", "set", "json",
    "binary", "varbinary", "tinyblob", "blob", "mediumblob", "longblob",
]);

const tablesOrdinaires = (schema) => schema.tables.filter(({ type, nom }) =>
    type === "BASE TABLE" && !estHistoriqueMigrations(nom),
);

export async function photographier(connexion, identite, migrations, schema) {
    // Les insertions de restauration déclencheraient à nouveau les effets de ces déclencheurs.
    if (schema.declencheurs.length) return null;

    const donnees = [];
    for (const { nom } of tablesOrdinaires(schema)) {
        const colonnes = schema.colonnes.filter((colonne) =>
            colonne.tableNom === nom && !colonne.GENERATION_EXPRESSION,
        );
        if (colonnes.some(({ type }) => !typesRestituables.has(type))) return null;

        const selection = colonnes.map(({ nom: champ, type }) => {
            const identifiant = identifiantSql(champ);
            return type === "bit" ? `CAST(${identifiant} AS UNSIGNED)` : identifiant;
        });
        // Le protocole binaire préserve aussi la valeur exacte des FLOAT et DOUBLE.
        const [lignes] = await connexion.execute({
            sql: `SELECT ${selection.join(", ")} FROM ${identifiantSql(nom)}`,
            rowsAsArray: true,
            jsonStrings: true,
        }, []);
        if (lignes.length) donnees.push({ nom, colonnes: colonnes.map(({ nom: champ, type }) => ({ champ, type })), lignes });
    }
    return { identite, migrations, schema, compteurs: await lireCompteurs(connexion), donnees };
}

export async function restaurerPhoto(connexion, photo) {
    await connexion.query(`SET SESSION sql_mode =
        CONCAT_WS(',', NULLIF(@@SESSION.sql_mode, ''), 'NO_AUTO_VALUE_ON_ZERO')`);
    await sansClesEtrangeres(connexion, async () => {
        for (const { nom } of tablesOrdinaires(photo.schema)) {
            await connexion.query(`TRUNCATE TABLE ${identifiantSql(nom)}`);
        }
        for (const { nom, colonnes, lignes } of photo.donnees) {
            const champs = colonnes.map(({ champ }) => identifiantSql(champ)).join(", ");
            const parametres = colonnes.map(({ type }) => type === "bit" ? "CAST(? AS UNSIGNED)" : "?").join(", ");
            const sql = `INSERT INTO ${identifiantSql(nom)} (${champs}) VALUES (${parametres})`;
            for (const ligne of lignes) await connexion.execute(sql, ligne);
        }

        const actuels = new Map((await lireCompteurs(connexion)).map(({ nom, prochain }) => [nom, prochain]));
        for (const { nom, prochain } of photo.compteurs) {
            if (actuels.get(nom) !== prochain) {
                if (!/^[1-9]\d*$/.test(prochain)) throw new Error("Compteur AUTO_INCREMENT invalide.");
                await connexion.query(`ALTER TABLE ${identifiantSql(nom)} AUTO_INCREMENT = ${prochain}`);
            }
        }
    });
}
