// ADM-01, lot c3d, annexe R244 à R250 (passation de quiz) : le droit `jeux.jouer` ouvre le routeur
// à l'étudiant, à l'enseignant et à l'intervenant. Le service ne laisse passer une épreuve qu'aux
// étudiants ; un animateur ne relit que son propre quiz d'essai (404 sinon), et la copie d'un autre
// n'existe pas pour lui. Un compte sans le droit reçoit 403 DROIT_REQUIS.
import { resetDatabase, closeDatabase, createUser, loginAs } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";

let admin;
let scolarite;
let prof;
let intervenant;
let eleve;
let clients;
let session;
let essai;
let tentative;
let copie;

/** Un questionnaire d'une question, ouvert en session de passation (l'API du Studio quiz). */
const creerQuiz = async () => {
    const quiz = (await clients.prof.send("post", "/api/studio-quiz/questionnaires", { titre: "Réseaux", etiquettes: ["R301"] })).body;
    const question = await clients.prof.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, {
        type: "reponse_courte", enonce: "Sigle de la résolution d'adresse ?", points: 1, donnees: { acceptees: ["ARP"] },
    });
    expect(question.status).toBe(201);
    return quiz;
};

/** Ouvre une session de passation sur ce questionnaire ; `essai` : l'aperçu de l'enseignant. */
const ouvrir = async (quiz, corps = {}) => {
    const res = await clients.prof.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/sessions`, corps);
    expect(res.status).toBe(201);
    return res.body;
};

/**
 * Un cas par ligne de l'annexe. L'étudiant passe ; l'enseignant et l'intervenant sont refusés par
 * le service (403) ; la copie de l'étudiant n'existe pas pour eux (404).
 */
const LIGNES = [
    { r: "R244", methode: "post", url: () => "/api/passations/rejoindre", corps: () => ({ code: session.code }), attendu: { prof: [403], intervenant: [403], eleve: [200] } },
    { r: "R245", methode: "get", url: () => "/api/passations/mes-tentatives", attendu: { prof: [200], intervenant: [200], eleve: [200] } },
    { r: "R246", methode: "post", url: () => `/api/passations/sessions/${session.id_session}/tentatives`, corps: () => ({ code: session.code }), attendu: { prof: [403], intervenant: [403], eleve: [201] } },
    { r: "R247", methode: "get", url: () => `/api/passations/tentatives/${tentative}`, attendu: { prof: [404], intervenant: [404], eleve: [200] } },
    { r: "R248", methode: "put", url: () => `/api/passations/tentatives/${tentative}/reponses/${copie.questions[0].id_question}`, corps: () => ({ reponse: "ARP" }), attendu: { prof: [404], intervenant: [404], eleve: [200] } },
    { r: "R249", methode: "post", url: () => `/api/passations/tentatives/${tentative}/rendre`, attendu: { prof: [404], intervenant: [404], eleve: [200] } },
    { r: "R250", methode: "get", url: () => `/api/passations/tentatives/${tentative}/medias/999999`, attendu: { prof: [404], intervenant: [404], eleve: [404] } },
];

/** Statut attendu, le corps dans le message : ici tous les refus sont des 403 ou des 404. */
const attendreStatut = (res, attendus, libelle) => {
    if (!attendus.includes(res.status)) throw new Error(`${libelle} : ${res.status} ${JSON.stringify(res.body)} (attendu ${attendus.join(" ou ")})`);
};

const requete = (client, ligne) => (ligne.methode === "get"
    ? client.get(ligne.url())
    : client.send(ligne.methode, ligne.url(), ligne.corps ? ligne.corps() : {}));

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    scolarite = await createUser("enseignant");
    prof = await createUser("enseignant");
    intervenant = await createUser("enseignant");
    eleve = await createUser("etudiant");
    clients = {
        admin: await loginAs(admin),
        scolarite: await loginAs(scolarite),
        prof: await loginAs(prof),
        eleve: await loginAs(eleve),
    };
    await remplacerRoles(admin, scolarite.id_user, { roles: ["scolarite"] });
    await remplacerRoles(admin, intervenant.id_user, { roles: ["intervenant"] });
    clients.intervenant = await loginAs(intervenant);

    const quiz = await creerQuiz();
    session = await ouvrir(quiz);
    essai = await ouvrir(quiz, { essai: true });

    // La copie de l'étudiant : une tentative en cours, une seule question
    const commence = await clients.eleve.send("post", `/api/passations/sessions/${session.id_session}/tentatives`, { code: session.code });
    expect(commence.status).toBe(201);
    tentative = commence.body.id_tentative;
    copie = (await clients.eleve.get(`/api/passations/tentatives/${tentative}`)).body;
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Annexe R244 à R250 : le droit jeux.jouer", () => {
    test.each(LIGNES)("$r — $methode : l'étudiant, l'enseignant et l'intervenant", async (ligne) => {
        for (const role of ["prof", "intervenant", "eleve"]) {
            attendreStatut(await requete(clients[role], ligne), ligne.attendu[role], `${ligne.r} (${role})`);
        }
    });

    test.each(LIGNES)("$r — un compte sans le droit : 403 DROIT_REQUIS", async (ligne) => {
        for (const role of ["admin", "scolarite"]) {
            const res = await requete(clients[role], ligne);
            expect([role, res.status, res.body.code]).toEqual([role, 403, "DROIT_REQUIS"]);
        }
    });

    test("R244 à R246 : l'enseignant ne passe que son propre quiz d'essai", async () => {
        expect((await clients.prof.send("post", "/api/passations/rejoindre", { code: essai.code })).status).toBe(200);
        expect((await clients.prof.send("post", `/api/passations/sessions/${essai.id_session}/tentatives`)).status).toBe(201);
        // L'aperçu d'un autre compte n'existe pas : même réponse qu'un code inconnu
        const autre = await clients.intervenant.send("post", "/api/passations/rejoindre", { code: essai.code });
        expect(autre.status).toBe(404);
        expect(autre.body).toEqual((await clients.intervenant.send("post", "/api/passations/rejoindre", { code: "ZZZZ" })).body);
        expect((await clients.prof.get("/api/passations/mes-tentatives")).body).toEqual([]);
        expect((await clients.eleve.get("/api/passations/mes-tentatives")).body).toEqual([
            expect.objectContaining({ id_tentative: tentative }),
        ]);
    });

    test.each(LIGNES.slice(3))("$r : une copie hors portée donne le même 404 qu'une copie absente", async (ligne) => {
        const autreEleve = await loginAs(await createUser("etudiant"));
        const absente = { ...ligne, url: () => ligne.url().replace(`/tentatives/${tentative}`, "/tentatives/999999") };
        const reponse = await requete(autreEleve, ligne);
        expect(reponse.status).toBe(404);
        expect(reponse.body).toEqual((await requete(autreEleve, absente)).body);
    });

    test("R244 : un animateur ne passe aucune session destinée aux étudiants", async () => {
        // Le refus par le rôle (R244 à R246) est distinct du droit : pas de code DROIT_REQUIS
        const refuse = await clients.prof.send("post", "/api/passations/rejoindre", { code: session.code });
        expect(refuse.status).toBe(403);
        expect(refuse.body.code).not.toBe("DROIT_REQUIS");
    });
});
