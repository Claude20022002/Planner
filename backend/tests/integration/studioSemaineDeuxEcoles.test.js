// EDT-09 E2, plan de travail § 8 et plan d'EDT-09 (isolation, EP-12) : GET /api/studio-planification/semaine sur
// deux écoles, chacune dans sa base et sous son nom d'hôte, avec les mêmes identifiants. Chaque planificateur lit la
// semaine de sa seule école ; un jeton d'une école est refusé chez l'autre ; un groupe qui n'existe que dans l'autre
// école répond 404, comme une entité hors portée. La vue de l'école (EDT-09 P1-0) ne nomme que l'école de la requête.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Campus, Groupe } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createPlanningFixture, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_studio_b_test";
const HOTE_A = "studio-a.planner.test";
const HOTE_B = "studio-b.planner.test";
let connexionB, serveur, ecoleA, ecoleB;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("studio-b", connexionB);
    // Deux bases neuves, mêmes campus dans chacune (createPlanningFixture lit le campus Nord) : mêmes identifiants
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

/** Une école : sa semaine (fixture du planning), une salle nommée à part, un planificateur de portée école. */
const preparer = (ecole, nomSalle) => dansEtablissement(ecole, async () => {
    const admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    const fixture = await createPlanningFixture({ admin, enseignant });
    await fixture.salle.update({ nom_salle: nomSalle });
    const planificateur = await createUser("enseignant");
    await remplacerRoles(admin, planificateur.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
    return { fixture, planificateur, semaine: String(fixture.affectation.date_seance).slice(0, 10) };
});

const jeton = async (hote, compte) => {
    const { body } = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return body.access_token;
};

const semaine = (hote, cle, { id, date }) => request(serveur)
    .get(`/api/studio-planification/semaine?vue=groupe&id=${id}&semaine=${date}`)
    .set("Host", hote).set("Authorization", `Bearer ${cle}`);

test("deux écoles, mêmes identifiants : chacune lit sa semaine, jamais celle de l'autre", async () => {
    const alpha = await preparer(ecoleA, "Salle Alpha");
    const beta = await preparer(ecoleB, "Salle Bêta");
    expect(alpha.fixture.groupe.id_groupe).toBe(beta.fixture.groupe.id_groupe);
    expect(alpha.fixture.salle.id_salle).toBe(beta.fixture.salle.id_salle);
    expect(alpha.planificateur.id_user).toBe(beta.planificateur.id_user);

    const cleAlpha = await jeton(HOTE_A, alpha.planificateur);
    const cleBeta = await jeton(HOTE_B, beta.planificateur);
    const vue = { id: alpha.fixture.groupe.id_groupe, date: alpha.semaine };

    const { body: lueAlpha } = await semaine(HOTE_A, cleAlpha, vue).expect(200);
    const { body: lueBeta } = await semaine(HOTE_B, cleBeta, vue).expect(200);
    expect(lueAlpha.libelles.salles[alpha.fixture.salle.id_salle].nom).toBe("Salle Alpha");
    expect(lueBeta.libelles.salles[beta.fixture.salle.id_salle].nom).toBe("Salle Bêta");
    expect(JSON.stringify(lueAlpha)).not.toContain("Salle Bêta");
    expect(JSON.stringify(lueBeta)).not.toContain("Salle Alpha");

    // Le jeton d'une école ne vaut rien sous le nom d'hôte de l'autre
    await semaine(HOTE_B, cleAlpha, vue).expect(401);
    await semaine(HOTE_A, cleBeta, vue).expect(401);
});

test("un groupe qui n'existe que dans l'autre école répond 404", async () => {
    const alpha = await preparer(ecoleA, "Salle Alpha 2");
    const beta = await preparer(ecoleB, "Salle Bêta 2");
    const seul = await dansEtablissement(ecoleA, () => Groupe.create({
        nom_groupe: "ALPHA-SEUL", niveau: "1A", effectif: 20, annee_scolaire: alpha.fixture.groupe.annee_scolaire, id_filiere: alpha.fixture.groupe.id_filiere,
    }));
    const vue = { id: seul.id_groupe, date: beta.semaine };
    await semaine(HOTE_A, await jeton(HOTE_A, alpha.planificateur), vue).expect(200);
    await semaine(HOTE_B, await jeton(HOTE_B, beta.planificateur), vue).expect(404);
});

const ecole = (hote, cle, date) => request(serveur)
    .get(`/api/studio-planification/semaine?vue=ecole&semaine=${date}`)
    .set("Host", hote).set("Authorization", `Bearer ${cle}`);

test("vue de l'école (P1-0) : chaque école ne nomme que ses salles et ses groupes, jamais ceux de l'autre", async () => {
    const alpha = await preparer(ecoleA, "Salle Alpha 3");
    const beta = await preparer(ecoleB, "Salle Bêta 3");
    await dansEtablissement(ecoleA, () => alpha.fixture.groupe.update({ nom_groupe: "GROUPE-ALPHA-3" }));
    await dansEtablissement(ecoleB, () => beta.fixture.groupe.update({ nom_groupe: "GROUPE-BETA-3" }));
    const cleAlpha = await jeton(HOTE_A, alpha.planificateur);
    const cleBeta = await jeton(HOTE_B, beta.planificateur);

    const { body: lueAlpha } = await ecole(HOTE_A, cleAlpha, alpha.semaine).expect(200);
    const { body: lueBeta } = await ecole(HOTE_B, cleBeta, beta.semaine).expect(200);
    expect(lueAlpha.vue).toEqual({ type: "ecole", id: null });
    expect(lueAlpha.libelles.salles[alpha.fixture.salle.id_salle].nom).toBe("Salle Alpha 3");
    expect(lueBeta.libelles.salles[beta.fixture.salle.id_salle].nom).toBe("Salle Bêta 3");
    expect(lueAlpha.libelles.groupes[alpha.fixture.groupe.id_groupe].nom).toBe("GROUPE-ALPHA-3");
    expect(lueBeta.libelles.groupes[beta.fixture.groupe.id_groupe].nom).toBe("GROUPE-BETA-3");
    for (const mot of ["Bêta", "GROUPE-BETA"]) expect(JSON.stringify(lueAlpha)).not.toContain(mot);
    for (const mot of ["Alpha", "GROUPE-ALPHA"]) expect(JSON.stringify(lueBeta)).not.toContain(mot);

    // Le jeton d'une école ne vaut rien sous le nom d'hôte de l'autre, pour cette vue aussi
    await ecole(HOTE_B, cleAlpha, beta.semaine).expect(401);
    await ecole(HOTE_A, cleBeta, alpha.semaine).expect(401);
});
