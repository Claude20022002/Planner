import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Appartenir, ReponseDirect, SessionQuiz } from "../../models/index.js";
import { avecTirage } from "../../../shared/quiz/studio/tirageDirect.js";
import { QUESTION, REPONDRE_JUSTE, TROIS_TYPES, idDe } from "../helpers/questionsDirect.js";

/**
 * Rôle : association, texte à trous et image dans une partie en direct (QJE-19, lot 2), avec la base.
 * Ces types ne se lancent pas encore : la partie est lancée avec une question permise, puis ses
 * questions sont remplacées en base.
 */

let p;
let e;
let c;
let collegue;
let etranger;
let etudiant;
let camarade;
let fixture;

const PERMISE = { type: "vrai_faux", enonce: "TCP garantit l'ordre des segments.", points: 1, donnees: { reponse: true } };
// Sans média : l'image elle-même est vérifiée par quizDirect.test.js
const TROIS = TROIS_TYPES.map((type) => ({ ...QUESTION[type], id_media: null }));

const lancer = async (question = PERMISE) => {
    const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Réseaux" })).body;
    expect((await p.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, question)).status).toBe(201);
    return p.send("post", "/api/quiz-direct", { id_questionnaire: quiz.id_questionnaire, id_groupe: fixture.groupe.id_groupe });
};

const agir = (direct, action) => p.send("post", `/api/quiz-direct/${direct.id_session}/${action}`);
const ecran = async (client, direct) => (await client.get(`/api/quiz-direct/${direct.id_session}/joueur`)).body;
const envoyer = (client, direct, corps) => client.send("post", `/api/quiz-direct/${direct.id_session}/reponses`, corps);

/** Partie rejointe par les deux étudiants, avec ces questions, première question ouverte. */
const ouvrir = async (questions, { partiel = true } = {}) => {
    const direct = (await lancer()).body;
    const session = await SessionQuiz.findByPk(direct.id_session);
    await session.update({ questions, reglages: { ...session.reglages, notation_partielle: partiel } });
    for (const client of [e, c]) expect((await client.send("post", `/api/quiz-direct/${direct.id_session}/rejoindre`)).status).toBe(200);
    expect((await agir(direct, "suivante")).body.etape).toBe("question");
    return direct;
};

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    collegue = await createUser("enseignant");
    etudiant = await createUser("etudiant", { prenom: "Mintsa", nom: "Obame" });
    camarade = await createUser("etudiant", { prenom: "Yasmine", nom: "Alaoui" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    await Appartenir.create({ id_user_etudiant: camarade.id_user, id_groupe: fixture.groupe.id_groupe });
    await Appartenir.create({ id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe });
    p = await loginAs(prof);
    e = await loginAs(etudiant);
    c = await loginAs(camarade);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

test("une partie avec les trois types : réponses, points partiels, classement, historique et résultats", async () => {
    const direct = await ouvrir(TROIS.map((q) => avecTirage(q)));

    // Association : tout juste, puis une ligne sur trois
    const association = await ecran(e, direct);
    expect(association.duree_s).toBe(60);
    expect(await ecran(c, direct)).toMatchObject({ question: association.question });
    expect((await envoyer(e, direct, { index: 0, reponse: REPONDRE_JUSTE.association(association.question) })).status).toBe(200);
    expect((await envoyer(c, direct, { index: 0, reponse: { p1: idDe(association.question.droites, "80"), p2: idDe(association.question.droites, "443") } })).status).toBe(200);
    const corrigee = (await p.get(`/api/quiz-direct/${direct.id_session}`)).body;
    expect(corrigee.etape).toBe("correction");
    expect(corrigee.correction).toMatchObject({ justes: 1, par_element: [{ id: "p1", justes: 2 }, { id: "p2", justes: 1 }, { id: "p3", justes: 1 }], points: null });
    const lui = await ecran(c, direct);
    expect(lui.ma_reponse.statut).toBe("partiel");
    expect(lui.ma_reponse.points).toBeGreaterThan(0);
    const gardee = await ReponseDirect.findOne({ where: { id_session: direct.id_session, id_user: camarade.id_user, index_question: 0 } });
    expect(gardee.reponse).toEqual({ p1: "p1", p2: "d1" });

    // Texte à trous : le texte faux ne va pas au tableau
    await agir(direct, "suivante");
    await envoyer(e, direct, { index: 1, reponse: { 1: "dns", 2: "DHCP" } });
    await envoyer(c, direct, { index: 1, reponse: { 1: "Passerelle" } });
    const trous = (await p.get(`/api/quiz-direct/${direct.id_session}`)).body;
    expect(trous.correction.par_element).toEqual([{ id: "1", justes: 1 }, { id: "2", justes: 1 }]);
    expect(JSON.stringify(trous)).not.toMatch(/Passerelle/i);

    // Image
    expect((await agir(direct, "suivante")).body.duree_s).toBe(30);
    await envoyer(e, direct, { index: 2, reponse: { x: 15.5, y: 20 } });
    await envoyer(c, direct, { index: 2, reponse: { x: 80, y: 90 } });
    expect((await p.get(`/api/quiz-direct/${direct.id_session}`)).body.correction).toMatchObject({ justes: 1, points: [{ x: 16, y: 20 }, { x: 80, y: 90 }] });

    const classement = (await agir(direct, "classement")).body.classement;
    expect(classement.map((j) => [j.prenom, j.rang])).toEqual([["Mintsa", 1], ["Yasmine", 2]]);
    expect((await agir(direct, "suivante")).body.etape).toBe("termine");

    // Yasmine : un tiers, zéro, zéro ; Mintsa : tout juste
    const [ligne] = (await p.get(`/api/studio-quiz/sessions?id_questionnaire=${direct.id_questionnaire}`)).body;
    expect(ligne).toMatchObject({ participants: 2, copies_rendues: 2 });
    expect(ligne.moyenne).toBeCloseTo(55.5, 0);
    const { body } = await p.get(`/api/studio-quiz/sessions/${direct.id_session}/resultats`);
    expect(body.questions.map((q) => q.type)).toEqual(TROIS_TYPES);
    expect(body.questions[1].detail.erreurs).toEqual([{ id: "1", textes: [{ texte: "Passerelle", nombre: 1 }] }, { id: "2", textes: [] }]);
    const texte = JSON.stringify(body);
    for (const u of [etudiant, camarade]) for (const valeur of [u.nom, u.prenom, u.email]) expect(texte).not.toContain(valeur);

    // Un autre prof ne lit ni la partie ni ses résultats
    const autre = await loginAs(collegue);
    expect((await autre.get(`/api/quiz-direct/${direct.id_session}`)).status).toBe(404);
    expect((await autre.get(`/api/studio-quiz/sessions/${direct.id_session}/resultats`)).status).toBe(404);
});

test("envois refusés : 400, sans ligne écrite ; la question reste ouverte à une vraie réponse", async () => {
    const direct = await ouvrir([avecTirage(QUESTION.association)]);
    const juste = REPONDRE_JUSTE.association((await ecran(e, direct)).question);
    const refuses = [
        { index: 0, reponse: { p9: "r1" } },
        { index: 0, reponse: { p1: "r9" } },
        { index: 0, reponse: { p1: "r1", p2: "r1" } },
        { index: 0, reponse: {} },
        { index: 0, reponse: "r1" },
        { index: "0", reponse: juste },
        { index: 0.5, reponse: juste },
        { reponse: juste },
        { index: 0, reponse: juste, points: 1000 },
    ];
    for (const corps of refuses) expect((await envoyer(e, direct, corps)).status).toBe(400);
    expect(await ReponseDirect.count({ where: { id_session: direct.id_session } })).toBe(0);
    expect((await envoyer(e, direct, { index: 0, reponse: juste })).body).toEqual({ envoyee: true });
});

test("un étudiant d'une autre classe ne rejoint ni ne répond", async () => {
    const direct = await ouvrir([avecTirage(QUESTION.association)]);
    const x = await loginAs(etranger);
    expect((await x.send("post", `/api/quiz-direct/${direct.id_session}/rejoindre`)).status).toBe(403);
    expect((await envoyer(x, direct, { index: 0, reponse: { p1: "r1" } })).status).toBe(403);
});

test("une partie sans tirage se joue jusqu'au bout", async () => {
    const direct = await ouvrir([QUESTION.ordre]);
    expect((await envoyer(e, direct, { index: 0, reponse: ["e1", "e2", "e3", "e4"] })).status).toBe(200);
    expect((await envoyer(c, direct, { index: 0, reponse: ["e2", "e1", "e3", "e4"] })).status).toBe(200);
    expect(await ecran(e, direct)).toMatchObject({ etape: "correction", bonne_reponse: ["e1", "e2", "e3", "e4"], ma_reponse: { statut: "juste" } });
    expect((await agir(direct, "suivante")).body.etape).toBe("termine");
});

test("une remise en ordre lancée par la route garde son tirage, le même pour tous", async () => {
    const { type, enonce, points, donnees } = QUESTION.ordre;
    const direct = (await lancer({ type, enonce, points, donnees })).body;
    for (const client of [e, c]) await client.send("post", `/api/quiz-direct/${direct.id_session}/rejoindre`);
    const tableau = (await agir(direct, "suivante")).body;
    const telephone = await ecran(e, direct);
    expect(telephone.question).toEqual(tableau.question);
    expect((await ecran(c, direct)).question).toEqual(telephone.question);
    expect((await envoyer(e, direct, { index: 0, reponse: REPONDRE_JUSTE.ordre(telephone.question) })).status).toBe(200);
    await agir(direct, "fermer");
    expect((await ecran(e, direct)).ma_reponse.statut).toBe("juste");
});

test("les trois types ne se lancent pas encore", async () => {
    const { type, enonce, points, donnees } = QUESTION.association;
    const res = await lancer({ type, enonce, points, donnees });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("QUESTIONS_HORS_DIRECT");
});
