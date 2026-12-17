import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, SessionQuiz } from "../../models/index.js";
import { oublierIdentite } from "../../services/etablissement/identite.js";
import sequelize from "../../config/db.js";

/**
 * QJE-14a : interrupteur éteint, quiz noté inchangé, collègue 404, nature figée,
 * session réelle de questionnaire refusée, essai de l'auteur permis.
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
    await resetDatabase();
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

    test("collègue 404, nature figée, session réelle refusée, essai permis", async () => {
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
        expect(reelle.status).toBe(409);
        expect(reelle.body.code).toBe("REPONSE_NON_OUVERTE");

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
