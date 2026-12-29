/**
 * Banc des requêtes SQL : pour chaque route principale (administration, enseignant, étudiant),
 * nombre de requêtes, temps SQL cumulé, requête la plus lente et durée totale de la réponse, sur
 * la base de banc (18 000 séances). Repère les boucles de requêtes (N+1) et, avec --explain, les
 * lectures de table entière (EXPLAIN type ALL) des requêtes lentes.
 *
 * Lancement (depuis backend/, conteneur hestim_mysql_test démarré, base créée par preparer-base.mjs) :
 *   node tests/banc/mesurer-requetes.mjs [--explain] [--seuil=20] [--filtre=stat] [--verifier]
 * --verifier (CI) : échec si une route ne répond pas 200 ou dépasse son budget de requêtes SQL
 * (une boucle N+1 introduite fait grandir le nombre de requêtes avec les données). Après une
 * optimisation, abaisser le budget de la route pour verrouiller le gain.
 * Les migrations sont appliquées au départ. Le POST du studio se mesure avec --filtre=lots sur
 * 50 séances temporaires (jeuLots.mjs), budget de 245 requêtes SQL.
 * Le banc nettoie ses séances et ses sessions après la mesure.
 */
import "./env.mjs";
import crypto from "crypto";
import request from "supertest";
import sequelize from "../../config/db.js";
import { runMigrations } from "../../migrations/migrator.js";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const SEUIL_MS = Number(args.seuil ?? 20);

await runMigrations();
const { default: app } = await import("../../app.js");
const { AuthSession, Users, Appartenir, Groupe, Periode } = await import("../../models/index.js");
const { signerJetonAcces } = await import("../../utils/jetons.js");
const { remplacerRoles } = await import("../../services/habilitations/attribution.js");
const { createUser } = await import("../integration/helpers/testApp.js");

// Journal des requêtes : chaque requête SQL et sa durée (option benchmark de Sequelize)
let journal = [];
sequelize.options.benchmark = true;
sequelize.options.logging = (sql, ms) => journal.push({ sql: sql.replace(/^Executed \([^)]*\): /, ""), ms });

// Comptes du banc : le premier admin, l'enseignant le plus chargé, un étudiant d'une promotion chargée
const [[plusCharge]] = await sequelize.query("SELECT id_user_enseignant AS id FROM Affectations GROUP BY id_user_enseignant ORDER BY COUNT(*) DESC LIMIT 1");
const [[groupeCharge]] = await sequelize.query("SELECT id_groupe AS id FROM Affectations GROUP BY id_groupe ORDER BY COUNT(*) DESC LIMIT 1");
const admin = await Users.findOne({ where: { role: "admin" }, order: [["id_user", "ASC"]] });
const enseignant = await Users.findByPk(plusCharge.id);
const appartenance = await Appartenir.findOne({ where: { id_groupe: groupeCharge.id } }) ?? (await Appartenir.findOne());
const etudiant = await Users.findByPk(appartenance.id_user_etudiant);
const [[bornes]] = await sequelize.query("SELECT MIN(date_seance) AS debut, MAX(date_seance) AS fin FROM Affectations");
const debut = String(bornes.debut).slice(0, 10);
const mois = debut.slice(0, 7);
const finMois = new Date(new Date(`${mois}-01T00:00:00Z`).setUTCMonth(new Date(`${mois}-01T00:00:00Z`).getUTCMonth() + 1) - 86400000).toISOString().slice(0, 10);
const periode = await Periode.findOne({ order: [["id_periode", "ASC"]] });
const groupe = await Groupe.findByPk(appartenance.id_groupe);

const sessions = [];
const jetonPour = async (user) => {
    const sid = crypto.randomUUID();
    sessions.push(sid);
    await AuthSession.create({ id_user: user.id_user, session_id: sid, family_id: sid, refresh_token_hash: crypto.randomBytes(16).toString("hex"), expires_at: new Date(Date.now() + 3600e3) });
    return signerJetonAcces({ sub: String(user.id_user), sid, fid: sid, role: user.role }, 3600);
};
const jetons = { admin: await jetonPour(admin), enseignant: await jetonPour(enseignant), etudiant: await jetonPour(etudiant) };

// [rôle, adresse, budget de requêtes SQL] : budgets mesurés sur la base de preparer-base.mjs
// (dont 1 requête d'authentification par appel : session et utilisateur)
const ROUTES = [
    ["admin", "/api/statistiques/dashboard", 11],
    ["admin", "/api/statistiques/kpis", 13],
    ["admin", "/api/statistiques/salles/occupation", 5],
    ["admin", "/api/statistiques/salles/frequence", 3],
    ["admin", "/api/statistiques/enseignants/charge", 6],
    ["admin", "/api/statistiques/groupes/occupation", 5],
    ["admin", "/api/statistiques/activite/heures-creuses", 4],
    ["admin", "/api/statistiques/activite/pics", 4],
    ["admin", "/api/affectations?page=1&limit=50", 5],
    ["admin", `/api/affectations?date_from=${debut}&date_to=${finMois}&limit=500`, 5],
    ["admin", `/api/emplois-du-temps/groupe/${groupe.id_groupe}?date_debut=${debut}&date_fin=${finMois}`, 4],
    ["admin", `/api/emplois-du-temps/groupe/${groupe.id_groupe}/mensuel?mois=${mois}`, 11],
    ["admin", "/api/salles", 3],
    ["admin", "/api/enseignants", 3],
    ["admin", "/api/etudiants?page=1&limit=50", 3],
    ["admin", "/api/groupes", 3],
    ["admin", "/api/groupes/arbre", 2],
    ["admin", "/api/cours", 3],
    ["admin", "/api/filieres", 3],
    ["admin", "/api/conflits", 3],
    ["admin", "/api/demandes-report", 2],
    ["admin", "/api/reservations", 2],
    ["admin", "/api/examens", 2],
    ["admin", "/api/examens/mes-surveillances", 3],
    ["admin", `/api/suivi/modules?id_periode=${periode.id_periode}`, 7],
    ["admin", `/api/suivi/enseignants?mois=${mois}`, 4],
    // 12 depuis M-4 (PR #71) : une lecture des mois publiés (EnvoisEdt), une seule quel que soit le nombre de filières
    // 13 depuis la règle des vacataires (28 déc.) : une lecture de la grille horaire, une seule quel que soit le nombre de filières
    ["admin", `/api/preparation?id_periode=${periode.id_periode}`, 13],
    ["admin", `/api/enseignements?id_periode=${periode.id_periode}`, 3],
    ["planificateur", `/api/studio-planification/indicateurs?debut=${debut}&fin=${finMois}&portee=groupe:${groupe.id_groupe}`, 5],
    ["admin", "/api/annonces/envoyees", 2],
    ["admin", "/api/presences/signalements", 3],
    // S3 : l'interrupteur de la Bibliothèque se lit dans la base de l'école (une requête par clé primaire)
    ["enseignant", "/api/auth/me", 5],
    // 5 depuis E9 (#626, 23 déc. 2026) : lecture de la version publiée, une recherche groupée des envois.
    ["enseignant", `/api/emplois-du-temps/enseignant/${enseignant.id_user}?date_debut=${debut}&date_fin=${finMois}`, 5],
    // ADM-01 (annexe R86) : l'enseignant du banc est aussi responsable pédagogique d'une filière ;
    // ses devoirs comprennent ceux des modules de sa portée, lus une fois (une requête, pas une boucle)
    ["enseignant", "/api/activites", 13],
    ["enseignant", "/api/devoirs", 3],
    ["enseignant", "/api/annonces", 6],
    ["enseignant", "/api/services/mes-services", 2],
    ["enseignant", `/api/disponibilites/enseignant/${enseignant.id_user}`, 2],
    ["enseignant", "/api/quiz/parties/en-cours", 2],
    ["etudiant", "/api/auth/me", 6], // + appartenances et année courante (filière du profil, 13 déc.)
    ["etudiant", `/api/emplois-du-temps/moi?du=${debut}&au=${finMois}`, 11],
    ["etudiant", `/api/emplois-du-temps/etudiant/${etudiant.id_user}?date_debut=${debut}&date_fin=${finMois}`, 5],
    ["etudiant", "/api/activites", 16],
    // 7 depuis ME-18 : les groupes de l'étudiant (année en cours comprise) lus une seule fois
    ["etudiant", "/api/devoirs", 7],
    ["etudiant", "/api/annonces", 6],
    ["etudiant", "/api/quiz/parties/en-cours", 2],
    ["etudiant", "/api/presences/miennes", 2],
    ["etudiant", "/api/examens/mes-examens", 6],
    ["etudiant", `/api/notifications/user/${etudiant.id_user}`, 2],
].filter(([, url]) => !args.filtre || url.includes(args.filtre));

const lignes = [];
const lentes = new Map();
let planificateur;
if (ROUTES.some(([role]) => role === "planificateur") || args.filtre === "lots") {
    planificateur = await createUser("enseignant", { email: `banc-studio-${crypto.randomUUID()}@hestim.test` });
    await remplacerRoles(admin, planificateur.id_user, {
        roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }],
    });
    jetons.planificateur = await jetonPour(planificateur);
}
const mesurer = async (role, url, budget, envoyer) => {
    journal = [];
    const t0 = performance.now();
    const res = await envoyer();
    const total = performance.now() - t0;
    const requetes = journal;
    const sqlMs = requetes.reduce((s, r) => s + r.ms, 0);
    const pire = requetes.reduce((p, r) => (r.ms > (p?.ms ?? -1) ? r : p), null);
    // Requêtes répétées à l'identique (hors valeurs) : signe d'une boucle N+1
    const formes = new Map();
    for (const r of requetes) {
        const forme = r.sql.replace(/'[^']*'/g, "?").replace(/\b\d+\b/g, "?");
        formes.set(forme, (formes.get(forme) ?? 0) + 1);
    }
    const repetee = Math.max(0, ...formes.values());
    lignes.push({ role, url: url.replace(/\?.*/, "").slice(0, 52), statut: res.status, ms: Math.round(total), requetes: requetes.length, budget, sql_ms: sqlMs, pire_ms: pire?.ms ?? 0, repetee });
    for (const r of requetes) if (r.ms >= SEUIL_MS && !lentes.has(r.sql)) lentes.set(r.sql, { ...r, route: url });
    return res;
};

for (const [role, url, budget] of ROUTES) {
    // Une première passe à blanc (caches, compilation), puis la mesure.
    const envoyer = () => request(app).get(url).set("Authorization", `Bearer ${jetons[role]}`);
    await envoyer();
    await mesurer(role, url, budget, envoyer);
}

if (args.filtre === "lots") {
    const url = "/api/studio-planification/lots";
    const modeles = await import("../../models/index.js");
    const { Affectation, Campus, HistoriqueAffectation } = modeles;
    const { decalerJour, prochainLundi } = await import("../integration/helpers/calendrierEssai.js");
    const { creerJeuDuLot } = await import("./jeuLots.mjs");
    const prefixe = crypto.randomUUID();
    const court = prefixe.slice(0, 8);
    const comptes = [];
    const jeux = [];
    // Le jeu d'intégration rattache les salles au campus N, absent de certaines bases du banc.
    const [campus, campusCree] = await Campus.findOrCreate({ where: { code: "N" }, defaults: { nom: "Campus Nord" } });
    try {
        const date = prochainLundi();
        for (let i = 0; i < 50; i++) {
            const prof = await createUser("enseignant", { email: `lots-${prefixe}-${i}@hestim.test` });
            comptes.push(prof);
            jeux.push(await creerJeuDuLot(modeles, { admin, enseignant: prof, campus, date, prefixe: court, i }));
        }
        const cartes = jeux.map(({ affectation: s }) => ({
            id: `c-${s.id_affectation}`, objet: "seance", type: "deplacer", origine: "main",
            seance: {
                id: s.id_affectation,
                avant: { date_seance: s.date_seance, id_salle: s.id_salle, id_creneau: s.id_creneau,
                    id_user_enseignant: s.id_user_enseignant, maj: s.updatedAt.toISOString() },
            },
            apres: { date_seance: decalerJour(date, 7) },
        }));
        // Budget : 203 requêtes mesurées le 24 déc. 2026 (base jetable, 50 cartes), plus 20 %, arrondi.
        // Environ 4 requêtes par carte : enregistrerSeance et resoudreConflitsObsoletes, séance par séance.
        const reponse = await mesurer("planificateur", url, 245, () =>
            request(app).post(url).set("Authorization", `Bearer ${jetons.planificateur}`).send({ cartes }));
        if (reponse.status !== 200) console.error("Le lot de 50 séances a été refusé.", reponse.body);
    } finally {
        const ids = jeux.map((j) => j.affectation.id_affectation);
        await HistoriqueAffectation.destroy({ where: { id_affectation: ids } });
        await Affectation.destroy({ where: { id_affectation: ids } });
        for (const j of jeux) {
            for (const modele of [j.creneau, j.salle, j.cours, j.autreGroupe, j.groupe, j.filiere]) await modele.destroy();
        }
        if (campusCree) await campus.destroy();
        for (const compte of comptes) await compte.destroy();
    }
}

console.table(lignes);
console.log(`Requêtes de ${SEUIL_MS} ms ou plus : ${lentes.size}`);

if (args.explain) {
    for (const lente of [...lentes.values()].sort((a, b) => b.ms - a.ms).slice(0, 15)) {
        if (!/^\s*SELECT/i.test(lente.sql)) continue;
        sequelize.options.logging = false;
        const [plan] = await sequelize.query(`EXPLAIN ${lente.sql.replace(/;\s*$/, "")}`);
        console.log(`\n${lente.ms} ms · ${lente.route}\n${lente.sql.slice(0, 400)}${lente.sql.length > 400 ? "…" : ""}`);
        console.table(plan.map((p) => ({ table: p.table, type: p.type, cle: p.key, lignes: p.rows, filtre: p.filtered, extra: p.Extra })));
    }
}

sequelize.options.logging = false;
await AuthSession.destroy({ where: { session_id: sessions } });
await planificateur?.destroy();
await sequelize.close();

if (args.verifier) {
    const echecs = lignes.filter((l) => l.statut !== 200 || (l.budget != null && l.requetes > l.budget));
    for (const l of echecs) {
        console.error(`✗ ${l.role} ${l.url} : ${l.statut !== 200 ? `statut ${l.statut}` : `${l.requetes} requêtes pour un budget de ${l.budget}`}`);
    }
    if (echecs.length) process.exit(1);
    console.log(`✓ ${lignes.length} routes : statut 200 et budget de requêtes respecté`);
}
