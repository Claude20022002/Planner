// Noter une copie de devoir ou de quiz par l'API : une valeur qui n'est pas un nombre est refusée et ne laisse aucune trace.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Devoir, DevoirRendu, Notification, TentativeQuiz } from "../../models/index.js";

const MAUVAISES = [null, "", [], true, "12abc", "1"];

let fixture;
let prof;
let etudiant;
let p;
let e;
let drapeauAvant;

beforeAll(async () => {
    drapeauAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    await resetDatabase();
    const admin = await createUser("admin");
    prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    [p, e] = await Promise.all([loginAs(prof), loginAs(etudiant)]);
});
beforeEach(() => resetRateLimiters());
afterAll(async () => {
    if (drapeauAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = drapeauAvant;
    await closeDatabase();
});

test("devoir : refus en 400, ni note ni notification ; un vrai 0 est enregistré", async () => {
    const devoir = await Devoir.create({
        type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe,
        id_user_enseignant: prof.id_user, date_limite: new Date(Date.now() + 86_400_000),
    });
    const noter = (corps) => p.send("put", `/api/devoirs/${devoir.id_devoir}/copies/${etudiant.id_user}/note`, corps);
    const rendus = () => DevoirRendu.count({ where: { id_devoir: devoir.id_devoir } });
    const alertes = () => Notification.count({ where: { titre: "Devoir corrigé", id_user: etudiant.id_user } });
    // Sur un devoir, null veut dire « validé sans note » (COU-18, devoirsSansNote.test.js)
    for (const corps of [...MAUVAISES.filter((v) => v !== null).map((note) => ({ note })), {}, { note: 21 }, { note: 12, id_user: prof.id_user }, { note: 12, commentaire: {} }]) {
        expect([corps, (await noter(corps)).status]).toEqual([corps, 400]);
    }
    expect([await rendus(), await alertes()]).toEqual([0, 0]);
    expect((await noter({ note: 0 })).body).toMatchObject({ note: 0, commentaire: null });
    expect([await rendus(), await alertes()]).toEqual([1, 1]);
});

test("quiz : refus en 400, la correction ne change pas ; un vrai 0 est enregistré", async () => {
    const quiz = (await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Réseaux" })).body;
    const base = `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}`;
    const question = await p.send("post", `${base}/questions`, { type: "reponse_libre", enonce: "Rôle d'un routeur ?", points: 2, donnees: { corrige: "Relie des réseaux" } });
    expect(question.status).toBe(201);
    const session = (await p.send("post", `${base}/sessions`, { id_groupe: fixture.groupe.id_groupe })).body;
    const { id_tentative } = (await e.send("post", `/api/passations/sessions/${session.id_session}/tentatives`)).body;
    expect((await e.send("post", `/api/passations/tentatives/${id_tentative}/rendre`)).status).toBe(200);
    const noter = (corps) => p.send("put", `/api/studio-quiz/copies/${id_tentative}/questions/${question.body.id_question}/note`, corps);
    expect((await noter({ points: 1.5, commentaire: "Bien" })).status).toBe(200);
    const avant = (await TentativeQuiz.findByPk(id_tentative)).toJSON();
    for (const corps of [...MAUVAISES.map((points) => ({ points })), {}, { points: 3 }, { points: 1, statut: "juste" }, { points: 1, commentaire: [] }]) {
        expect([corps, (await noter(corps)).status]).toEqual([corps, 400]);
    }
    expect((await TentativeQuiz.findByPk(id_tentative)).toJSON()).toEqual(avant);
    expect((await noter({ points: 0 })).body).toMatchObject({ points: 0, complet: true });
});
