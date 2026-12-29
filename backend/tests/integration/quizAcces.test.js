import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { copieNeuve, creerQuiz, debuter, donner, lire, modifier, rendre } from "./helpers/quizSeul.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { TentativeQuiz } from "../../models/index.js";

/** Quiz fait seul : qui peut le commencer, avec quel code, et la copie que le prof saisit pour un élève. */

let p;
let e;
let e2;
let etudiant;
let classe;

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    const autre = await createUser("etudiant");
    classe = (await createPlanningFixture({ admin, enseignant: prof, etudiant })).groupe.id_groupe;
    [p, e, e2] = await Promise.all([loginAs(prof), loginAs(etudiant), loginAs(autre)]);
}, 120000);
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const nombreDeCopies = (session) => TentativeQuiz.count({ where: { id_session: session.id_session } });
const mauvaisCode = (session) => (session.code === "AAAAAA" ? "BBBBBB" : "AAAAAA");

describe("Commencer un quiz", () => {
    test("quiz absent, autre classe, code manquant ou différent, aperçu du prof : le même 404", async () => {
        const quiz = await creerQuiz(p);
        const libre = await donner(p, quiz);
        const deLaClasse = await donner(p, quiz, { id_groupe: classe });
        const apercu = await donner(p, quiz, { essai: true });
        const refus = [
            await debuter(e2, { id_session: 999999 }, { code: libre.code }),
            await debuter(e2, deLaClasse),
            await debuter(e2, deLaClasse, {}),
            await debuter(e2, libre, {}),
            await debuter(e2, libre, { code: mauvaisCode(libre) }),
            await debuter(e2, apercu),
        ];
        for (const r of refus) {
            expect(r.status).toBe(404);
            expect(r.body).toEqual(refus[0].body);
        }
        expect(refus[0].body.message).toBe("Quiz introuvable. Entrez son code pour le rejoindre.");
        for (const s of [libre, deLaClasse, apercu]) expect(await nombreDeCopies(s)).toBe(0);
    });

    test("étudiant de la classe : sans code ; quiz sans classe : bon code, puis reprise et nouvelle tentative sans code", async () => {
        const quiz = await creerQuiz(p, { tentatives_max: 2 });
        expect((await debuter(e, await donner(p, quiz, { id_groupe: classe }), {})).status).toBe(201);

        const libre = await donner(p, quiz);
        const premiere = await debuter(e, libre, { code: libre.code.toLowerCase() });
        expect(premiere.status).toBe(201);
        expect((await debuter(e, libre, {})).body).toEqual({ id_tentative: premiere.body.id_tentative, reprise: true });
        await rendre(e, premiere.body.id_tentative);
        expect((await debuter(e, libre, {})).body.reprise).toBe(false);
        // La copie d'un autre n'ouvre rien
        expect((await debuter(e2, libre, {})).status).toBe(404);
    });

    test.each([["champ en trop", { id_user: 1 }], ["code trop long", { code: "ABCDEFGHJ" }], ["code trop court", { code: "ABC" }], ["code qui n'est pas un texte", { code: 123456 }], ["code nul", { code: null }], ["code en liste", { code: ["ABCDEF"] }], ["code avec un signe", { code: "ABC-DEF" }]])("%s : 400, aucune copie", async (_, corps) => {
        const libre = await donner(p, await creerQuiz(p));
        expect((await debuter(e, libre, corps)).status).toBe(400);
        expect(await nombreDeCopies(libre)).toBe(0);
    });

    test("20 codes par quart d'heure et par compte, accueil et début ensemble ; un début réussi ne compte pas", async () => {
        const quiz = await creerQuiz(p, { tentatives_max: 0 });
        const libre = await donner(p, quiz);
        for (let i = 0; i < 3; i += 1) expect((await debuter(e2, libre)).status).toBe(201);
        for (let i = 0; i < 10; i += 1) expect((await e2.send("post", "/api/passations/rejoindre", { code: "ZZZZZZ" })).status).toBe(404);
        // L'écriture de l'adresse ne change pas le compte
        for (let i = 0; i < 10; i += 1) expect((await (i % 2 ? debuter(e2, libre, { code: mauvaisCode(libre) }) : e2.send("post", "/api/passations/REJOINDRE/", { code: "ZZZZZZ" }))).status).toBe(404);
        expect((await debuter(e2, libre, { code: mauvaisCode(libre) })).status).toBe(429);
        expect((await e2.send("post", "/api/passations/rejoindre", { code: libre.code })).status).toBe(429);
        // Un autre compte n'est pas touché, ni un quiz qui se commence sans code
        expect((await debuter(e, libre)).status).toBe(201);
        expect((await debuter(e2, libre, {})).status).toBe(201);
    });
});

describe("Copie saisie par le prof", () => {
    const saisir = async (session) => (await p.send("post", `/api/studio-quiz/sessions/${session.id_session}/copies-saisies`, { id_user: etudiant.id_user, rendre: false })).body.id_tentative;

    test("en cours, elle reste au prof : commencer, lire, répondre et rendre donnent 409, rien ne change", async () => {
        const session = await donner(p, await creerQuiz(p, { duree_min: 30 }), { id_groupe: classe });
        const id = await saisir(session);
        const avant = (await TentativeQuiz.findByPk(id)).toJSON();
        const question = avant.ordre.questions[0];
        const refus = [
            await debuter(e, session, {}),
            await lire(e, id),
            await e.send("put", `/api/passations/tentatives/${id}/reponses/${question}`, { reponse: "o2" }),
            await rendre(e, id),
        ];
        for (const r of refus) expect([r.status, r.body.code]).toEqual([409, "COPIE_SAISIE"]);
        expect((await TentativeQuiz.findByPk(id)).toJSON()).toEqual(avant);
        expect((await e.get("/api/passations/mes-tentatives")).body.map((c) => c.id_tentative)).not.toContain(id);

        // Une date changée ne lui donne pas d'heure de fin
        await modifier(p, session, { fermeture: new Date(Date.now() + 3600000).toISOString() });
        expect((await TentativeQuiz.findByPk(id)).echeance).toBeNull();

        await p.send("put", `/api/studio-quiz/copies/${id}/saisie`, { reponses: { [question]: "o2" }, rendre: true });
        const rendue = await lire(e, id);
        expect(rendue.body.resultat).toMatchObject({ points: 1, max: 2, corrige_ouvert: false });
        expect((await e.get("/api/passations/mes-tentatives")).body.map((c) => c.id_tentative)).toContain(id);
    });

    test("la copie d'un autre étudiant reste introuvable", async () => {
        const copie = await copieNeuve(e, await donner(p, await creerQuiz(p)));
        expect((await lire(e2, copie.id_tentative)).status).toBe(404);
    });
});
