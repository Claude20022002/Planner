// QJE-14c : ouvrir un questionnaire non noté à une classe, y répondre, modifier, refuser le reste.
import { AnneeUniversitaire, Appartenir, Groupe, ParticipationAnonyme, ReponseAnonyme, SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { CHOIX, creerClasse, creerQuestionnaire, dansJours, demanderOuverture, envoyer, ouvrirAvis, reglerInterrupteur } from "./helpers/questionnaires.js";

let classe;
let p;
let e1;
let e2;
let dehors;
let collegue;
const idDe = (client) => client.user.id_user;

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    classe = await creerClasse(2);
    ({ p } = classe);
    [e1, e2] = classe.etudiants;
    dehors = await loginAs(await createUser("etudiant"));
    collegue = await loginAs(await createUser("enseignant"));
});
beforeEach(async () => {
    await resetRateLimiters();
    await reglerInterrupteur(true);
});
afterAll(async () => {
    await reglerInterrupteur(false);
    await closeDatabase();
});

describe("Ouvrir", () => {
    test("classe et date de fin obligatoires, module déduit, fin du jour choisi, date d'effacement", async () => {
        const { id } = await creerQuestionnaire(p);
        const corps = { id_groupe: classe.fixture.groupe.id_groupe, close_le: dansJours(14), prevenir: false };
        const refus = async (change, statut, code) => {
            const r = await demanderOuverture(p, id, { ...corps, ...change });
            expect([r.status, r.body.code]).toEqual([statut, code]);
        };
        await refus({ id_groupe: undefined }, 400, "CLASSE_REQUISE");
        await refus({ close_le: undefined }, 400, "DATE_DE_FIN");
        await refus({ close_le: dansJours(-1) }, 400, "DATE_DE_FIN");
        await refus({ close_le: dansJours(190) }, 400, "DATE_DE_FIN");
        await refus({ id_groupe: classe.fixture.autreGroupe.id_groupe }, 403, "INTERDIT");
        await refus({ id_cours: 999999 }, 403, "INTERDIT");
        expect((await demanderOuverture(collegue, id, corps)).status).toBe(404);

        const session = await ouvrirAvis(classe, id);
        expect(session).toMatchObject({ nature: "questionnaire", ouverte: true, modifiable: false, close_le: dansJours(14), id_cours: classe.fixture.cours.id_cours, reponses: 0, notification: null });
        expect(new Date(session.fermeture) > new Date(`${dansJours(14)}T12:00:00Z`)).toBe(true);
        expect(session.efface_le > dansJours(370)).toBe(true);
    });

    test("un questionnaire vide ne s'ouvre pas", async () => {
        const { id } = await creerQuestionnaire(p, { questions: [] });
        const r = await demanderOuverture(p, id, { id_groupe: classe.fixture.groupe.id_groupe, close_le: dansJours(3) });
        expect(r.status).toBe(400);
    });
});

describe("Répondre", () => {
    test("nominatif : liste, lecture, envoi, une seule réponse, sans note ni correction", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        const liste = (await e1.get("/api/questionnaires/a-remplir")).body;
        expect(liste.questionnaires.find((q) => q.id_session === session.id_session)).toMatchObject({ a_repondu: false, anonyme: false, cours: { id_cours: classe.fixture.cours.id_cours } });
        const lu = (await e1.get(`/api/questionnaires/${session.id_session}`)).body;
        expect(lu).toMatchObject({ etat: "a_remplir", reponses: {} });
        expect(lu.questions.map((q) => q.id_question)).toEqual(questions.map((q) => q.id_question));

        const manque = await envoyer(e1, session, { [questions[1].id_question]: 3 });
        expect(manque.status).toBe(400);
        expect(manque.body).toMatchObject({ code: "OBLIGATOIRE_MANQUANT", questions: [questions[0].id_question] });
        const invalide = await envoyer(e1, session, { [questions[0].id_question]: "o9" });
        expect([invalide.status, invalide.body.code]).toEqual([400, "REPONSE_INVALIDE"]);
        expect(await TentativeQuiz.count({ where: { id_session: session.id_session } })).toBe(0);

        expect((await envoyer(e1, session, { [questions[0].id_question]: "o1" })).status).toBe(201);
        const encore = await envoyer(e1, session, { [questions[0].id_question]: "o2" });
        expect([encore.status, encore.body.code]).toEqual([409, "DEJA_REPONDU"]);
        const copies = await TentativeQuiz.findAll({ where: { id_session: session.id_session } });
        expect(copies).toHaveLength(1);
        expect(copies[0]).toMatchObject({ id_user: idDe(e1), statut: "rendue", points: null, pourcentage: null, reponses: { [questions[0].id_question]: "o1" } });

        const apres = (await e1.get(`/api/questionnaires/${session.id_session}`)).body;
        expect(apres.etat).toBe("repondu");
        expect(apres).not.toHaveProperty("questions");
        expect((await e1.get("/api/questionnaires/a-remplir")).body.questionnaires.find((q) => q.id_session === session.id_session).a_repondu).toBe(true);
        expect((await e2.get("/api/questionnaires/a-remplir")).body.questionnaires.find((q) => q.id_session === session.id_session).a_repondu).toBe(false);
        const passation = (await p.get(`/api/studio-quiz/sessions?id_questionnaire=${id}`)).body[0];
        expect(passation).toMatchObject({ reponses: 1, moyenne: null });
    });

    test("le serveur refait le chemin : une réponse d'une section sautée n'est pas gardée", async () => {
        const { id } = await creerQuestionnaire(p, { questions: [] });
        const section = async (titre) => (await p.send("post", `/api/studio-quiz/questionnaires/${id}/sections`, { titre })).body.id_section;
        const [s1, s2, s3] = [await section("Début"), await section("Milieu"), await section("Fin")];
        const ajouter = async (corps) => {
            const r = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, corps);
            expect(r.status).toBe(201);
            return r.body.id_question;
        };
        const q1 = await ajouter({ ...CHOIX, id_section: s1, sauts: { o2: { vers: "section", id_section: s3 } } });
        const q2 = await ajouter({ type: "numerique", enonce: "Combien d'heures ?", obligatoire: true, id_section: s2, donnees: {} });
        const q3 = await ajouter({ type: "numerique", enonce: "Combien de places ?", id_section: s3, donnees: {} });
        const session = await ouvrirAvis(classe, id);
        expect((await envoyer(e1, session, { [q1]: "o1", [q3]: 4 })).body).toMatchObject({ code: "OBLIGATOIRE_MANQUANT", questions: [q2] });
        expect((await envoyer(e1, session, { [q1]: "o2", [q2]: 12, [q3]: 4 })).status).toBe(201);
        const copie = await TentativeQuiz.findOne({ where: { id_session: session.id_session } });
        expect(copie.reponses).toEqual({ [q1]: "o2", [q3]: 4 });
    });

    test.each([[false], [true]])("deux envois simultanés (anonyme : %s) : une seule réponse", async (anonyme) => {
        const { id, questions } = await creerQuestionnaire(p, { anonyme });
        const session = await ouvrirAvis(classe, id);
        const envois = await Promise.all(["o1", "o2", "o1", "o2"].map((choix) => envoyer(e1, session, { [questions[0].id_question]: choix })));
        expect(envois.map((r) => r.status).sort()).toEqual([201, 409, 409, 409]);
        expect(envois.filter((r) => r.status === 409).every((r) => r.body.code === "DEJA_REPONDU")).toBe(true);
        const Table = anonyme ? ReponseAnonyme : TentativeQuiz;
        expect(await Table.count({ where: { id_session: session.id_session } })).toBe(1);
        if (anonyme) expect(await ParticipationAnonyme.count({ where: { id_session: session.id_session } })).toBe(1);
    });
});

describe("Refus", () => {
    test("autre classe, autre rôle, autre année, compte non connecté", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        const reponses = { [questions[0].id_question]: "o1" };
        const url = `/api/questionnaires/${session.id_session}`;
        for (const r of [await dehors.get(url), await envoyer(dehors, session, reponses)]) expect([r.status, r.body.code]).toEqual([403, "QUIZ_AUTRE_CLASSE"]);
        expect((await dehors.get("/api/questionnaires/a-remplir")).body.questionnaires).toEqual([]);
        for (const client of [p, collegue]) expect((await envoyer(client, session, reponses)).status).toBe(403);

        // L'étudiant n'est plus dans la classe que par une année passée
        const annee = (libelle, active, an) => AnneeUniversitaire.create({ libelle, active, date_debut: `${an}-09-01`, date_fin: `${an + 1}-08-31` });
        const passee = await annee("2001-2002", false, 2001);
        await AnneeUniversitaire.update({ active: false }, { where: {} });
        const courante = await annee("2002-2003", true, 2002);
        const { groupe } = classe.fixture;
        const avant = groupe.id_annee ?? null;
        await Groupe.update({ id_annee: passee.id_annee }, { where: { id_groupe: groupe.id_groupe } });
        try {
            expect((await e1.get(url)).body.code).toBe("QUIZ_AUTRE_CLASSE");
            expect((await e1.get("/api/questionnaires/a-remplir")).body.questionnaires).toEqual([]);
        } finally {
            await Groupe.update({ id_annee: avant }, { where: { id_groupe: groupe.id_groupe } });
            await AnneeUniversitaire.destroy({ where: { id_annee: [passee.id_annee, courante.id_annee] } });
        }
        expect((await e1.get(url)).status).toBe(200);
    });

    test("interrupteur éteint : tout s'arrête, rien ne s'efface, le quiz noté continue", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        await reglerInterrupteur(false);
        const url = `/api/questionnaires/${session.id_session}`;
        const fermes = [
            await e1.get(url),
            await envoyer(e1, session, { [questions[0].id_question]: "o1" }),
            await envoyer(e1, session, {}, "put"),
            await e1.send("post", "/api/passations/rejoindre", { code: session.code }),
            await p.get(`/api/studio-quiz/sessions/${session.id_session}/synthese`),
            await p.send("put", `/api/studio-quiz/sessions/${session.id_session}`, { statut: "fermee" }),
            await demanderOuverture(p, id, { id_groupe: classe.fixture.groupe.id_groupe, close_le: dansJours(3) }),
        ];
        for (const r of fermes) expect([r.status, r.body.code]).toEqual([403, "QUESTIONNAIRES_FERMES"]);
        expect((await e1.get("/api/questionnaires/a-remplir")).body).toEqual({ actif: false, questionnaires: [] });
        expect((await p.get("/api/studio-quiz/sessions")).body.filter((s) => s.nature === "questionnaire")).toEqual([]);
        expect(await SessionQuiz.count({ where: { id_session: session.id_session } })).toBe(1);
    });

    test("le code mène au questionnaire ; épreuve, copies, résultats et saisie restent aux quiz notés", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        const rejoint = await e1.send("post", "/api/passations/rejoindre", { code: session.code });
        expect(rejoint.body).toEqual({ nature: "questionnaire", id_session: session.id_session });
        expect((await dehors.send("post", "/api/passations/rejoindre", { code: session.code })).body.code).toBe("QUIZ_AUTRE_CLASSE");
        await envoyer(e1, session, { [questions[0].id_question]: "o1" });
        const { id_tentative: copie } = await TentativeQuiz.findOne({ where: { id_session: session.id_session } });
        const base = `/api/studio-quiz/sessions/${session.id_session}`;
        const refus = [
            await e1.send("post", `/api/passations/sessions/${session.id_session}/tentatives`),
            await e1.get(`/api/passations/tentatives/${copie}`),
            await p.get(`${base}/resultats`),
            await p.get(`${base}/resultats.csv`),
            await p.get(`${base}/eleves`),
            await p.send("post", `${base}/copies-saisies`, { id_user: idDe(e2) }),
            await p.get(`/api/studio-quiz/copies/${copie}`),
            await p.send("put", `/api/studio-quiz/copies/${copie}/saisie`, { reponses: {} }),
        ];
        for (const r of refus) expect([r.status, r.body.code]).toEqual([409, "QUESTIONNAIRE_SANS_COPIE"]);
        expect((await e1.get("/api/passations/mes-tentatives")).body.filter((c) => c.id_session === session.id_session)).toEqual([]);
        expect((await collegue.get(`${base}/synthese`)).status).toBe(404);
    });
});

describe("Fermer, repousser, modifier", () => {
    test("fermé : plus d'envoi ; un nominatif se rouvre, dans les six mois", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        const url = `/api/studio-quiz/sessions/${session.id_session}`;
        const ferme = await p.send("put", url, { statut: "fermee" });
        expect(ferme.body).toMatchObject({ statut: "fermee", ouverte: false });
        expect(new Date(ferme.body.fermeture) <= new Date()).toBe(true);
        const envoi = await envoyer(e1, session, { [questions[0].id_question]: "o1" });
        expect([envoi.status, envoi.body.code]).toEqual([409, "QUESTIONNAIRE_FERME"]);
        expect((await e1.get(`/api/questionnaires/${session.id_session}`)).body.etat).toBe("ferme");

        expect((await p.send("put", url, { statut: "ouverte", close_le: dansJours(190) })).body.code).toBe("DATE_DE_FIN");
        expect((await p.send("put", url, { statut: "ouverte" })).body).toMatchObject({ ouverte: true, close_le: dansJours(14) });
        expect((await p.send("put", url, { close_le: dansJours(30) })).body).toMatchObject({ ouverte: true, close_le: dansJours(30) });
        expect((await envoyer(e1, session, { [questions[0].id_question]: "o1" })).status).toBe(201);
    });

    test("la date de fin dépassée ferme sans que personne n'agisse", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        await SessionQuiz.update({ fermeture: new Date(Date.now() - 1000) }, { where: { id_session: session.id_session } });
        expect((await envoyer(e1, session, { [questions[0].id_question]: "o1" })).body.code).toBe("QUESTIONNAIRE_FERME");
        expect((await e1.get("/api/questionnaires/a-remplir")).body.questionnaires.some((q) => q.id_session === session.id_session)).toBe(false);
    });

    test("modifier sa réponse : si l'auteur l'a permis, en nominatif, jamais celle d'un autre", async () => {
        const { id, questions } = await creerQuestionnaire(p);
        const q = questions[0].id_question;
        const fige = await ouvrirAvis(classe, id);
        await envoyer(e1, fige, { [q]: "o1" });
        expect((await envoyer(e1, fige, { [q]: "o2" }, "put")).body.code).toBe("MODIFICATION_INTERDITE");

        const souple = await ouvrirAvis(classe, id, { modification: true });
        await envoyer(e1, souple, { [q]: "o1" });
        expect((await e1.get(`/api/questionnaires/${souple.id_session}`)).body).toMatchObject({ etat: "modifiable", reponses: { [q]: "o1" } });
        expect((await envoyer(e2, souple, { [q]: "o2" }, "put")).status).toBe(404);
        expect((await envoyer(e1, souple, { [q]: "o2" }, "put")).status).toBe(200);
        const copies = await TentativeQuiz.findAll({ where: { id_session: souple.id_session } });
        expect(copies.map((c) => [c.id_user, c.reponses])).toEqual([[idDe(e1), { [q]: "o2" }]]);
        await p.send("put", `/api/studio-quiz/sessions/${souple.id_session}`, { statut: "fermee" });
        expect((await envoyer(e1, souple, { [q]: "o1" }, "put")).body.code).toBe("QUESTIONNAIRE_FERME");
    });

    test("un étudiant d'un sous-groupe répond à ce qui vise sa promotion", async () => {
        const { groupe, filiere } = classe.fixture;
        const td = await Groupe.create({ nom_groupe: "TD-14C", niveau: "3A", effectif: 10, annee_scolaire: groupe.annee_scolaire, id_filiere: filiere.id_filiere, id_groupe_parent: groupe.id_groupe, type_groupe: "TD" });
        const etudiant = await createUser("etudiant");
        await Appartenir.create({ id_user_etudiant: etudiant.id_user, id_groupe: td.id_groupe });
        const client = await loginAs(etudiant);
        const { id, questions } = await creerQuestionnaire(p);
        const session = await ouvrirAvis(classe, id);
        expect((await envoyer(client, session, { [questions[0].id_question]: "o1" })).status).toBe(201);
    });
});
