// Rôle : contrôle strict des entrées à l'ouverture d'une passation : `essai` est un booléen, ou absent.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { ouvrirSession } from "../../services/studio/sessions.js";

const modeles = etablissementParDefaut().modeles;
const prof = { id_user: 7, role: "enseignant" };

let creer;

beforeEach(() => {
    jest.spyOn(modeles.Questionnaire, "findOne").mockResolvedValue({ id_questionnaire: 3, id_user: 7, nature: "quiz", titre: "Réseaux", reglages: {} });
    jest.spyOn(modeles.QuestionQuiz, "findAll").mockResolvedValue([{ id_question: 1, type: "vrai_faux", enonce: "Vrai ?", points: 1, donnees: {}, a_relire: false }]);
    jest.spyOn(modeles.SectionQuestionnaire, "findAll").mockResolvedValue([]);
    creer = jest.spyOn(modeles.SessionQuiz, "create").mockImplementation(async (donnees) => ({ ...donnees, id_session: 9 }));
});

afterEach(() => jest.restoreAllMocks());

test.each([["un texte", "oui"], ["« true » en texte", "true"], ["« false » en texte", "false"], ["un texte vide", ""], ["un", 1], ["zéro", 0], ["null", null], ["un objet", {}], ["une liste", [true]]])(
    "essai refusé : %s",
    async (_nom, essai) => {
        await expect(ouvrirSession(prof, 3, { essai })).rejects.toMatchObject({ status: 400, message: "Essai : vrai ou faux" });
        expect(modeles.Questionnaire.findOne).not.toHaveBeenCalled();
        expect(creer).not.toHaveBeenCalled();
    }
);

test.each([[true, true], [false, false], [undefined, false]])("essai accepté : %s, enregistré %s", async (essai, enregistre) => {
    expect((await ouvrirSession(prof, 3, { essai })).essai).toBe(enregistre);
    expect(creer).toHaveBeenCalledTimes(1);
});
