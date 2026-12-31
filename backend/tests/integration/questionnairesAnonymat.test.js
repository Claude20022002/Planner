// QJE-14c : ce que l'anonymat garantit en base et par l'API, et la montée et descente de la 0085.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { ParticipationAnonyme, ReponseAnonyme, SessionQuiz } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { closeDatabase, resetDatabase } from "./helpers/testApp.js";
import { creerClasse, creerQuestionnaire, dansJours, envoyer, ouvrirAvis, reglerInterrupteur } from "./helpers/questionnaires.js";

jest.setTimeout(180000);

let classe;
let p;
const colonnes = async (table) => Object.keys(await sequelize.getQueryInterface().describeTable(table)).sort();
const fermer = (session) => p.send("put", `/api/studio-quiz/sessions/${session.id_session}`, { statut: "fermee" });
const synthese = async (session) => (await p.get(`/api/studio-quiz/sessions/${session.id_session}/synthese`)).body;

const ouvrirAnonyme = async () => {
    const { id, questions } = await creerQuestionnaire(p, { anonyme: true });
    return { id, q: questions[0].id_question, session: await ouvrirAvis(classe, id, { modification: true }) };
};

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    classe = await creerClasse(3);
    ({ p } = classe);
});
beforeEach(async () => {
    await resetRateLimiters();
    await reglerInterrupteur(true);
});
afterEach(() => jest.restoreAllMocks());
afterAll(async () => {
    await reglerInterrupteur(false);
    await closeDatabase();
});

test("les deux tables n'ont que les colonnes prévues : ni étudiant avec la réponse, ni heure, ni numéro", async () => {
    expect(await colonnes("ReponsesAnonymes")).toEqual(["id_reponse", "id_session", "reponses"]);
    expect(await colonnes("ParticipationsAnonymes")).toEqual(["id_session", "id_user"]);
});

test("un envoi ne touche pas la passation ; l'identifiant est tiré au hasard ; rien ne se modifie", async () => {
    const { q, session } = await ouvrirAnonyme();
    expect(session.modifiable).toBe(false);
    const passee = "2020-01-01 00:00:00";
    await sequelize.query("UPDATE SessionsQuiz SET updatedAt = ? WHERE id_session = ?", { replacements: [passee, session.id_session] });
    const [e1] = classe.etudiants;
    const envoi = await envoyer(e1, session, { [q]: "o1" });
    expect(envoi.status).toBe(201);
    expect(Object.keys(envoi.body).sort()).toEqual(["close_le", "envoye", "modifiable"]);
    expect(new Date((await SessionQuiz.findByPk(session.id_session)).updatedAt).getUTCFullYear()).toBeLessThan(2021);
    const ligne = await ReponseAnonyme.findOne({ where: { id_session: session.id_session } });
    // Version 4 : aléatoire. UUID() de MySQL rend une version 1, qui contient l'heure
    expect(ligne.id_reponse).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect((await envoyer(e1, session, { [q]: "o2" }, "put")).body.code).toBe("MODIFICATION_INTERDITE");
    const relu = (await e1.get(`/api/questionnaires/${session.id_session}`)).body;
    expect(relu.etat).toBe("repondu");
    expect(relu).not.toHaveProperty("reponses");
});

test("une panne entre les deux écritures ne laisse aucune ligne : l'étudiant peut renvoyer", async () => {
    const { q, session } = await ouvrirAnonyme();
    const [e1] = classe.etudiants;
    jest.spyOn(console, "error").mockImplementation(() => {});
    const { ReponseAnonyme: Reelle } = await import("../../models/studio.js");
    const panne = jest.spyOn(Reelle, "create").mockRejectedValueOnce(new Error("panne"));
    expect((await envoyer(e1, session, { [q]: "o1" })).status).toBe(500);
    expect(panne).toHaveBeenCalled();
    panne.mockRestore();
    const where = { id_session: session.id_session };
    expect([await ParticipationAnonyme.count({ where }), await ReponseAnonyme.count({ where })]).toEqual([0, 0]);
    expect((await envoyer(e1, session, { [q]: "o1" })).status).toBe(201);
});

test("synthèse après la fermeture seulement, à partir de 3 réponses, et jamais de réouverture", async () => {
    const { q, session } = await ouvrirAnonyme();
    const url = `/api/studio-quiz/sessions/${session.id_session}`;
    for (const etudiant of classe.etudiants) await envoyer(etudiant, session, { [q]: "o1" });
    const avant = await synthese(session);
    expect(avant).toMatchObject({ reponses: 3, effectif: 3, etat: "apres_fermeture" });
    expect(avant).not.toHaveProperty("questions");
    await fermer(session);
    const apres = await synthese(session);
    expect(apres.etat).toBe("visible");
    expect(apres.questions[0]).toMatchObject({ reponses: 3, options: [{ id: "o1", nombre: 3 }, { id: "o2", nombre: 0 }] });
    // Question facultative laissée vide par tous : aucun chiffre ne désigne quelqu'un
    expect(apres.questions[1]).toMatchObject({ etat: "visible", reponses: 0 });
    for (const corps of [{ statut: "ouverte" }, { close_le: dansJours(20) }, { statut: "ouverte", close_le: dansJours(20) }]) {
        const r = await p.send("put", url, corps);
        expect([r.status, r.body.code]).toEqual([409, "REOUVERTURE_INTERDITE"]);
    }
    expect((await SessionQuiz.findByPk(session.id_session)).statut).toBe("fermee");
});

test("une date de fin dépassée interdit aussi la réouverture", async () => {
    const { session } = await ouvrirAnonyme();
    await SessionQuiz.update({ fermeture: new Date(Date.now() - 1000) }, { where: { id_session: session.id_session } });
    const r = await p.send("put", `/api/studio-quiz/sessions/${session.id_session}`, { close_le: dansJours(20) });
    expect(r.body.code).toBe("REOUVERTURE_INTERDITE");
});

test("sous 3 réponses, seul leur nombre sort ; aucune route de l'auteur ne nomme un répondant", async () => {
    const { q, session } = await ouvrirAnonyme();
    const [e1, e2] = classe.etudiants;
    await envoyer(e1, session, { [q]: "o1" });
    await envoyer(e2, session, { [q]: "o2" });
    await fermer(session);
    const s = await synthese(session);
    expect(s).toMatchObject({ reponses: 2, etat: "pas_assez" });
    expect(s).not.toHaveProperty("questions");
    const base = `/api/studio-quiz/sessions/${session.id_session}`;
    const pages = await Promise.all(["/synthese", "/resultats", "/resultats.csv", "/eleves"].map((suite) => p.get(base + suite)));
    pages.push(await p.get("/api/studio-quiz/sessions"));
    for (const page of pages) for (const { user } of [e1, e2]) {
        expect(page.text).not.toContain(user.email);
        expect(page.text).not.toContain(user.nom);
        expect(page.text).not.toContain(`"id_user":${user.id_user}`);
    }
});

test("l'anonymat d'un questionnaire déjà rempli ne change plus", async () => {
    const { id, q, session } = await ouvrirAnonyme();
    await envoyer(classe.etudiants[0], session, { [q]: "o1" });
    const r = await p.send("put", `/api/studio-quiz/questionnaires/${id}`, { anonyme: false });
    expect(r.status).toBe(409);
});

/** E3. La garde vient de QJE-19, lot 1a (services/studio/participations.js) : elle compte aussi les réponses anonymes. */
test("supprimer une passation ou un questionnaire anonyme déjà rempli est refusé, les réponses restent", async () => {
    const { id, q, session } = await ouvrirAnonyme();
    await envoyer(classe.etudiants[0], session, { [q]: "o1" });
    expect((await p.send("delete", `/api/studio-quiz/sessions/${session.id_session}`)).status).toBe(409);
    expect((await p.send("delete", `/api/studio-quiz/questionnaires/${id}`)).status).toBe(409);
    expect(await ReponseAnonyme.count({ where: { id_session: session.id_session } })).toBe(1);
});

const [m84, m85] = ["0084-questionnaires-nature-sections.js", "0085-reponses-questionnaires.js"];

test("la 0085 refuse de descendre dès qu'une réponse ou une participation existe, et rien ne bouge", async () => {
    const { migrator } = await import("../../migrations/migrator.js");
    const { q, session } = await ouvrirAnonyme();
    expect((await envoyer(classe.etudiants[0], session, { [q]: "o1" })).status).toBe(201);
    const where = { id_session: session.id_session };
    const refuse = async (table) => {
        await expect(migrator.down({ migrations: [m85] })).rejects.toThrow(`retour arrière refusé, ${table}`);
        expect(await colonnes("SessionsQuiz")).toContain("id_cours");
        expect((await migrator.executed()).map(({ name }) => name)).toContain(m85);
    };
    await refuse("ParticipationsAnonymes");
    expect([await ReponseAnonyme.count({ where }), await ParticipationAnonyme.count({ where })]).toEqual([1, 1]);
    // La réponse seule suffit à refuser
    await ParticipationAnonyme.destroy({ where: {} });
    await refuse("ReponsesAnonymes");
    expect(await ReponseAnonyme.count({ where })).toBe(1);
});

test("la 0085, vide, descend puis remonte ; la 0084 aussi", async () => {
    const { migrator } = await import("../../migrations/migrator.js");
    await ReponseAnonyme.destroy({ where: {} });
    await ParticipationAnonyme.destroy({ where: {} });
    const interface_ = sequelize.getQueryInterface();
    await migrator.down({ migrations: [m85] });
    expect(await interface_.tableExists("ReponsesAnonymes")).toBe(false);
    expect(await interface_.tableExists("ParticipationsAnonymes")).toBe(false);
    expect(await colonnes("SessionsQuiz")).not.toContain("id_cours");
    await migrator.down({ migrations: [m84] });
    await migrator.up({ migrations: [m84] });
    await migrator.up({ migrations: [m85] });
    expect(await colonnes("ReponsesAnonymes")).toEqual(["id_reponse", "id_session", "reponses"]);
    expect(await colonnes("SessionsQuiz")).toContain("id_cours");
});

test("une montée de la 0085 arrêtée au milieu se rejoue, à chaque étape", async () => {
    const { up } = await import(`../../migrations/${m85}`);
    const qi = sequelize.getQueryInterface();
    const cle = async () => (await qi.getForeignKeyReferencesForTable("SessionsQuiz")).filter(({ columnName }) => columnName === "id_cours").length;
    const complete = async () => {
        await up({ queryInterface: qi });
        expect(await cle()).toBe(1);
        expect((await qi.showIndex("ReponsesAnonymes")).map(({ name }) => name)).toContain("reponses_anonymes_session");
        expect(await colonnes("ParticipationsAnonymes")).toEqual(["id_session", "id_user"]);
    };
    // Tout est déjà posé, puis il manque la clé, la colonne, une table, et enfin les deux
    await complete();
    await qi.removeConstraint("SessionsQuiz", "sessions_quiz_id_cours_fk");
    await complete();
    for (const tables of [[], ["ParticipationsAnonymes"], ["ParticipationsAnonymes", "ReponsesAnonymes"]]) {
        await qi.removeConstraint("SessionsQuiz", "sessions_quiz_id_cours_fk");
        await qi.removeColumn("SessionsQuiz", "id_cours");
        for (const table of tables) await qi.dropTable(table);
        await complete();
    }
});
