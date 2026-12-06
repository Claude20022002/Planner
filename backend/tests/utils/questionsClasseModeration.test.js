/** Signalements, décisions transactionnelles et bornes de conservation de COU-04. */
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { auteur, bancQuestions, cible, enseignant, instant } from "../helpers/questionsClasse.js";
import { erreurPriveeQuestions } from "../../routes/questionsClasseRoutes.js";
import { urlMasquee } from "../../middleware/loggerMiddleware.js";
import { lireSignalement, listerSignalements, moderer } from "../../services/cours/questions/moderation.js";
import { effacerContributionsQuestions, purgerQuestionsClasse, synchroniserEcheanceQuestions } from "../../services/cours/questions/purge.js";
import { delaiSignalements } from "../../services/cours/questions/regles.js";
import { QuestionClasse, ReponseQuestionClasse, SignalementQuestionClasse } from "../../models/index.js";
import { up, down } from "../../migrations/0104-questions-classe.js";

let banc;
const agir = (action, version = banc.fil.version_moderation) =>
    banc.executer(() => moderer(enseignant, cible, { action, version }, instant));

beforeEach(() => { banc = bancQuestions(); });

test("le responsable ne voit que l'identité de l'auteur du contenu signalé", async () => {
    const detail = await banc.executer(() => lireSignalement(enseignant, cible, instant));
    expect(detail).toMatchObject({ auteur: { id_user: enseignant.id_user }, cible: "reponse", texte: "Oui.", peut_annuler: false });
    expect(detail).not.toHaveProperty("id_user_signalant");
    expect(detail).not.toHaveProperty("signalant");
    expect(JSON.stringify(detail)).not.toContain(banc.signalement.id_user_signalant.toString());
    await expect(banc.executer(() => lireSignalement(auteur, cible, instant))).rejects.toMatchObject({ status: 404 });
});

test("la file n'expose aucune identité et compte les ouverts de la seule filière", async () => {
    const page = await banc.executer(() => listerSignalements(enseignant, { etat: "traites" }, instant));
    expect(page.ouverts).toBe(1);
    expect(page.signalements[0]).toEqual({
        id_signalement: 60, id_question: 40, id_cours: 10, id_groupe: 2, cible: "reponse", motif: "autre",
        cree_le: instant, resolu_le: null, decision: null,
    });
    expect(banc.modeles.SignalementQuestionClasse.count).toHaveBeenCalledWith(expect.objectContaining({
        where: { resolu_le: null }, include: [expect.objectContaining({ where: { [Op.or]: [1, 2, 3, 4].map((id_groupe) => ({ id_groupe, id_filiere: 4 })), expire_le: { [Op.gt]: "2026-12-06" } } })],
    }));
    await expect(banc.executer(() => listerSignalements(auteur, {}, instant))).rejects.toMatchObject({ status: 404 });
});

test("masquer et rétablir une réponse ne modifie pas la visibilité du fil", async () => {
    await expect(agir("masquer")).resolves.toMatchObject({ visible: false, decision: "masque" });
    expect(banc.fil.visible).toBe(true);
    expect(banc.reponse.visible).toBe(false);
    await expect(agir("retablir")).resolves.toMatchObject({ visible: true, decision: "retabli" });
    expect(banc.reponse.visible).toBe(true);
});

test("masquer un fil change la question sans exposer sa réponse dans la vue ordinaire", async () => {
    banc.signalement.cible = "question";
    await agir("masquer");
    expect(banc.fil.visible).toBe(false);
    expect(banc.reponse.visible).toBe(true);
});

test("écarter puis annuler rend le signalement ouvert sans masquer le contenu", async () => {
    await expect(agir("ecarter")).resolves.toMatchObject({ decision: "ecarte", visible: true, resolu_le: instant });
    await expect(agir("annuler")).resolves.toMatchObject({ decision: null, visible: true, resolu_le: null });
    expect(banc.signalement.id_user_responsable).toBeNull();
});

test("une annulation périmée ou qui cible un autre changement est refusée", async () => {
    await agir("masquer");
    const ancienneVersion = banc.fil.version_moderation;
    await agir("retablir");
    await expect(agir("annuler", ancienneVersion)).rejects.toMatchObject({ status: 409, code: "MODERATION_ETAT_CHANGE" });
    banc.signalement.annulation.version = ancienneVersion;
    await expect(agir("annuler")).rejects.toMatchObject({ status: 409 });
});

test("un id de réponse différent du contenu signalé devient introuvable", async () => {
    banc.signalement.id_reponse = 999;
    await expect(agir("masquer")).rejects.toMatchObject({ status: 404 });
    expect(banc.reponse.visible).toBe(true);
});

test("purge du fil et du signalement aux bornes, dans la même transaction d'école", async () => {
    await expect(banc.executer(() => purgerQuestionsClasse(instant))).resolves.toEqual({ fils: 1, signalements: 2 });
    expect(banc.modeles.QuestionClasse.destroy).toHaveBeenCalledWith({ where: { expire_le: { [Op.lte]: "2026-12-06" } }, transaction: banc.tx });
    expect(banc.modeles.SignalementQuestionClasse.destroy).toHaveBeenCalledWith({
        where: { resolu_le: { [Op.lte]: new Date(instant.getTime() - delaiSignalements) } }, transaction: banc.tx,
    });
});

test("effacement recevable : seules les contributions et la trace de décision du compte sont visées", async () => {
    await banc.executer(() => effacerContributionsQuestions(7, { transaction: banc.tx }));
    expect(banc.sequelize.transaction).not.toHaveBeenCalled();
    expect(banc.modeles.QuestionClasse.destroy).toHaveBeenCalledWith({ where: { id_user_auteur: 7 }, transaction: banc.tx });
    expect(banc.modeles.ReponseQuestionClasse.destroy).toHaveBeenCalledWith({ where: { id_user_auteur: 7 }, transaction: banc.tx });
    expect(banc.modeles.SignalementQuestionClasse.destroy).toHaveBeenCalledWith({ where: { id_user_signalant: 7 }, transaction: banc.tx });
    expect(banc.modeles.SignalementQuestionClasse.update).toHaveBeenCalledWith(
        { id_user_responsable: null, annulation: null }, { where: { id_user_responsable: 7 }, transaction: banc.tx },
    );
});

const migration = (visibles, donnees) => ({
    queryInterface: {
        describeTable: jest.fn().mockResolvedValue({ questions_classe_actives: {}, questions_classe_eligibles: {} }),
        tableExists: jest.fn().mockResolvedValue(true), dropTable: jest.fn(), removeColumn: jest.fn(),
        createTable: jest.fn(), addColumn: jest.fn(), showIndex: jest.fn().mockResolvedValue([]), addIndex: jest.fn(),
    },
    sequelize: { query: jest.fn((sql) => [sql.includes("TRUE") ? visibles : donnees]) },
});

test.each([[[1], []], [[], [1]]])("la descente entière est protégée (réglage %j, données %j)", async (visibles, donnees) => {
    const contexte = migration(visibles, donnees);
    await expect(down(contexte)).rejects.toThrow("0104");
    expect(contexte.queryInterface.dropTable).not.toHaveBeenCalled();
    expect(contexte.queryInterface.removeColumn).not.toHaveBeenCalled();
});

test("la migration éteint les réglages, impose les unicités et pose les deux cascades de signalements", async () => {
    const contexte = migration([], []);
    const qi = contexte.queryInterface;
    qi.tableExists.mockResolvedValue(false);
    qi.describeTable.mockResolvedValue({});
    await up(contexte);
    for (const [table, champ] of [["ConfigurationEtablissement", "questions_classe_actives"], ["Groupes", "questions_classe_eligibles"]]) {
        expect(qi.addColumn).toHaveBeenCalledWith(table, champ, expect.objectContaining({ defaultValue: false, allowNull: false }));
    }
    expect(qi.addIndex).toHaveBeenCalledWith("ReponsesQuestionClasse", ["id_question"], { name: "reponses_question_unique", unique: true });
    expect(qi.addIndex).toHaveBeenCalledWith("SignalementsQuestionClasse", ["id_question", "id_user_signalant", "cible"],
        { name: "signalements_cible_unique", unique: true });
    expect(qi.createTable).toHaveBeenCalledWith("SignalementsQuestionClasse", expect.objectContaining({
        id_question: expect.objectContaining({ onDelete: "CASCADE" }), id_reponse: expect.objectContaining({ onDelete: "CASCADE" }),
    }));
});

test("la descente vide retire les dépendances avant leur fil", async () => {
    const contexte = migration([], []);
    await down(contexte);
    expect(contexte.queryInterface.dropTable.mock.calls.flat()).toEqual(["SignalementsQuestionClasse", "ReponsesQuestionClasse", "QuestionsClasse"]);
});

test("Sequelize conserve une colonne distincte pour chaque attribut des trois modèles", () => {
    for (const modele of [QuestionClasse, ReponseQuestionClasse, SignalementQuestionClasse]) {
        for (const [nom, attribut] of Object.entries(modele.rawAttributes)) expect(attribut.field).toBe(nom);
    }
});

test("une erreur privée de stockage ne journalise ni ne renvoie le texte de la question", () => {
    const message = "SQL INSERT INTO QuestionsClasse ... saisie privée";
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = { headersSent: false, status: jest.fn(), json: jest.fn() };
    res.status.mockReturnValue(res);
    try {
        erreurPriveeQuestions(new Error(message), {}, res, jest.fn());
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: "Erreur serveur" });
        expect(journal).toHaveBeenCalledWith("COU-04 : échec d'une requête");
        expect(urlMasquee("/api/questions-classe/fils?texte=saisie")).toBe("/api/questions-classe");
    } finally {
        journal.mockRestore();
    }
});

test("une date de clôture corrigée recalcule la seule échéance de l'année concernée", async () => {
    await banc.executer(() => synchroniserEcheanceQuestions(9, "2027-06-30", banc.tx));
    expect(banc.modeles.QuestionClasse.update).toHaveBeenCalledWith(
        { expire_le: "2027-09-29" }, { where: { id_annee: 9 }, transaction: banc.tx },
    );
});
