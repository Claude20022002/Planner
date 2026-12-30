import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Appartenir } from "../../models/index.js";

/**
 * Rôle : un quiz en direct dans l'historique et les résultats de l'enseignant (QJE-19, lot 1a) :
 * participants, réussite par question, aucun nom, et rien pour un autre compte.
 */

let p;
let e;
let c;
let collegue;
let etudiant;
let camarade;
let direct;

const QUESTIONS = [
    { type: "choix_unique", enonce: "Port de SSH ?", points: 1, donnees: { options: [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }], bonne: "o2" } },
    { type: "vrai_faux", enonce: "TCP garantit l'ordre des segments.", points: 1, donnees: { reponse: true } },
    { type: "vrai_faux", enonce: "UDP garantit l'ordre des segments.", points: 1, donnees: { reponse: false } },
];

const agir = (action) => p.send("post", `/api/quiz-direct/${direct.id_session}/${action}`);
const repondre = async (client, index, reponse) => expect((await client.send("post", `/api/quiz-direct/${direct.id_session}/reponses`, { index, reponse })).status).toBe(200);
const ligne = async () => (await p.get(`/api/studio-quiz/sessions?id_questionnaire=${direct.id_questionnaire}`)).body[0];
const resultats = (client) => client.get(`/api/studio-quiz/sessions/${direct.id_session}/resultats`);

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    collegue = await createUser("enseignant");
    etudiant = await createUser("etudiant", { prenom: "Mintsa", nom: "Obame" });
    camarade = await createUser("etudiant", { prenom: "Yasmine", nom: "Alaoui" });
    const fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    await Appartenir.create({ id_user_etudiant: camarade.id_user, id_groupe: fixture.groupe.id_groupe });
    p = await loginAs(prof);
    e = await loginAs(etudiant);
    c = await loginAs(camarade);

    const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Transport" })).body;
    for (const q of QUESTIONS) expect((await p.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, q)).status).toBe(201);
    direct = (await p.send("post", "/api/quiz-direct", { id_questionnaire: quiz.id_questionnaire, id_groupe: fixture.groupe.id_groupe })).body;
    for (const client of [e, c]) expect((await client.send("post", `/api/quiz-direct/${direct.id_session}/rejoindre`)).status).toBe(200);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

it("pendant la partie, l'historique dit combien ont rejoint, sans réussite", async () => {
    expect((await agir("suivante")).status).toBe(200);
    await repondre(e, 0, "o2");
    expect(await ligne()).toMatchObject({ mode: "direct", participants: 2, copies_rendues: 0, copies_en_cours: 2, moyenne: null });
    expect((await resultats(p)).body.questions).toEqual([]);
});

it("arrêtée après deux questions sur trois, la partie donne sa réussite, la même partout", async () => {
    await repondre(c, 0, "o1");
    expect((await agir("suivante")).status).toBe(200);
    await repondre(e, 1, true);
    expect((await agir("terminer")).status).toBe(200);

    // Mintsa : 2 sur 2 ; Yasmine : 0 sur 2, dont une question sans réponse
    expect(await ligne()).toMatchObject({ participants: 2, copies_rendues: 2, copies_en_cours: 0, moyenne: 50, direct_etape: "termine" });
    const { body } = await resultats(p);
    expect(body.session.moyenne).toBe(50);
    expect(body.statistiques).toMatchObject({ copies: 2, moyenne: 50, taux_reussite: 50 });
    expect(body.questions_posees).toBe(2);
    expect(body.questions.map((q) => [q.facilite, q.sans_reponse])).toEqual([[50, 0], [50, 1]]);
    expect(body.questions[0].detail.repartition).toEqual([{ id: "o1", nombre: 1 }, { id: "o2", nombre: 1 }]);
});

it("les résultats ne contiennent ni nom ni e-mail d'étudiant", async () => {
    const texte = JSON.stringify((await resultats(p)).body);
    for (const u of [etudiant, camarade]) for (const valeur of [u.nom, u.prenom, u.email]) expect(texte).not.toContain(valeur);
});

it("un autre enseignant reçoit 404, un étudiant est refusé", async () => {
    expect((await resultats(await loginAs(collegue))).status).toBe(404);
    expect((await resultats(e)).status).toBe(403);
});
