// Questionnaires du studio et migration de leur nature.
import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, QuestionQuiz, SessionQuiz } from "../../models/index.js";
import { oublierIdentite } from "../../services/etablissement/identite.js";
import sequelize from "../../config/db.js";

/**
 * QJE-14a : interrupteur éteint, quiz noté inchangé, collègue 404, nature figée,
 * session réelle de questionnaire refusée sans date de fin ni classe, essai de l'auteur permis.
 * QJE-14b, étape 1 : capacité, détail fermé, position, ordre et sections, passage en anonyme.
 */

let prof;
let collegue;
let p;
let c;

const interrupteur = async (allume) => {
    await ConfigurationEtablissement.update({ questionnaires_actifs: allume }, { where: { id: 1 } });
    oublierIdentite();
};

const jourDe = (valeur) => {
    if (valeur instanceof Date) return valeur.toISOString().slice(0, 10);
    return String(valeur ?? "").slice(0, 10);
};

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    prof = await createUser("enseignant");
    collegue = await createUser("enseignant");
    [p, c] = await Promise.all([loginAs(prof), loginAs(collegue)]);
});
beforeEach(async () => {
    await resetRateLimiters();
});
afterAll(async () => {
    await interrupteur(false);
    await closeDatabase();
});

describe("Nature des questionnaires", () => {
    test("interrupteur éteint : un questionnaire est refusé, un quiz noté se crée et s'ouvre", async () => {
        const refuse = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Avis de fin de cours", nature: "questionnaire" });
        expect(refuse.status).toBe(403);
        expect(refuse.body.code).toBe("QUESTIONNAIRES_FERMES");

        const quiz = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Contrôle de réseaux" });
        expect(quiz.status).toBe(201);
        expect(quiz.body).toMatchObject({ nature: "quiz", anonyme: false });
        const question = await p.send("post", `/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}/questions`, {
            type: "vrai_faux", enonce: "SSH écoute sur le port 22", points: 2, donnees: { reponse: true },
        });
        expect(question.status).toBe(201);
        const obligatoire = await p.send("post", `/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}/questions`, {
            type: "vrai_faux", enonce: "Une question obligatoire", obligatoire: true, donnees: { reponse: false },
        });
        expect(obligatoire.status).toBe(400);
        expect(obligatoire.body.code).toBe("OBLIGATOIRE_INTERDIT");

        const session = await p.send("post", `/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}/sessions`, { titre: "Passation" });
        expect(session.status).toBe(201);
        expect(session.body).toMatchObject({ nature: "quiz", anonyme: false, close_le: null });
        const exporte = await p.get(`/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}/export`);
        expect(exporte.body.version).toBe(1);
        const importe = await c.send("post", "/api/studio-quiz/import", exporte.body);
        expect(importe.status).toBe(201);
        expect(importe.body.nature).toBe("quiz");
    });

    test("collègue 404, nature figée, session réelle refusée sans classe, essai permis", async () => {
        await interrupteur(true);
        const cree = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Inscription au rattrapage", nature: "questionnaire", anonyme: true });
        expect(cree.status).toBe(201);
        expect(cree.body).toMatchObject({ nature: "questionnaire", anonyme: true });
        expect(cree.body.rappel).toMatch(/santé/);
        const id = cree.body.id_questionnaire;

        expect((await c.get(`/api/studio-quiz/questionnaires/${id}`)).status).toBe(404);
        const nature = await p.send("put", `/api/studio-quiz/questionnaires/${id}`, { nature: "quiz" });
        expect(nature.status).toBe(409);
        expect(nature.body.code).toBe("NATURE_FIGEE");

        const section = await p.send("post", `/api/studio-quiz/questionnaires/${id}/sections`, { titre: "La salle" });
        expect(section.status).toBe(201);
        const question = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, {
            type: "echelle_lineaire",
            enonce: "La salle est-elle claire ?",
            obligatoire: true,
            donnees: { minimum: 1, maximum: 5, libelle_min: "Peu", libelle_max: "Très" },
        });
        expect(question.status).toBe(201);
        expect(question.body.points).toBe(0);
        expect(question.body.obligatoire).toBe(true);

        const reelle = await p.send("post", `/api/studio-quiz/questionnaires/${id}/sessions`, { titre: "Pour la classe" });
        // Depuis QJE-14c, une vraie passation s'ouvre, mais à une classe (questionnairesReponses.test.js)
        expect(reelle.status).toBe(400);
        expect(reelle.body.code).toBe("DATE_DE_FIN");

        const essai = await p.send("post", `/api/studio-quiz/questionnaires/${id}/sessions`, { essai: true, close_le: "2028-01-15" });
        expect(essai.status).toBe(201);
        expect(essai.body).toMatchObject({ essai: true, nature: "questionnaire", anonyme: true });
        const ligne = await SessionQuiz.findByPk(essai.body.id_session);
        expect(jourDe(ligne.close_le)).toBe("2028-01-15");
        expect(ligne.questions[0]).toMatchObject({ obligatoire: true, id_section: section.body.id_section });
        expect(ligne.sections).toHaveLength(1);

        const exporte = await p.get(`/api/studio-quiz/questionnaires/${id}/export`);
        expect(exporte.body.version).toBe(2);
        const importe = await c.send("post", "/api/studio-quiz/import", exporte.body);
        expect(importe.status).toBe(201);
        expect(importe.body).toMatchObject({ nature: "questionnaire", anonyme: true });
        expect(importe.body.sections).toHaveLength(1);

        await interrupteur(false);
        const liste = await p.get("/api/studio-quiz/questionnaires");
        expect(liste.body.find((q) => q.id_questionnaire === id)).toBeUndefined();
        const ecriture = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, {
            type: "numerique", enonce: "Combien de tables ?", donnees: { unite: "" },
        });
        expect(ecriture.status).toBe(403);
        expect(ecriture.body.code).toBe("QUESTIONNAIRES_FERMES");
    });

    test("capacité, détail fermé, quiz noté encore lisible, collègue 404", async () => {
        await interrupteur(false);
        const fermee = await p.get("/api/studio-quiz/capacite");
        expect(fermee.status).toBe(200);
        expect(fermee.body).toEqual({ questionnaires_ouverts: false });
        const liste = await p.get("/api/studio-quiz/questionnaires");
        expect(Array.isArray(liste.body)).toBe(true);

        const quiz = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Interrogation de routage" });
        expect((await p.get(`/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}`)).status).toBe(200);

        await interrupteur(true);
        expect((await p.get("/api/studio-quiz/capacite")).body).toEqual({ questionnaires_ouverts: true });
        const avis = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Avis sur un atelier", nature: "questionnaire" });
        const id = avis.body.id_questionnaire;
        expect((await p.get(`/api/studio-quiz/questionnaires/${id}`)).status).toBe(200);
        expect((await c.get(`/api/studio-quiz/questionnaires/${id}`)).status).toBe(404);

        await interrupteur(false);
        const detail = await p.get(`/api/studio-quiz/questionnaires/${id}`);
        expect(detail.status).toBe(403);
        expect(detail.body.code).toBe("QUESTIONNAIRES_FERMES");
        expect((await c.get(`/api/studio-quiz/questionnaires/${id}`)).status).toBe(404);
        expect((await p.get(`/api/studio-quiz/questionnaires/${quiz.body.id_questionnaire}`)).status).toBe(200);
    });

    test("position facultative : insertion, ajout en fin, hors bornes sans écriture, collègue 404", async () => {
        const quiz = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Ordre des questions" });
        const id = quiz.body.id_questionnaire;
        const une = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Première question", points: 1, donnees: { reponse: true } });
        const deux = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Deuxième question", points: 1, donnees: { reponse: false } });
        expect(une.body.ordre).toBe(0);
        expect(deux.body.ordre).toBe(1);

        const milieu = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Question du milieu", points: 1, position: 1, donnees: { reponse: true } });
        expect(milieu.status).toBe(201);
        expect(milieu.body.ordre).toBe(1);
        const detail = await p.get(`/api/studio-quiz/questionnaires/${id}`);
        expect(detail.body.questions.map((q) => q.enonce)).toEqual(["Première question", "Question du milieu", "Deuxième question"]);

        const hors = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Hors bornes", points: 1, position: 9, donnees: { reponse: true } });
        expect(hors.status).toBe(400);
        expect((await QuestionQuiz.count({ where: { id_questionnaire: id } }))).toBe(3);
        const texte = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Position texte", points: 1, position: "1", donnees: { reponse: true } });
        expect(texte.status).toBe(400);
        expect((await QuestionQuiz.count({ where: { id_questionnaire: id } }))).toBe(3);
        expect((await c.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "vrai_faux", enonce: "Chez le collègue", points: 1, position: 0, donnees: { reponse: true } })).status).toBe(404);
    });

    test("ordre et sections : ids seul inchangé, déplacement atomique, saut refusé sans écriture partielle", async () => {
        await interrupteur(true);
        const avis = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Saut entre sections", nature: "questionnaire" });
        const id = avis.body.id_questionnaire;
        const s1 = await p.send("post", `/api/studio-quiz/questionnaires/${id}/sections`, { titre: "Participation" });
        const s2 = await p.send("post", `/api/studio-quiz/questionnaires/${id}/sections`, { titre: "Suite" });
        const q1 = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, {
            type: "choix_unique", enonce: "As-tu participé ?", id_section: s1.body.id_section,
            donnees: { options: [{ id: "o1", texte: "Oui" }, { id: "o2", texte: "Non" }] },
            sauts: { o2: { vers: "section", id_section: s2.body.id_section } },
        });
        const q2 = await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, {
            type: "numerique", enonce: "Combien de tables ?", id_section: s2.body.id_section, donnees: { unite: "" },
        });
        expect(q1.status).toBe(201);

        const idsSeuls = await p.send("put", `/api/studio-quiz/questionnaires/${id}/ordre`, { ids: [q2.body.id_question, q1.body.id_question] });
        expect(idsSeuls.status).toBe(200);
        expect(idsSeuls.body.questions.map((q) => q.id_question)).toEqual([q2.body.id_question, q1.body.id_question]);
        expect(idsSeuls.body.questions.find((q) => q.id_question === q1.body.id_question).id_section).toBe(s1.body.id_section);

        const refuse = await p.send("put", `/api/studio-quiz/questionnaires/${id}/ordre`, {
            ids: [q1.body.id_question, q2.body.id_question],
            sections: { [q1.body.id_question]: s2.body.id_section },
        });
        expect(refuse.status).toBe(400);
        expect(refuse.body.code).toBe("SAUT_EN_ARRIERE");
        expect(refuse.body.message).toMatch(/Suite/);
        const apres = await p.get(`/api/studio-quiz/questionnaires/${id}`);
        expect(apres.body.questions.find((q) => q.id_question === q1.body.id_question).id_section).toBe(s1.body.id_section);
        expect(apres.body.questions.map((q) => q.id_question)).toEqual([q2.body.id_question, q1.body.id_question]);

        const deplace = await p.send("put", `/api/studio-quiz/questionnaires/${id}/ordre`, {
            ids: [q1.body.id_question, q2.body.id_question],
            sections: { [q2.body.id_question]: s1.body.id_section },
        });
        expect(deplace.status).toBe(200);
        expect(deplace.body.questions.map((q) => q.id_question)).toEqual([q1.body.id_question, q2.body.id_question]);
        expect(deplace.body.questions.find((q) => q.id_question === q2.body.id_question).id_section).toBe(s1.body.id_section);

        expect((await c.send("put", `/api/studio-quiz/questionnaires/${id}/ordre`, { ids: [q1.body.id_question, q2.body.id_question] })).status).toBe(404);
    });

    test("passage en anonyme refusé s'il reste une réponse rédigée, sans écriture", async () => {
        await interrupteur(true);
        const avis = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Avis nominatif", nature: "questionnaire", anonyme: false });
        const id = avis.body.id_questionnaire;
        await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, { type: "reponse_courte", enonce: "Votre nom d'atelier ?", donnees: {} });
        const refuse = await p.send("put", `/api/studio-quiz/questionnaires/${id}`, { anonyme: true });
        expect(refuse.status).toBe(400);
        expect(refuse.body.code).toBe("TYPE_INTERDIT_EN_ANONYME");
        expect(refuse.body.message).toMatch(/1/);
        expect((await p.get(`/api/studio-quiz/questionnaires/${id}`)).body.anonyme).toBe(false);

        const propre = await p.send("post", "/api/studio-quiz/questionnaires", { titre: "Avis sans texte", nature: "questionnaire" });
        await p.send("post", `/api/studio-quiz/questionnaires/${propre.body.id_questionnaire}/questions`, { type: "numerique", enonce: "Combien de places ?", donnees: {} });
        const ok = await p.send("put", `/api/studio-quiz/questionnaires/${propre.body.id_questionnaire}`, { anonyme: true });
        expect(ok.status).toBe(200);
        expect(ok.body.anonyme).toBe(true);
    });

    test("la migration 0084 se retire puis se rejoue", async () => {
        const { migrator } = await import("../../migrations/migrator.js");
        const nom = "0084-questionnaires-nature-sections.js";
        await migrator.down({ migrations: [nom] });
        const [parties] = await sequelize.query("SHOW COLUMNS FROM Questionnaires LIKE 'nature'");
        expect(parties).toHaveLength(0);
        await migrator.up({ migrations: [nom] });
        const [retour] = await sequelize.query("SHOW COLUMNS FROM Questionnaires LIKE 'nature'");
        expect(retour).toHaveLength(1);
        const [config] = await sequelize.query("SELECT questionnaires_actifs AS actif FROM ConfigurationEtablissement WHERE id = 1", { type: "SELECT" });
        expect(Number(config.actif)).toBe(0);
    });
});
