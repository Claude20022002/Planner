/**
 * Rôle : mesure les routes les plus utilisées (médiane, 95e centile, requêtes SQL, octets).
 * Node seul : le serveur écoute en local, les appels passent par fetch et performance.now.
 * Lit scripts/perf/sorties/reperes.json écrit par jeu.mjs. N'écrit pas le mot de passe.
 *
 * Lancement : node --cpu-prof --cpu-prof-dir=scripts/perf/sorties scripts/perf/mesurer.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./environnement.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOSSIER = path.join(RACINE, "scripts", "perf", "sorties");
const reperes = JSON.parse(fs.readFileSync(path.join(DOSSIER, "reperes.json"), "utf8"));
const PHRASE = process.env.PERF_MOT_DE_PASSE || "phrase-mesure-fictive";
const ECHANTILLONS = Number(process.env.PERF_ECHANTILLONS ?? 21);
const CHAUFFE = 2;

const { default: sequelize } = await import("../../backend/config/db.js");
const { default: app } = await import("../../backend/app.js");

let journal = null;
sequelize.options.benchmark = true;
sequelize.options.logging = (sql, ms) => {
    if (!journal) return;
    journal.push({ sql: String(sql).replace(/^Executed \([^)]*\): /, ""), ms: typeof ms === "number" ? ms : 0 });
};

const serveur = app.listen(0, "127.0.0.1");
await new Promise((resoudre) => serveur.once("listening", resoudre));
const base = `http://127.0.0.1:${serveur.address().port}`;

let journalSql = false;
let journalRetenu = "sequelize";
try {
    await sequelize.query("UPDATE performance_schema.setup_consumers SET ENABLED = 'YES' WHERE NAME LIKE 'events_statements%'");
    await sequelize.query("SELECT MAX(EVENT_ID) AS id FROM performance_schema.events_statements_history_long");
    journalSql = true;
} catch (erreur) {
    console.error(`performance_schema indisponible : ${erreur.message}`);
}

const centile = (valeurs, p) => {
    const tries = [...valeurs].sort((a, b) => a - b);
    return tries[Math.min(tries.length - 1, Math.ceil((p / 100) * tries.length) - 1)];
};
const mediane = (valeurs) => {
    const tries = [...valeurs].sort((a, b) => a - b);
    return tries[Math.floor((tries.length - 1) / 2)];
};

async function marque() {
    if (!journalSql) return 0;
    const [lignes] = await sequelize.query("SELECT IFNULL(MAX(EVENT_ID), 0) AS id FROM performance_schema.events_statements_history_long");
    return Number(lignes[0].id);
}

async function depuis(id) {
    if (!journalSql) return [];
    const [lignes] = await sequelize.query(
        `SELECT SQL_TEXT AS sql_texte, TIMER_WAIT / 1000000000 AS ms, ROWS_EXAMINED AS lignes
         FROM performance_schema.events_statements_history_long
         WHERE EVENT_ID > ? AND SQL_TEXT IS NOT NULL`,
        { replacements: [id] }
    );
    return lignes.filter((ligne) => !/events_statements_history_long|performance_schema/i.test(ligne.sql_texte));
}

async function appeler(jeton, route) {
    const entetes = { Accept: "application/json", "X-Client": "mobile" };
    if (jeton) entetes.Authorization = `Bearer ${jeton}`;
    const corps = route.corps ? JSON.stringify(route.corps) : undefined;
    if (corps) entetes["Content-Type"] = "application/json";
    const id = await marque();
    journal = [];
    const debut = performance.now();
    const reponse = await fetch(`${base}${route.url}`, { method: route.methode, headers: entetes, body: corps });
    const texte = await reponse.text();
    const duree = performance.now() - debut;
    const suivi = journal;
    journal = null;
    const sql = await depuis(id);
    // Le journal Sequelize voit chaque requête du processus. performance_schema omet souvent
    // les exécutions préparées (SQL_TEXT vide) : on ne l'utilise que s'il en voit davantage.
    const vues = suivi.map((ligne) => ({ sql_texte: ligne.sql, ms: ligne.ms, lignes: null }));
    const requetes = sql.length > vues.length ? sql : vues;
    if (sql.length > vues.length) journalRetenu = "performance_schema";
    return { statut: reponse.status, ms: duree, octets: Buffer.byteLength(texte), requetes, apercu: texte.slice(0, 180) };
}

const jetonDe = async (identifiant) => {
    const reponse = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Client": "mobile" },
        body: JSON.stringify({ identifiant, password: PHRASE }),
    });
    const corps = await reponse.json();
    if (!reponse.ok || !corps.access_token) throw new Error(`Connexion ${identifiant} : ${reponse.status} ${JSON.stringify(corps).slice(0, 200)}`);
    return corps.access_token;
};

const { etudiant, enseignant, admin } = reperes;
const jetonEtudiant = await jetonDe(etudiant.identifiant);
const jetonEnseignant = await jetonDe(enseignant.identifiant);
const jetonAdmin = await jetonDe(admin.identifiant);
const du = reperes.lundi;
const au = reperes.dimanche;

const routes = [
    { nom: "Connexion étudiant", role: "etudiant", methode: "POST", url: "/api/auth/login", corps: { identifiant: etudiant.identifiant, password: PHRASE }, jeton: null },
    { nom: "Session (moi)", role: "etudiant", methode: "GET", url: "/api/auth/me", jeton: jetonEtudiant },
    { nom: "Aujourd'hui", role: "etudiant", methode: "GET", url: `/api/emplois-du-temps/moi?du=${reperes.jour}&au=${reperes.jour}`, jeton: jetonEtudiant },
    { nom: "Semaine étudiant", role: "etudiant", methode: "GET", url: `/api/emplois-du-temps/moi?du=${du}&au=${au}`, jeton: jetonEtudiant },
    { nom: "Semaine enseignant", role: "enseignant", methode: "GET", url: `/api/emplois-du-temps/enseignant/moi?du=${du}&au=${au}`, jeton: jetonEnseignant },
    { nom: "Notifications", role: "etudiant", methode: "GET", url: `/api/notifications/user/${etudiant.id}`, jeton: jetonEtudiant },
    { nom: "Notifications non lues", role: "etudiant", methode: "GET", url: `/api/notifications/user/${etudiant.id}/non-lues`, jeton: jetonEtudiant },
    { nom: "Absences", role: "etudiant", methode: "GET", url: "/api/justificatifs/absences", jeton: jetonEtudiant },
    { nom: "Présences de l'étudiant", role: "etudiant", methode: "GET", url: "/api/presences/miennes", jeton: jetonEtudiant },
    { nom: "Résultats publiés", role: "etudiant", methode: "GET", url: "/api/evaluations/mes-publications", jeton: jetonEtudiant },
    { nom: "Mes cours", role: "etudiant", methode: "GET", url: "/api/etudiant/cours", jeton: jetonEtudiant },
    { nom: "Supports de cours", role: "etudiant", methode: "GET", url: `/api/classes/${reperes.coursSupports}/${reperes.groupeSupports}/supports`, jeton: jetonEtudiant },
    { nom: "Bibliothèque", role: "etudiant", methode: "GET", url: "/api/bibliotheque/documents?page=1&limit=20", jeton: jetonEtudiant },
    { nom: "Offres de stage", role: "etudiant", methode: "GET", url: "/api/offres-stage", jeton: jetonEtudiant },
    { nom: "Appel d'une séance", role: "enseignant", methode: "GET", url: `/api/presences/seances/${reperes.seanceAppel}`, jeton: jetonEnseignant },
];

const forme = (sql) => String(sql).replace(/'[^']*'/g, "?").replace(/\b\d+\b/g, "?").replace(/\s+/g, " ").trim().slice(0, 500);
const lentes = new Map();
const resultats = [];
const debutCharge = performance.now();

for (const route of routes) {
    for (let i = 0; i < CHAUFFE; i += 1) await appeler(route.jeton, route);
    const mesures = [];
    for (let i = 0; i < ECHANTILLONS; i += 1) mesures.push(await appeler(route.jeton, route));
    const ok = mesures.filter((m) => m.statut >= 200 && m.statut < 300);
    const source = ok.length ? ok : mesures;
    for (const mesure of source) {
        for (const requete of mesure.requetes) {
            if (requete.ms < 5) continue;
            const cle = forme(requete.sql_texte);
            const connue = lentes.get(cle);
            if (!connue || requete.ms > connue.ms) lentes.set(cle, { sql: String(requete.sql_texte).slice(0, 1200), ms: Math.round(requete.ms), lignes: requete.lignes, route: route.nom });
        }
    }
    const temps = source.map((m) => m.ms);
    const requetes = source.map((m) => m.requetes.length);
    resultats.push({
        nom: route.nom,
        role: route.role,
        methode: route.methode,
        url: route.url.replace(PHRASE, "***"),
        statut: source[0].statut,
        n: source.length,
        mediane_ms: Math.round(mediane(temps)),
        p95_ms: Math.round(centile(temps, 95)),
        requetes_mediane: mediane(requetes),
        sql_ms_mediane: Math.round(mediane(source.map((m) => m.requetes.reduce((s, r) => s + Number(r.ms || 0), 0)))),
        octets_mediane: mediane(source.map((m) => m.octets)),
        echec: ok.length === mesures.length ? null : mesures.find((m) => m.statut >= 300)?.apercu ?? null,
    });
    console.log(`${route.nom} ${resultats.at(-1).statut} médiane ${resultats.at(-1).mediane_ms} ms`);
}

const chargeMs = Math.round(performance.now() - debutCharge);
let generation = null;
try {
    const debut = performance.now();
    const reponse = await fetch(`${base}/api/generation-automatique/generer`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Client": "mobile", Authorization: `Bearer ${jetonAdmin}` },
        body: JSON.stringify({ id_periode: reperes.periode, duree_secondes: 10 }),
    });
    const texte = await reponse.text();
    let suite = null;
    const identifiant = Number(JSON.parse(texte).session?.id_generation_session);
    if (reponse.status === 202 && identifiant) {
        const limite = Date.now() + 20000;
        while (Date.now() < limite) {
            await new Promise((r) => setTimeout(r, 500));
            const suivi = await fetch(`${base}/api/generation-automatique/sessions/${identifiant}`, { headers: { Authorization: `Bearer ${jetonAdmin}`, "X-Client": "mobile" } });
            suite = await suivi.json();
            if (suite.status === "completed" || suite.status === "failed") break;
        }
    }
    generation = {
        statut_http: reponse.status,
        ms_http: Math.round(performance.now() - debut),
        etat: suite?.status ?? null,
        message: (suite?.last_message ?? texte).slice(0, 240),
    };
} catch (erreur) {
    generation = { statut_http: 0, ms_http: null, etat: "erreur", message: erreur.message };
}

const machine = {
    plateforme: `${os.type()} ${os.release()}`,
    processeur: os.cpus()[0]?.model ?? "inconnu",
    coeurs: os.cpus().length,
    memoire_go: Math.round(os.totalmem() / 1024 / 1024 / 1024),
    node: process.version,
};
const sortie = { machine, charge_ms: chargeMs, journal_sql: journalRetenu, routes: resultats, generation, lentes: [...lentes.values()].sort((a, b) => b.ms - a.ms).slice(0, 15) };
fs.writeFileSync(path.join(DOSSIER, "mesures.json"), JSON.stringify(sortie, null, 2));
console.log(`Charge ${chargeMs} ms, génération HTTP ${generation.statut_http} (${generation.etat})`);
await sequelize.close();
serveur.close();
process.exit(0);
