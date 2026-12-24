// Chronomètre le calcul vu du service Node avec le vrai solveur local et les opérations MySQL simulées.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { mock } from "node:test";
import { problemeDiagnostic } from "./jeu-diagnostic.mjs";

const urlBackend = (chemin) => new URL(`../../../../backend/${chemin}`, import.meta.url).href;
const remplacer = (chemin, namedExports) => mock.module(urlBackend(chemin), { namedExports });
const periode = { code: "FICTIF", date_debut: "2035-01-01", date_fin: "2035-01-06" };
const vide = () => {};
const sequelize = {};
let montage;
let session;

remplacer("models/index.js", {
    Filiere: {},
    Periode: { findByPk: async () => periode },
    GenerationSession: { create: async (champs) => session.creer(champs) },
});
remplacer("contexte/etablissement.js", { contexteCourant: () => ({ sequelize }) });
remplacer("services/planning/enseignements.js", { ErreurMetier: Error });
remplacer("services/planning/structurePlanifiee.js", { prendreVerrouPlanning: async () => async () => {} });
remplacer("services/moteur/contraintes/avantGeneration.js", {
    dateDesContraintes: vide,
    preparerContraintes: async () => ({ compilees: montage.probleme.contraintesDeclarees }),
});
remplacer("services/moteur/contraintes/bilan.js", { bilanDesContraintes: () => [] });
remplacer("services/moteur/valeurs/validation.js", { exigerValeursCoherentes: vide });
remplacer("services/moteur/valeurs/poidsDuSolveur.js", { lirePoidsDuSolveur: async () => ({}) });
remplacer("services/generation/timefold/probleme.js", {
    construireProbleme: async () => montage,
    pourLeSolveur: ({ enseignants, groupes, ...probleme }) => probleme,
});
remplacer("services/generation/timefold/deploiement.js", {
    deployerSemaineType: async ({ placements }) => {
        assert.equal(placements.length, montage.probleme.lecons.length);
        return { enseignements: [], creees: 0, preuves: [], snapshot: { id_snapshot: 1 } };
    },
});

const { lancerGeneration, attendreGeneration } = await import(urlBackend("services/generation/timefold/generation.js"));

const demarrer = async (java, classpath, moteur, jeton) => {
    const solveur = spawn(java, ["-Xms256m", "-Xmx768m", "-XX:ActiveProcessorCount=4", "-cp", classpath,
        "ma.hestim.solver.SolverApplication", "--server.address=127.0.0.1", "--server.port=0",
        `--solver.moteur=${moteur}`, `--solver.jeton=${jeton}`], { windowsHide: true });
    const journal = [];
    solveur.stderr.on("data", (bloc) => journal.push(String(bloc)));
    const lignes = createInterface({ input: solveur.stdout });
    let port;
    const pret = new Promise((resolve, reject) => {
        solveur.once("error", reject);
        solveur.once("exit", (code, signal) => reject(new Error(`Solveur arrêté (${code ?? signal})\n${journal.join("\n")}`)));
        lignes.on("line", (ligne) => {
            journal.push(ligne);
            port = ligne.match(/Tomcat started on port (\d+)/)?.[1] ?? port;
            if (port && ligne.includes("Started SolverApplication")) resolve(port);
        });
    });
    const fin = once(solveur, "close").catch(() => {});
    const minuteur = setTimeout(() => solveur.kill(), 90_000);
    try {
        process.env.SOLVER_URL = `http://127.0.0.1:${await pret}`;
        process.env.SOLVER_TOKEN = jeton;
    } catch (erreur) {
        solveur.kill();
        await fin;
        throw erreur;
    } finally {
        clearTimeout(minuteur);
    }
    return async () => {
        solveur.kill();
        await fin;
    };
};

const mesurer = async (moteur, promotions, dureeSecondes) => {
    const probleme = { ...problemeDiagnostic(promotions, dureeSecondes), enseignants: [], groupes: [] };
    const index = Object.fromEntries(probleme.lecons.map((l) => [l.id, { id_enseignement: l.enseignementId, module: `Cours ${l.coursId}` }]));
    montage = { probleme, index, periode, avertissements: [], exclus: [] };
    let debutCalcul;
    let calculMs;
    let lectures = 0;
    session = {
        id_generation_session: 1,
        creer(champs) { return Object.assign(this, champs); },
        async update(champs) {
            if (champs.config?.etape === "calcul") debutCalcul = performance.now();
            if (champs.last_message === "Calcul de la semaine type") lectures += 1;
            if (champs.config?.etape === "placement" && calculMs === undefined) calculMs = performance.now() - debutCalcul;
            Object.assign(this, champs);
        },
    };
    const debut = performance.now();
    await lancerGeneration({ id_periode: 1, dureeSecondes, user: { id_user: 1 } });
    await attendreGeneration(1);
    assert.equal(session.status, "completed", session.last_message);
    assert.equal(session.config.calcul.utilise, moteur, session.config.calcul.raisonRelais);
    assert.ok(calculMs > 0 && lectures > 0);
    console.log(`NODE ${moteur} etudiants=${promotions * 120} lecons=${probleme.lecons.length} lectures=${lectures}`
        + ` calcul_http_ms=${calculMs.toFixed(2)} generation_ms=${(performance.now() - debut).toFixed(2)}`);
};

const [java, fichierClasspath] = process.argv.slice(2);
const classpath = (await readFile(fichierClasspath, "utf8")).trim();
for (const moteur of ["timefold", "noyau"]) {
    const fermer = await demarrer(java, classpath, moteur, "fictif-r-a3-pour-le-banc-local-uniquement");
    try {
        await mesurer(moteur, 8, 8);
        await mesurer(moteur, 100, 15);
    } finally {
        await fermer();
    }
}
