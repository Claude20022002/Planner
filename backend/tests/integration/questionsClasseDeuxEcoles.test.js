/** Isolation HTTP, plafonds et reprise de purge sur deux bases d'école distinctes. */
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { QuestionClasse } from "../../models/index.js";
import { purgerQuestionsDesEcoles } from "../../services/taches/periodiques.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, PASSWORD, resetDatabase } from "./helpers/testApp.js";
import { cheminQuestions, fabriquerClasseQuestions, questionTest, reglerQuestions, rendreEligibles } from "./helpers/questionsClasse.js";

jest.setTimeout(180000);
const baseB = `planner_questions_b_${process.pid}_test`;
const hoteA = "cours-a.planner.test";
const hoteB = "cours-b.planner.test";
let a, b, ecoleA, ecoleB, connexionB, serveur;

const stock = (ecole) => dansEtablissement(ecole, () => QuestionClasse.count());
const activer = (ecole, actif) => dansEtablissement(ecole, () => reglerQuestions(actif));
const cookies = (reponse) => Object.fromEntries(reponse.headers["set-cookie"].map((c) => c.split(";", 1)[0].split("=")));

const connecter = async (hote, classe) => {
    const agent = request.agent(serveur);
    const session = await agent.post("/api/auth/login").set("Host", hote).send({ email: classe.eleve.email, password: PASSWORD });
    expect(session.status).toBe(200);
    const jetons = cookies(session);
    const url = cheminQuestions(classe.cours, classe.td);
    return {
        creer: (titre) => agent.post(`${url}/fils`).set("Host", hote).set("X-CSRF-Token", decodeURIComponent(jetons.csrf_token)).send(questionTest(titre)),
        lire: (id) => agent.get(`${url}/fils/${id}`).set("Host", hote),
        lireAutreHote: (autreHote, id) => request(serveur).get(`${url}/fils/${id}`).set("Host", autreHote).set("Cookie", `access_token=${jetons.access_token}`),
    };
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${baseB}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(baseB, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("questions-b", connexionB);
    enregistrerEtablissement(hoteA, ecoleA);
    enregistrerEtablissement(hoteB, ecoleB);
    a = await dansEtablissement(ecoleA, () => fabriquerClasseQuestions("Alpha"));
    b = await dansEtablissement(ecoleB, () => fabriquerClasseQuestions("Beta"));
    await dansEtablissement(ecoleA, rendreEligibles);
    await dansEtablissement(ecoleB, rendreEligibles);
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query(`DROP DATABASE \`${baseB}\``);
    }
    await closeDatabase();
});

test("mêmes comptes, couples et fils : réglages et contenu restent dans chaque école", async () => {
    expect([a.eleve.id_user, a.cours.id_cours, a.td.id_groupe]).toEqual([b.eleve.id_user, b.cours.id_cours, b.td.id_groupe]);
    const [clientA, clientB] = await Promise.all([connecter(hoteA, a), connecter(hoteB, b)]);
    await activer(ecoleA, true);
    const [publieA, refuseB] = await Promise.all([clientA.creer("Question Alpha"), clientB.creer("Refus Beta")]);
    expect([publieA.status, refuseB.status]).toEqual([201, 404]);
    expect(await stock(ecoleA)).toBe(1);
    expect(await stock(ecoleB)).toBe(0);
    await activer(ecoleB, true);
    const publieB = await clientB.creer("Question Beta");
    const id = publieA.body.id_question;
    expect(publieB.status).toBe(201);
    expect(publieB.body.id_question).toBe(id);
    const [lectureA, lectureB] = await Promise.all([clientA.lire(id), clientB.lire(id)]);
    expect([lectureA.body.titre, lectureB.body.titre]).toEqual(["Question Alpha", "Question Beta"]);
    expect((await clientA.lireAutreHote(hoteB, id)).status).toBe(401);
    await activer(ecoleA, false);
    expect((await clientA.lire(id)).status).toBe(404);
    expect((await clientB.lire(id)).status).toBe(200);
});

test("le plafond de l'école A ne bloque pas le même compte et la même fenêtre dans l'école B", async () => {
    await activer(ecoleA, true);
    await activer(ecoleB, true);
    await connexionA.query("DELETE FROM CompteursDebit WHERE cle LIKE 'questions-classe:%'");
    await connexionB.query("DELETE FROM CompteursDebit WHERE cle LIKE 'questions-classe:%'");
    const [clientA, clientB] = await Promise.all([connecter(hoteA, a), connecter(hoteB, b)]);
    for (let i = 0; i < 5; i += 1) expect((await clientA.creer(`Alpha ${i}`)).status).toBe(201);
    const [rejete, permis] = await Promise.all([clientA.creer("Alpha six"), clientB.creer("Beta un")]);
    expect([rejete.status, permis.status]).toEqual([429, 201]);
});

test("la purge continue pour l'autre école après erreur et reprend sans doublon", async () => {
    const stocker = (ecole, classe, expire_le) => dansEtablissement(ecole, async () => {
        await QuestionClasse.destroy({ where: {} });
        return QuestionClasse.create({
            ...questionTest(), id_cours: classe.cours.id_cours, id_groupe: classe.td.id_groupe,
            id_user_auteur: classe.eleve.id_user, id_annee: classe.annee.id_annee, id_filiere: classe.td.id_filiere, role_auteur: "etudiant", cree_le: new Date("2026-12-01T00:00:00.123Z"), expire_le,
        });
    });
    await activer(ecoleA, false);
    await activer(ecoleB, false);
    await stocker(ecoleA, a, "2027-01-04");
    await stocker(ecoleB, b, "2027-01-04");
    const debut = new Date("2027-01-04T12:00:00Z");
    const coupure = jest.spyOn(connexionA, "transaction").mockRejectedValueOnce(new Error("Indisponibilité simulée"));
    try {
        await purgerQuestionsDesEcoles(debut);
        expect(await stock(ecoleA)).toBe(1);
        expect(await stock(ecoleB)).toBe(0);
    } finally {
        coupure.mockRestore();
    }
    await stocker(ecoleB, b, "2027-01-05");
    await purgerQuestionsDesEcoles(debut);
    expect(await stock(ecoleA)).toBe(0);
    expect(await stock(ecoleB)).toBe(1);
    await purgerQuestionsDesEcoles(debut);
    expect(await stock(ecoleB)).toBe(1);
});
