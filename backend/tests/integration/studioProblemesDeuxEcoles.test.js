// EDT-09 P2, plan § 7 et § 8 (isolation, EP-12) : GET /api/studio-planification/problemes sur deux écoles, chacune
// dans sa base et sous son nom d'hôte, avec les mêmes identifiants. Chaque planificateur ne voit que les problèmes
// de son école ; un jeton d'une école est refusé chez l'autre. Données fictives seulement.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Affectation, Campus } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createPlanningFixture, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_problemes_b_test";
const HOTE_A = "problemes-a.planner.test";
const HOTE_B = "problemes-b.planner.test";
let connexionB, serveur, ecoleA, ecoleB;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("problemes-b", connexionB);
    for (const ecole of [ecoleA, ecoleB]) {
        await dansEtablissement(ecole, () => Campus.bulkCreate([{ code: "N", nom: "Campus Nord" }, { code: "S", nom: "Campus Sud" }]));
    }
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE " + BASE_B);
    }
    await closeDatabase();
});

/** Une école : une salle prise deux fois au même créneau (un conflit qui la nomme), un planificateur de portée école. */
const preparer = (ecole, nomSalle) => dansEtablissement(ecole, async () => {
    const admin = await createUser("admin");
    const fixture = await createPlanningFixture({ admin, enseignant: await createUser("enseignant") });
    await fixture.salle.update({ nom_salle: nomSalle });
    const { date_seance, id_cours, id_salle, id_creneau } = fixture.affectation;
    await Affectation.create({
        date_seance, statut: "planifie", id_cours, id_salle, id_creneau, id_groupe: fixture.autreGroupe.id_groupe,
        id_user_enseignant: (await createUser("enseignant")).id_user, id_user_admin: admin.id_user,
    });
    const planificateur = await createUser("enseignant");
    await remplacerRoles(admin, planificateur.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
    return { fixture, planificateur, semaine: String(date_seance).slice(0, 10) };
});

const jeton = async (hote, compte) => {
    const { body } = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return body.access_token;
};

const problemes = (hote, cle, semaine) => request(serveur)
    .get(`/api/studio-planification/problemes?semaine=${semaine}`)
    .set("Host", hote).set("Authorization", `Bearer ${cle}`);

test("deux écoles, mêmes identifiants : chacune voit ses problèmes, jamais ceux de l'autre", async () => {
    const alpha = await preparer(ecoleA, "Salle Alpha");
    const beta = await preparer(ecoleB, "Salle Bêta");
    expect(alpha.fixture.salle.id_salle).toBe(beta.fixture.salle.id_salle);
    expect(alpha.planificateur.id_user).toBe(beta.planificateur.id_user);

    const cleAlpha = await jeton(HOTE_A, alpha.planificateur);
    const cleBeta = await jeton(HOTE_B, beta.planificateur);
    const { body: lueAlpha } = await problemes(HOTE_A, cleAlpha, alpha.semaine).expect(200);
    const { body: lueBeta } = await problemes(HOTE_B, cleBeta, alpha.semaine).expect(200);
    expect(lueAlpha.libelles.salles[alpha.fixture.salle.id_salle].nom).toBe("Salle Alpha");
    expect(lueBeta.libelles.salles[beta.fixture.salle.id_salle].nom).toBe("Salle Bêta");
    expect(JSON.stringify(lueAlpha)).not.toContain("Salle Bêta");
    expect(JSON.stringify(lueBeta)).not.toContain("Salle Alpha");

    // Le jeton d'une école ne vaut rien sous le nom d'hôte de l'autre
    await problemes(HOTE_B, cleAlpha, alpha.semaine).expect(401);
    await problemes(HOTE_A, cleBeta, alpha.semaine).expect(401);
});
