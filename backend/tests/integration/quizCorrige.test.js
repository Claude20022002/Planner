import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { copieNeuve, creerQuiz, debuter, donner, lire, modifier, rendre, repondre } from "./helpers/quizSeul.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { MediaQuiz, SessionQuiz, TentativeQuiz } from "../../models/index.js";

/**
 * Quiz fait seul : ce que l'étudiant lit de sa copie avant et après la fermeture, et la date de
 * fermeture qui vaut pour toutes les copies, même celles déjà commencées.
 */

const SSH = "Port de SSH ?";
const ARP = "Sigle de la résolution d'adresse ?";
const MINUTE = 60 * 1000;
const dans = (ms) => new Date(Date.now() + ms);
const iso = (ms) => dans(ms).toISOString();

let p;
let e;
let e2;
let prof;
let etudiant;
let classe;

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    const autre = await createUser("etudiant");
    classe = (await createPlanningFixture({ admin, enseignant: prof, etudiant })).groupe.id_groupe;
    [p, e, e2] = await Promise.all([loginAs(prof), loginAs(etudiant), loginAs(autre)]);
}, 120000);
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const ligneDe = (copie) => TentativeQuiz.findByPk(copie.id_tentative);

/** La copie rendue ne porte que la note totale : ni question, ni réponse, ni commentaire, ni transcription. */
const attendreNoteSeule = (vue) => {
    expect(vue).toMatchObject({ statut: "rendue", questions: [], medias: {}, reponses: {}, marquees: [], verrouillees: [], retours: {} });
    expect(Object.keys(vue.resultat).sort()).toEqual(["complet", "corrige_le", "corrige_ouvert", "max", "mode", "points", "pourcentage", "reussi"]);
    expect(vue.resultat.corrige_ouvert).toBe(false);
    expect(JSON.stringify(vue)).not.toMatch(/Le port 22|Relisez|bonne_reponse|Transcription du cours/);
};

describe("Le corrigé s'ouvre à la fermeture", () => {
    test.each([["à une classe", () => ({ id_groupe: classe })], ["sans classe", () => ({})]])("quiz donné %s : note totale, puis corrigé, puis de nouveau la note s'il est rouvert", async (_, cible) => {
        const quiz = await creerQuiz(p, { tentatives_max: 1 });
        const media = await MediaQuiz.create({ id_user: prof.id_user, type: "audio", type_mime: "audio/mpeg", nom: "cours.mp3", taille: 3, empreinte: "0".repeat(64), contenu: Buffer.from("ID3"), transcription: { texte: "Transcription du cours", segments: [] } });
        const session = await donner(p, quiz, cible());
        const figees = (await SessionQuiz.findByPk(session.id_session)).questions;
        await SessionQuiz.update({ questions: figees.map((q) => ({ ...q, id_media: media.id_media })) }, { where: { id_session: session.id_session } });

        const copie = await copieNeuve(e, session);
        const urlMedia = `/api/passations/tentatives/${copie.id_tentative}/medias/${media.id_media}`;
        expect((await e.get(urlMedia)).status).toBe(200);
        await repondre(e, copie, SSH, { reponse: "o2" });
        const rendue = (await rendre(e, copie.id_tentative)).body;
        attendreNoteSeule(rendue);
        expect(rendue.resultat).toMatchObject({ mode: "fin", points: 1, max: 2, pourcentage: 50, corrige_le: null });
        expect((await e.get(urlMedia)).status).toBe(404);

        // Le commentaire du prof attend lui aussi la fermeture
        const note = await p.send("put", `/api/studio-quiz/copies/${copie.id_tentative}/questions/${figees[1].id_question}/note`, { points: 0.5, commentaire: "Relisez le cours" });
        expect(note.status).toBe(200);
        attendreNoteSeule((await lire(e, copie.id_tentative)).body);
        expect((await e.get("/api/passations/mes-tentatives")).body[0]).toMatchObject({ id_tentative: copie.id_tentative, pourcentage: 75, corrige_ouvert: false });

        expect((await modifier(p, session, { statut: "fermee" })).status).toBe(200);
        const corrige = (await lire(e, copie.id_tentative)).body;
        expect(corrige.resultat.corrige_ouvert).toBe(true);
        expect(corrige.questions).toHaveLength(2);
        expect(corrige.resultat.detail[0]).toMatchObject({ bonne_reponse: "o2", explication: "Le port 22." });
        expect(corrige.resultat.detail[1].commentaire).toBe("Relisez le cours");
        expect(corrige.medias[media.id_media].transcription).toBe("Transcription du cours");
        expect((await e.get("/api/passations/mes-tentatives")).body[0].corrige_ouvert).toBe(true);

        expect((await modifier(p, session, { statut: "ouverte" })).status).toBe(200);
        attendreNoteSeule((await lire(e, copie.id_tentative)).body);
    });

    test("par la date : la copie dit quand il s'ouvrira ; il s'ouvre 30 secondes après", async () => {
        const session = await donner(p, await creerQuiz(p), { fermeture: iso(60 * MINUTE) });
        const copie = await copieNeuve(e, session);
        const rendue = (await rendre(e, copie.id_tentative)).body;
        attendreNoteSeule(rendue);
        expect(Math.abs(new Date(rendue.resultat.corrige_le) - new Date(session.fermeture))).toBeLessThan(1000);

        await SessionQuiz.update({ fermeture: dans(-10 * 1000) }, { where: { id_session: session.id_session } });
        attendreNoteSeule((await lire(e, copie.id_tentative)).body);
        await SessionQuiz.update({ fermeture: dans(-MINUTE) }, { where: { id_session: session.id_session } });
        expect((await lire(e, copie.id_tentative)).body.resultat).toMatchObject({ corrige_ouvert: true, reponses_visibles: true });
    });

    test("score seul et jamais : la fermeture n'ouvre rien ; entraînement : corrigé aussitôt", async () => {
        const attendus = { score: { mode: "score", points: 0 }, jamais: { mode: "jamais" } };
        for (const [correction, attendu] of Object.entries(attendus)) {
            const session = await donner(p, await creerQuiz(p, { correction }));
            const copie = await copieNeuve(e, session);
            await rendre(e, copie.id_tentative);
            await modifier(p, session, { statut: "fermee" });
            const vue = (await lire(e, copie.id_tentative)).body;
            expect(vue).toMatchObject({ questions: [], reponses: {}, resultat: attendu });
            expect(vue.resultat).not.toHaveProperty("detail");
        }
        const libre = await donner(p, await creerQuiz(p, { correction: "immediate" }));
        const copie = await copieNeuve(e, libre);
        expect((await rendre(e, copie.id_tentative)).body.resultat.detail).toHaveLength(2);
    });

    test("l'aperçu du prof montre toujours le corrigé", async () => {
        const quiz = await creerQuiz(p, { correction: "jamais" });
        const apercu = await donner(p, quiz, { essai: true });
        const copie = await copieNeuve(p, apercu);
        expect((await rendre(p, copie.id_tentative)).body.resultat).toMatchObject({ corrige_ouvert: true });
    });
});

describe("La fermeture vaut pour toutes les copies", () => {
    test("date avancée puis repoussée : la fin suit, sans dépasser la durée du quiz", async () => {
        const session = await donner(p, await creerQuiz(p, { duree_min: 30 }), { fermeture: iso(20 * MINUTE) });
        const copie = await copieNeuve(e, session);
        const fin = async () => new Date((await ligneDe(copie)).echeance).getTime();
        const proche = (a, b) => expect(Math.abs(a - b)).toBeLessThan(2000);
        proche(await fin(), new Date(session.fermeture).getTime());

        const avancee = dans(10 * MINUTE);
        expect((await modifier(p, session, { fermeture: avancee.toISOString() })).status).toBe(200);
        proche(await fin(), avancee.getTime());
        const enregistree = await repondre(e, copie, SSH, { reponse: "o2" });
        proche(new Date(enregistree.body.echeance).getTime(), avancee.getTime());

        for (const fermeture of [iso(90 * MINUTE), null]) {
            await modifier(p, session, { fermeture });
            proche(await fin(), new Date(copie.debut).getTime() + 30 * MINUTE);
        }
    });

    test("une copie au temps écoulé est rendue avant le calcul et ne repart pas", async () => {
        const session = await donner(p, await creerQuiz(p, { duree_min: 30 }), { fermeture: iso(20 * MINUTE) });
        const copie = await copieNeuve(e, session);
        await TentativeQuiz.update({ echeance: dans(-MINUTE) }, { where: { id_tentative: copie.id_tentative } });
        await modifier(p, session, { fermeture: iso(60 * MINUTE) });
        expect((await ligneDe(copie)).statut).toBe("rendue");
    });

    test("réponse dans la marge acceptée ; après une date passée ou une fermeture, refusée et copie rendue", async () => {
        const session = await donner(p, await creerQuiz(p), { fermeture: iso(20 * MINUTE) });
        const copie = await copieNeuve(e, session);
        const finA = (ms) => Promise.all([
            SessionQuiz.update({ fermeture: dans(ms) }, { where: { id_session: session.id_session } }),
            TentativeQuiz.update({ echeance: dans(ms) }, { where: { id_tentative: copie.id_tentative } }),
        ]);
        await finA(-10 * 1000);
        expect((await repondre(e, copie, SSH, { reponse: "o2" })).status).toBe(200);
        await finA(-MINUTE);
        const tard = await repondre(e, copie, ARP, { reponse: "ARP" });
        expect([tard.status, tard.body.code]).toEqual([409, "TEMPS_ECOULE"]);
        expect(await ligneDe(copie)).toMatchObject({ statut: "rendue", points: 1 });
        expect(Object.keys((await ligneDe(copie)).reponses)).toHaveLength(1);
    });

    test("fermer et répondre en même temps, 20 fois : ni erreur 500, ni copie en cours, ni réponse perdue", async () => {
        const quiz = await creerQuiz(p, { tentatives_max: 0 });
        for (let i = 0; i < 20; i += 1) {
            await resetRateLimiters();
            const session = await donner(p, quiz);
            const copie = await copieNeuve(e, session);
            const [reponse, fermeture, debut] = await Promise.all([repondre(e, copie, SSH, { reponse: "o2" }), modifier(p, session, { statut: "fermee" }), debuter(e2, session)]);
            expect(fermeture.status).toBe(200);
            expect([200, 409]).toContain(reponse.status);
            expect([201, 409]).toContain(debut.status);
            expect(await TentativeQuiz.count({ where: { id_session: session.id_session, statut: "en_cours" } })).toBe(0);
            // Une réponse acceptée est notée
            expect((await ligneDe(copie)).points).toBe(reponse.status === 200 ? 1 : 0);
        }
    }, 120000);

    test("rouvrir après la date : 409 sans date, puis « sans date » ou nouvelle date", async () => {
        const session = await donner(p, await creerQuiz(p), { fermeture: iso(20 * MINUTE) });
        const passee = dans(-MINUTE);
        const remettre = () => SessionQuiz.update({ statut: "fermee", fermeture: passee }, { where: { id_session: session.id_session } });
        await remettre();
        const refus = await modifier(p, session, { statut: "ouverte" });
        expect([refus.status, refus.body.code]).toEqual([409, "FERMETURE_PASSEE"]);
        expect((await SessionQuiz.findByPk(session.id_session)).statut).toBe("fermee");
        expect((await debuter(e, session)).body.code).toBe("QUIZ_FERME");

        expect((await modifier(p, session, { statut: "ouverte", fermeture: null })).body).toMatchObject({ statut: "ouverte", fermeture: null });
        await remettre();
        expect((await modifier(p, session, { statut: "ouverte", fermeture: iso(30 * MINUTE) })).body.statut).toBe("ouverte");
        expect((await debuter(e, session)).status).toBe(201);
    });

    test.each([["date passée", () => ({ fermeture: iso(-MINUTE) })], ["date illisible", () => ({ fermeture: "demain" })], ["champ en trop", () => ({ statut: "fermee", essai: true })], ["statut inconnu", () => ({ statut: "close" })]])("%s : 400, rien ne change", async (_, corps) => {
        const session = await donner(p, await creerQuiz(p), { fermeture: iso(20 * MINUTE) });
        const avant = (await SessionQuiz.findByPk(session.id_session)).toJSON();
        expect((await modifier(p, session, corps())).status).toBe(400);
        expect((await SessionQuiz.findByPk(session.id_session)).toJSON()).toEqual(avant);
    });

    test("un autre prof ne ferme pas ce quiz : 404", async () => {
        const session = await donner(p, await creerQuiz(p));
        const autre = await loginAs(await createUser("enseignant"));
        expect((await modifier(autre, session, { statut: "fermee" })).status).toBe(404);
        expect((await SessionQuiz.findByPk(session.id_session)).statut).toBe("ouverte");
    });
});

test("mes copies : la dernière d'abord, même quand deux copies datent de la même seconde", async () => {
    const quiz = await creerQuiz(p);
    const copies = [];
    for (let i = 0; i < 2; i += 1) copies.push(await copieNeuve(e2, await donner(p, quiz)));
    // createdAt n'est pas modifiable par le modèle : la requête directe donne la même seconde aux deux
    await TentativeQuiz.sequelize.query("UPDATE TentativesQuiz SET createdAt = '2026-12-01 10:00:00' WHERE id_tentative IN (?)", { replacements: [copies.map((c) => c.id_tentative)] });
    const liste = (await e2.get("/api/passations/mes-tentatives")).body.map((c) => c.id_tentative);
    const rangs = copies.map((c) => liste.indexOf(c.id_tentative));
    expect(rangs[0]).toBe(rangs[1] + 1);
});
