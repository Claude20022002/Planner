import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JoueurDirect, Questionnaire, ReponseDirect, SessionQuiz } from "../../models/index.js";

/**
 * Rôle : supprimer un quiz ou une diffusion joués en direct (QJE-19, lot 1a). La base efface les
 * réponses avec eux : le serveur refuse dès qu'un étudiant a répondu, comme pour un quiz fait seul.
 */

let p;
let e;
let fixture;

const QUESTION = { type: "vrai_faux", enonce: "TCP garantit l'ordre des segments.", points: 1, donnees: { reponse: true } };

/** Un quiz d'une question, lancé en direct ; l'étudiant l'a rejoint. */
const lancerEtRejoindre = async () => {
    const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Transport" })).body;
    expect((await p.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, QUESTION)).status).toBe(201);
    const direct = (await p.send("post", "/api/quiz-direct", { id_questionnaire: quiz.id_questionnaire, id_groupe: fixture.groupe.id_groupe })).body;
    expect((await e.send("post", `/api/quiz-direct/${direct.id_session}/rejoindre`)).status).toBe(200);
    expect((await p.send("post", `/api/quiz-direct/${direct.id_session}/suivante`)).status).toBe(200);
    return direct;
};

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    const etudiant = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    p = await loginAs(prof);
    e = await loginAs(etudiant);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

it("une réponse en direct interdit de supprimer la diffusion et le quiz", async () => {
    const direct = await lancerEtRejoindre();
    expect((await e.send("post", `/api/quiz-direct/${direct.id_session}/reponses`, { index: 0, reponse: true })).status).toBe(200);

    expect((await p.send("delete", `/api/studio-quiz/sessions/${direct.id_session}`)).status).toBe(409);
    const refus = await p.send("delete", `/api/studio-quiz/questionnaires/${direct.id_questionnaire}`);
    expect(refus.status).toBe(409);
    expect(refus.body.code).toBe("QUIZ_DEJA_PASSE");

    expect(await Questionnaire.count({ where: { id_questionnaire: direct.id_questionnaire } })).toBe(1);
    expect(await ReponseDirect.count({ where: { id_session: direct.id_session } })).toBe(1);
});

it("un direct rejoint sans aucune réponse se supprime", async () => {
    const direct = await lancerEtRejoindre();
    expect(await JoueurDirect.count({ where: { id_session: direct.id_session } })).toBe(1);

    expect((await p.send("delete", `/api/studio-quiz/sessions/${direct.id_session}`)).status).toBeLessThan(300);
    expect(await SessionQuiz.count({ where: { id_session: direct.id_session } })).toBe(0);
    expect((await p.send("delete", `/api/studio-quiz/questionnaires/${direct.id_questionnaire}`)).status).toBeLessThan(300);
});
