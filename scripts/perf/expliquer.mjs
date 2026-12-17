/**
 * Rôle : journal lent MySQL et EXPLAIN des requêtes les plus lentes notées par mesurer.mjs.
 * N'écrit pas le mot de passe. Lit scripts/perf/sorties/mesures.json.
 *
 * Lancement : node scripts/perf/expliquer.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./environnement.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOSSIER = path.join(RACINE, "scripts", "perf", "sorties");
const mesures = JSON.parse(fs.readFileSync(path.join(DOSSIER, "mesures.json"), "utf8"));
const { default: sequelize } = await import("../../backend/config/db.js");
const SELECT = sequelize.QueryTypes.SELECT;

const variables = await sequelize.query(
    "SHOW VARIABLES WHERE Variable_name IN ('version','log_output','slow_query_log','long_query_time','slow_query_log_file')",
    { type: SELECT },
);
const valeur = (nom) => variables.find((v) => v.Variable_name === nom)?.Value;
const texte = (valeurSql) => (Buffer.isBuffer(valeurSql) ? valeurSql.toString("utf8") : String(valeurSql ?? ""));

let lent = { mode: String(valeur("log_output")), lignes: [] };
if (String(valeur("log_output")).toUpperCase().includes("TABLE")) {
    try {
        const compte = await sequelize.query("SELECT COUNT(*) AS n FROM mysql.slow_log", { type: SELECT });
        const lignes = await sequelize.query(
            `SELECT start_time, query_time, lock_time, rows_sent, rows_examined, db, LEFT(sql_text, 300) AS sql_text
             FROM mysql.slow_log ORDER BY start_time DESC LIMIT 20`,
            { type: SELECT },
        );
        lent = {
            mode: "TABLE",
            n: Number(compte[0].n),
            lignes: lignes.map((ligne) => ({ ...ligne, sql_text: texte(ligne.sql_text).slice(0, 300) })),
        };
    } catch (erreur) {
        lent = { mode: "TABLE", erreur: erreur.message };
    }
} else {
    lent = { mode: String(valeur("log_output")), message: "Le journal lent n'est pas une table : un SELECT sur mysql.slow_log ne le lit pas." };
}

const formes = [
    {
        nom: "Mes cours · une classe",
        sql: "SELECT `Cours`.`id_cours`, `filiere`.`code_filiere` FROM `Cours` AS `Cours` LEFT OUTER JOIN `Filiere` AS `filiere` ON `Cours`.`id_filiere` = `filiere`.`id_filiere` WHERE `Cours`.`id_cours` = 5",
    },
    {
        nom: "Mes cours · un groupe",
        sql: "SELECT `id_groupe`, `nom_groupe`, `id_groupe_parent`, `id_filiere` FROM `Groupes` AS `Groupe` WHERE `Groupe`.`id_groupe` = 1",
    },
];

async function planDe(sql) {
    const plan = await sequelize.query(`EXPLAIN ${sql}`, { type: SELECT });
    return plan.map((ligne) => ({
        table: ligne.table,
        type: ligne.type,
        possible_keys: ligne.possible_keys,
        key: ligne.key,
        rows: ligne.rows,
        filtered: ligne.filtered,
        Extra: ligne.Extra,
    }));
}

const expliques = [];
for (const requete of mesures.lentes.slice(0, 10)) {
    const sql = String(requete.sql).replace(/;\s*$/, "");
    if (!/^\s*SELECT/i.test(sql) || sql.includes("?")) {
        expliques.push({ ms_max: requete.ms, route: requete.route, sql: sql.slice(0, 160), explain: null, motif: "non rejouée (insertion ou paramètre)" });
        continue;
    }
    try {
        expliques.push({ ms_max: requete.ms, route: requete.route, sql: sql.slice(0, 160), explain: await planDe(sql) });
    } catch (erreur) {
        expliques.push({ ms_max: requete.ms, route: requete.route, sql: sql.slice(0, 160), explain: null, motif: erreur.message });
    }
}
for (const forme of formes) {
    try {
        expliques.push({ ms_max: null, route: forme.nom, sql: forme.sql.slice(0, 160), explain: await planDe(forme.sql) });
    } catch (erreur) {
        expliques.push({ ms_max: null, route: forme.nom, sql: forme.sql.slice(0, 160), explain: null, motif: erreur.message });
    }
}

fs.writeFileSync(path.join(DOSSIER, "explain.json"), JSON.stringify({ variables, lent, expliques }, null, 2));
console.log(JSON.stringify({ version: valeur("version"), log_output: valeur("log_output"), fichier: valeur("slow_query_log_file"), slow: valeur("slow_query_log"), seuil: valeur("long_query_time"), n_slow: lent.n ?? null }, null, 2));
await sequelize.close();
