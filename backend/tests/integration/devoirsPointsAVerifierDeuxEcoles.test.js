// COU-17 : même identifiant de devoir dans deux écoles ; les points à vérifier de l'une ne se lisent ni ne se changent depuis l'autre.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexion from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { AnneeUniversitaire, Campus, CoursComposante, Enseignement, EnseignementEnseignant, Periode } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createPlanningFixture, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_points_devoir_b_test";
const HOTE_A = "points-a.planner.test";
const HOTE_B = "points-b.planner.test";
const DRAPEAUX = ["DEVOIRS_FICHIER_ACTIFS", "POINTS_A_VERIFIER_ACTIFS"];
const ANCIENS = DRAPEAUX.map((nom) => process.env[nom]);
let connexionB, serveur, alpha, beta;

const peupler = (ecole) => dansEtablissement(ecole, async () => {
    await Campus.create({ code: "N", nom: "Campus Nord" });
    const admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    const fixture = await createPlanningFixture({ admin, enseignant });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
    return { enseignant, id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe };
});

const ouvrir = async (ecole, hote) => {
    const { enseignant, ...classe } = await peupler(ecole);
    const login = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: enseignant.email, password: PASSWORD }).expect(200);
    const appeler = (methode, url, origine = hote) => request(serveur)[methode](url).set("Host", origine).set("Authorization", `Bearer ${login.body.access_token}`);
    return {
        appeler,
        creer: async (points) => (await appeler("post", "/api/devoirs")
            .send({ type: "fichier", titre: "Dossier 2099", ...classe, date_limite: new Date(Date.now() + 864e5).toISOString(), points_a_verifier: points }).expect(201)).body.devoir.id,
        points: async (id) => (await appeler("get", `/api/devoirs/${id}/fichier`).expect(200)).body.devoir.points_a_verifier,
        derniers: async () => (await appeler("get", `/api/devoirs/points-a-verifier?id_cours=${classe.id_cours}&id_groupe=${classe.id_groupe}`).expect(200)).body.points_a_verifier,
    };
};

beforeAll(async () => {
    for (const nom of DRAPEAUX) process.env[nom] = "true";
    await resetDatabase({ neuve: true });
    await connexion.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = connexion.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexion.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleB = creerEtablissement("points-b", connexionB);
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    alpha = await ouvrir(etablissementParDefaut(), HOTE_A);
    beta = await ouvrir(ecoleB, HOTE_B);
});

afterAll(async () => {
    DRAPEAUX.forEach((nom, i) => {
        if (ANCIENS[i] === undefined) delete process.env[nom];
        else process.env[nom] = ANCIENS[i];
    });
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexion.query(`DROP DATABASE \`${BASE_B}\``);
    }
    await closeDatabase();
});

test("création, préremplissage et correction restent dans leur école", async () => {
    const idA = await alpha.creer(["Point de l'école A", "Pages numérotées"]);
    // Avant tout devoir de l'école B, le préremplissage n'y propose rien de l'école A
    expect(await beta.derniers()).toBeNull();
    const idB = await beta.creer(["Point de l'école B"]);
    expect(idA).toBe(idB);
    await alpha.appeler("put", `/api/devoirs/${idA}/points-a-verifier`).send({ points_a_verifier: null }).expect(200);
    expect(await alpha.points(idA)).toBeNull();
    expect(await beta.points(idB)).toEqual(["Point de l'école B"]);
    expect(await beta.derniers()).toEqual(["Point de l'école B"]);
    // La session de l'école A ne vaut rien dans l'école B
    await alpha.appeler("put", `/api/devoirs/${idB}/points-a-verifier`, HOTE_B).send({ points_a_verifier: null }).expect(401);
    expect(await beta.points(idB)).toEqual(["Point de l'école B"]);
});
