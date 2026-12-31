// QJE-14c, § 4.2 : contrôle strict des entrées par les routes. Un refus n'écrit rien.
import { ParticipationAnonyme, ReponseAnonyme, SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { closeDatabase, resetDatabase } from "./helpers/testApp.js";
import { creerClasse, creerQuestionnaire, dansJours, demanderOuverture, envoyer, ouvrirAvis, reglerInterrupteur } from "./helpers/questionnaires.js";

let classe;
let p;
let e1;
const refus = (r) => [r.status, r.body.code];
const INVALIDE = [400, "ENTREE_INVALIDE"];

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    classe = await creerClasse(1);
    ({ p } = classe);
    [e1] = classe.etudiants;
});
beforeEach(async () => {
    await resetRateLimiters();
    await reglerInterrupteur(true);
});
afterAll(async () => {
    await reglerInterrupteur(false);
    await closeDatabase();
});

test("ouvrir : champ en trop, mauvais type, titre trop long ; aucune passation créée", async () => {
    const { id } = await creerQuestionnaire(p);
    const corps = { id_groupe: classe.fixture.groupe.id_groupe, close_le: dansJours(14), prevenir: false };
    for (const change of [{ id_user: 1 }, { titre: {} }, { id_groupe: [corps.id_groupe] }, { id_groupe: String(corps.id_groupe) }, { id_cours: "1" }, { modification: "oui" }, { prevenir: "false" }, { essai: "oui" }]) {
        expect(refus(await demanderOuverture(p, id, { ...corps, ...change }))).toEqual(INVALIDE);
    }
    expect((await demanderOuverture(p, id, { ...corps, titre: "x".repeat(201) })).status).toBe(400);
    expect(await SessionQuiz.count({ where: { id_questionnaire: id } })).toBe(0);
});

test("modifier : champ en trop, statut ou date faux ; une date vide ne rouvre rien", async () => {
    const { id } = await creerQuestionnaire(p);
    const session = await ouvrirAvis(classe, id);
    const url = `/api/studio-quiz/sessions/${session.id_session}`;
    const put = (corps) => p.send("put", url, corps);
    expect(refus(await put({ statut: "ouverte", fermeture: dansJours(20) }))).toEqual(INVALIDE);
    expect(refus(await put({ statut: "archivee" }))).toEqual(INVALIDE);
    expect(refus(await put({ statut: "fermee", close_le: dansJours(3) }))).toEqual([400, "DATE_DE_FIN"]);
    expect((await SessionQuiz.findByPk(session.id_session)).statut).toBe("ouverte");
    expect((await put({ statut: "fermee" })).status).toBe(200);
    expect(refus(await put({ close_le: null }))).toEqual([400, "DATE_DE_FIN"]);
    expect((await SessionQuiz.findByPk(session.id_session)).statut).toBe("fermee");
});

test.each([[true], [false]])("répondre (anonyme : %s) : champ en trop, question inconnue, valeur fausse ; rien n'est écrit", async (anonyme) => {
    const { id, questions } = await creerQuestionnaire(p, { anonyme });
    const autre = await creerQuestionnaire(p);
    const session = await ouvrirAvis(classe, id);
    const q = questions[0].id_question;
    const url = `/api/questionnaires/${session.id_session}/reponses`;
    expect(refus(await e1.send("post", url, { reponses: { [q]: "o1" }, id_user: 1 }))).toEqual(INVALIDE);
    for (const reponses of [{ [q]: "o1", 999999: "o1" }, { [q]: "o1", [autre.questions[0].id_question]: "o1" }, { [q]: "o9" }, { [q]: ["o1"] }, []]) {
        expect(refus(await envoyer(e1, session, reponses))).toEqual([400, "REPONSE_INVALIDE"]);
    }
    const where = { id_session: session.id_session };
    expect(await Promise.all([ParticipationAnonyme, ReponseAnonyme, TentativeQuiz].map((table) => table.count({ where })))).toEqual([0, 0, 0]);
    expect((await envoyer(e1, session, { [q]: "o1" })).status).toBe(201);
});

test("identifiants et filtres d'adresse mal écrits : 400, jamais une liste vide", async () => {
    for (const id of ["abc", "0", "1e1", "0x1", "-1", "1.5"]) expect(refus(await e1.get(`/api/questionnaires/${id}`))).toEqual([400, "IDENTIFIANT_INVALIDE"]);
    expect(refus(await e1.get("/api/questionnaires/1/medias/abc"))).toEqual([400, "IDENTIFIANT_INVALIDE"]);
    for (const filtre of ["id_cours=abc", "id_cours=", "id_cours=1&id_cours=2", "id_cours[gt]=1", "id_groupe=1"]) expect(refus(await e1.get(`/api/questionnaires/a-remplir?${filtre}`))).toEqual(INVALIDE);
    expect(refus(await p.get("/api/studio-quiz/sessions?id_questionnaire=abc"))).toEqual(INVALIDE);
    expect((await p.get("/api/studio-quiz/sessions")).status).toBe(200);
});
