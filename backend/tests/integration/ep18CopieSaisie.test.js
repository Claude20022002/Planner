import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { TentativeQuiz } from "../../models/index.js";

/**
 * EP-18 : copie saisie par l'enseignant (origine enseignant, sans chronomètre).
 * Un test qui mord : sans droit → 404 ; avec droit → origine enseignant ; doublon → 409.
 */

let admin;
let prof;
let collegue;
let etudiant;
let autreEtudiant;
let fixture;
let p;
let c;
let e;

const QUESTIONS = [
    { type: "choix_unique", enonce: "Port de SSH ?", points: 1, donnees: { options: [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }], bonne: "o2" } },
    { type: "reponse_libre", enonce: "Rôle d'un routeur ?", points: 2, donnees: { corrige: "Relie des réseaux" } },
];

const creerQuiz = async () => {
    const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "EP-18", reglages: {} })).body;
    for (const q of QUESTIONS) expect((await p.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, q)).status).toBe(201);
    return quiz;
};

const ouvrir = async (idQuiz, corps = {}) => {
    const res = await p.send("post", `/api/studio-quiz/questionnaires/${idQuiz}/sessions`, corps);
    expect(res.status).toBe(201);
    return res.body;
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    prof = await createUser("enseignant");
    collegue = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    autreEtudiant = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    [p, c, e] = await Promise.all([loginAs(prof), loginAs(collegue), loginAs(etudiant)]);
}, 120000);
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

describe("EP-18 copie saisie", () => {
    test("création : origine enseignant, echeance null ; collègue 404 ; doublon 409", async () => {
        const quiz = await creerQuiz();
        const session = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe });
        const url = `/api/studio-quiz/sessions/${session.id_session}/copies-saisies`;

        expect((await c.send("post", url, { id_user: etudiant.id_user })).status).toBe(404);

        const detail = (await p.get(`/api/studio-quiz/questionnaires/${quiz.id_questionnaire}`)).body;
        const idChoix = detail.questions.find((q) => q.type === "choix_unique").id_question;
        const creee = await p.send("post", url, {
            id_user: etudiant.id_user,
            reponses: { [idChoix]: "o2" },
            rendre: true,
        });
        expect(creee.status).toBe(201);
        expect(creee.body).toMatchObject({
            origine: "enseignant",
            statut: "rendue",
            etudiant: { id_user: etudiant.id_user },
        });
        const ligne = await TentativeQuiz.findByPk(creee.body.id_tentative);
        expect(ligne.origine).toBe("enseignant");
        expect(ligne.echeance).toBeNull();

        const resultats = (await p.get(`/api/studio-quiz/sessions/${session.id_session}/resultats`)).body;
        expect(resultats.copies).toEqual([expect.objectContaining({ id_tentative: creee.body.id_tentative, origine: "enseignant" })]);

        expect((await p.send("post", url, { id_user: etudiant.id_user })).status).toBe(409);
        expect((await e.send("post", url, { id_user: etudiant.id_user })).status).toBe(403);
    });

    test("élève hors classe refusé ; défaut origine eleve sur une copie normale ; note à la main inchangée", async () => {
        const quiz = await creerQuiz();
        const session = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe });
        expect((await p.send("post", `/api/studio-quiz/sessions/${session.id_session}/copies-saisies`, { id_user: autreEtudiant.id_user })).status).toBe(403);

        const sessionLibre = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe, titre: "Libre" });
        expect((await e.send("post", "/api/passations/rejoindre", { code: sessionLibre.code })).status).toBe(200);
        const debut = await e.send("post", `/api/passations/sessions/${sessionLibre.id_session}/tentatives`);
        expect(debut.status).toBe(201);
        const normale = await TentativeQuiz.findByPk(debut.body.id_tentative);
        expect(normale.origine).toBe("eleve");
        await e.send("post", `/api/passations/tentatives/${debut.body.id_tentative}/rendre`);

        const resultats = (await p.get(`/api/studio-quiz/sessions/${sessionLibre.id_session}/resultats`)).body;
        const libre = resultats.questions.find((q) => q.type === "reponse_libre");
        const notee = await p.send("put", `/api/studio-quiz/copies/${debut.body.id_tentative}/questions/${libre.id_question}/note`, { points: 2 });
        expect(notee.status).toBe(200);
        expect(notee.body.complet).toBe(true);
    });

    test("liste des élèves de la passation marque ceux qui ont déjà une copie", async () => {
        const quiz = await creerQuiz();
        const session = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe });
        const eleves = (await p.get(`/api/studio-quiz/sessions/${session.id_session}/eleves`)).body;
        expect(eleves.some((x) => x.id_user === etudiant.id_user && x.a_copie === false)).toBe(true);
        await p.send("post", `/api/studio-quiz/sessions/${session.id_session}/copies-saisies`, { id_user: etudiant.id_user, rendre: true });
        const apres = (await p.get(`/api/studio-quiz/sessions/${session.id_session}/eleves`)).body;
        expect(apres.find((x) => x.id_user === etudiant.id_user).a_copie).toBe(true);
    });

    test("passation en direct : copie saisie refusée 409", async () => {
        // En direct : pas de réponse libre (QUESTIONS_HORS_DIRECT)
        const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Direct", reglages: {} })).body;
        expect((await p.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, QUESTIONS[0])).status).toBe(201);
        const direct = await p.send("post", "/api/quiz-direct", {
            id_questionnaire: quiz.id_questionnaire,
            id_groupe: fixture.groupe.id_groupe,
        });
        expect(direct.status).toBe(201);
        expect(direct.body.id_session).toBeTruthy();
        const refus = await p.send("post", `/api/studio-quiz/sessions/${direct.body.id_session}/copies-saisies`, {
            id_user: etudiant.id_user,
            rendre: true,
        });
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("QUIZ_EN_DIRECT");
    });

    test("PUT /copies/:id/saisie : remplit une copie en cours ; refus 409 et 404", async () => {
        const quiz = await creerQuiz();
        const session = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe });
        const detail = (await p.get(`/api/studio-quiz/questionnaires/${quiz.id_questionnaire}`)).body;
        const idChoix = detail.questions.find((q) => q.type === "choix_unique").id_question;

        const brouillon = await p.send("post", `/api/studio-quiz/sessions/${session.id_session}/copies-saisies`, {
            id_user: etudiant.id_user,
            rendre: false,
        });
        expect(brouillon.status).toBe(201);
        expect(brouillon.body.statut).toBe("en_cours");
        expect(brouillon.body.origine).toBe("enseignant");

        const remplie = await p.send("put", `/api/studio-quiz/copies/${brouillon.body.id_tentative}/saisie`, {
            reponses: { [idChoix]: "o2" },
            rendre: true,
        });
        expect(remplie.status).toBe(200);
        expect(remplie.body).toMatchObject({ statut: "rendue", origine: "enseignant" });

        expect((await p.send("put", `/api/studio-quiz/copies/${brouillon.body.id_tentative}/saisie`, {
            reponses: { [idChoix]: "o1" },
        })).status).toBe(409);

        const sessionEleve = await ouvrir(quiz.id_questionnaire, { id_groupe: fixture.groupe.id_groupe, titre: "Eleve" });
        expect((await e.send("post", "/api/passations/rejoindre", { code: sessionEleve.code })).status).toBe(200);
        const debut = await e.send("post", `/api/passations/sessions/${sessionEleve.id_session}/tentatives`);
        expect(debut.status).toBe(201);
        expect((await p.send("put", `/api/studio-quiz/copies/${debut.body.id_tentative}/saisie`, {
            reponses: { [idChoix]: "o2" },
        })).status).toBe(409);

        expect((await c.send("put", `/api/studio-quiz/copies/${brouillon.body.id_tentative}/saisie`, {
            reponses: { [idChoix]: "o2" },
        })).status).toBe(404);
    });
});
