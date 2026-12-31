import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { copieNeuve, creerQuiz, donner, lire, modifier, rendre, repondre } from "./helpers/quizSeul.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { QUESTION, REPONDRE_JUSTE } from "../helpers/questionsDirect.js";

/** Quiz fait seul : repères propres à la copie, forme des réponses, copies commencées avant les repères. */

const TYPES = ["ordre", "association"];
const QUESTIONS = TYPES.map((type) => {
    const { id_question: _, ...question } = QUESTION[type];
    return question;
});

let p;
let e;
let classe;
let quiz;

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    const etudiant = await createUser("etudiant");
    classe = (await createPlanningFixture({ admin, enseignant: prof, etudiant })).groupe.id_groupe;
    [p, e] = await Promise.all([loginAs(prof), loginAs(etudiant)]);
    quiz = await creerQuiz(p, { correction: "fin" }, QUESTIONS);
}, 120000);
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const question = (copie, type) => copie.questions.find((q) => q.type === type);
const juste = (copie, type) => REPONDRE_JUSTE[type](question(copie, type));
const ligneDe = (copie) => TentativeQuiz.findByPk(copie.id_tentative);

/** Répond juste aux deux questions, rend, puis lit la copie côté prof. */
const finir = async (copie) => {
    for (const type of TYPES) expect((await repondre(e, copie, QUESTION[type].enonce, { reponse: juste(copie, type) })).status).toBe(200);
    expect((await rendre(e, copie.id_tentative)).body.resultat).toMatchObject({ points: 2, max: 2, corrige_ouvert: false });
    return (await p.get(`/api/studio-quiz/copies/${copie.id_tentative}`)).body;
};

test("copie neuve : repères à l'écran, identifiants en base, corrigé lisible avec les mêmes repères", async () => {
    const session = await donner(p, quiz, { id_groupe: classe });
    const copie = await copieNeuve(e, session);
    expect(question(copie, "ordre").elements.map((x) => x.id)).toEqual(["r1", "r2", "r3", "r4"]);
    const reponses = Object.fromEntries(TYPES.map((type) => [question(copie, type).id_question, juste(copie, type)]));
    await finir(copie);

    const figee = (await SessionQuiz.findByPk(session.id_session)).questions.find((q) => q.type === "ordre");
    expect((await ligneDe(copie)).reponses[figee.id_question]).toEqual(figee.donnees.elements.map((x) => x.id));

    expect((await modifier(p, session, { statut: "fermee" })).status).toBe(200);
    const vue = (await lire(e, copie.id_tentative)).body;
    expect(vue.reponses).toEqual(reponses);
    for (const d of vue.resultat.detail) expect(d.bonne_reponse).toEqual(reponses[d.id_question]);
});

test("copie commencée avant les repères : elle se finit avec ses identifiants ; le prof lit la même chose", async () => {
    const session = await donner(p, quiz, { id_groupe: classe });
    const neuve = await copieNeuve(e, session);
    const ligne = await ligneDe(neuve);
    const { reperes: _, ...ordre } = ligne.ordre;
    await ligne.update({ ordre });
    const ancienne = (await lire(e, neuve.id_tentative)).body;
    expect(question(ancienne, "ordre").elements.map((x) => x.id)).toEqual(ordre.options[question(ancienne, "ordre").id_question].elements);
    const copieDuProf = await finir(ancienne);
    expect(JSON.stringify(copieDuProf)).not.toMatch(/"r\d"/);
});

test("copie neuve : la lecture du prof ne porte aucun repère", async () => {
    const copie = await copieNeuve(e, await donner(p, quiz, { id_groupe: classe }));
    expect(JSON.stringify(await finir(copie))).not.toMatch(/"r\d"/);
});

test("réponse ou champ refusé : 400, rien n'est enregistré", async () => {
    const copie = await copieNeuve(e, await donner(p, quiz, { id_groupe: classe }));
    const bonne = juste(copie, "ordre");
    const refuses = [
        { reponse: ["r1", "r2", "r3", "r9"] },
        { reponse: ["r1", "r1", "r2", "r3"] },
        { reponse: "r1" },
        { reponse: bonne, marquee: "oui" },
        { reponse: bonne, valider: 1 },
        { reponse: bonne, points: 2 },
    ];
    for (const corps of refuses) expect((await repondre(e, copie, QUESTION.ordre.enonce, corps)).status).toBe(400);
    expect((await repondre(e, copie, QUESTION.association.enonce, { reponse: { p9: "r1" } })).status).toBe(400);
    expect(await ligneDe(copie)).toMatchObject({ reponses: {}, marquees: [], verrouillees: [] });
});
