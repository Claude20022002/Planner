// Rôle : un quiz joué en direct ou un questionnaire anonyme rempli ne se supprime plus, comme un quiz
// fait seul (QJE-19, lot 1a ; QJE-14c).
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { compterParticipations } from "../../services/studio/participations.js";
import { supprimerQuestionnaire } from "../../services/studio/questionnaires.js";
import { supprimerSession } from "../../services/studio/sessions.js";

const modeles = etablissementParDefaut().modeles;
const prof = { id_user: 7, role: "enseignant" };

let quiz;
let session;
let copies;
let reponses;
let anonymes;

beforeEach(() => {
    quiz = { id_questionnaire: 3, id_user: 7, nature: "quiz", destroy: jest.fn() };
    session = { id_session: 5, id_questionnaire: 3, id_user: 7, essai: false, destroy: jest.fn() };
    jest.spyOn(modeles.Questionnaire, "findOne").mockResolvedValue(quiz);
    jest.spyOn(modeles.SessionQuiz, "findOne").mockImplementation(async () => session);
    // La base écarte les essais : la doublure applique le même filtre
    jest.spyOn(modeles.SessionQuiz, "findAll").mockImplementation(async ({ where }) => (session.essai === where.essai ? [{ id_session: session.id_session }] : []));
    copies = jest.spyOn(modeles.TentativeQuiz, "count").mockResolvedValue(0);
    reponses = jest.spyOn(modeles.ReponseDirect, "count").mockResolvedValue(0);
    anonymes = jest.spyOn(modeles.ReponseAnonyme, "count").mockResolvedValue(0);
});

afterEach(() => jest.restoreAllMocks());

test("quiz joué seulement en direct : refusé, rien n'est effacé", async () => {
    reponses.mockResolvedValue(12);
    await expect(supprimerQuestionnaire(prof, 3)).rejects.toMatchObject({ status: 409, code: "QUIZ_DEJA_PASSE" });
    expect(quiz.destroy).not.toHaveBeenCalled();
});

test("diffusion en direct qui a des réponses : refusée, rien n'est effacé", async () => {
    reponses.mockResolvedValue(12);
    await expect(supprimerSession(prof, 5)).rejects.toMatchObject({ status: 409, message: "Des étudiants ont passé ce quiz : fermez la passation plutôt" });
    expect(session.destroy).not.toHaveBeenCalled();
});

test("quiz fait seul : toujours refusé, avec le même code", async () => {
    copies.mockResolvedValue(1);
    await expect(supprimerQuestionnaire(prof, 3)).rejects.toMatchObject({ status: 409, code: "QUIZ_DEJA_PASSE" });
    await expect(supprimerSession(prof, 5)).rejects.toMatchObject({ status: 409 });
});

test("questionnaire anonyme déjà rempli : refusé, rien n'est effacé", async () => {
    anonymes.mockResolvedValue(1);
    await expect(supprimerQuestionnaire(prof, 3)).rejects.toMatchObject({ status: 409, code: "QUIZ_DEJA_PASSE" });
    await expect(supprimerSession(prof, 5)).rejects.toMatchObject({ status: 409 });
    expect(quiz.destroy).not.toHaveBeenCalled();
    expect(session.destroy).not.toHaveBeenCalled();
});

test("sans réponse, le quiz et la diffusion se suppriment", async () => {
    await supprimerSession(prof, 5);
    await supprimerQuestionnaire(prof, 3);
    expect(session.destroy).toHaveBeenCalledTimes(1);
    expect(quiz.destroy).toHaveBeenCalledTimes(1);
});

test("un essai de l'enseignant ne bloque pas, même avec une copie", async () => {
    session.essai = true;
    copies.mockResolvedValue(1);
    await supprimerSession(prof, 5);
    await supprimerQuestionnaire(prof, 3);
    expect(session.destroy).toHaveBeenCalledTimes(1);
    expect(quiz.destroy).toHaveBeenCalledTimes(1);
});

test("le compte additionne les tables, sur les seules diffusions visées", async () => {
    copies.mockResolvedValue(2);
    reponses.mockResolvedValue(3);
    anonymes.mockResolvedValue(4);
    expect(await compterParticipations({ id_questionnaire: 3 })).toBe(9);
    expect(reponses).toHaveBeenCalledWith({ where: { id_session: [5] } });
    expect(anonymes).toHaveBeenCalledWith({ where: { id_session: [5] } });
});
