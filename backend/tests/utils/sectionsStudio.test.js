import { calculerChemin, ecarterHorsChemin, obligatoiresManquants, verifierSauts, verifierSuite } from "../../../shared/quiz/studio/sections.js";

/**
 * QJE-14a : sauts, suite et chemin d'un questionnaire. Fonctions pures, sans base.
 */

const sections = [
    { id_section: 1, ordre: 0, suite: "suivante", id_section_suite: null },
    { id_section: 2, ordre: 1, suite: "suivante", id_section_suite: null },
    { id_section: 3, ordre: 2, suite: "envoi", id_section_suite: null },
];

const questions = [
    { id_question: 10, id_section: 1, ordre: 0, type: "choix_unique", obligatoire: false, sauts: { o1: { vers: "section", id_section: 3 } } },
    { id_question: 11, id_section: 1, ordre: 1, type: "numerique", obligatoire: true, sauts: {} },
    { id_question: 12, id_section: 2, ordre: 2, type: "echelle_lineaire", obligatoire: true, sauts: {} },
    { id_question: 13, id_section: 3, ordre: 3, type: "liste_deroulante", obligatoire: true, sauts: {} },
];

const codeDe = (appel) => {
    try {
        appel();
        return null;
    } catch (erreur) {
        return erreur.code;
    }
};

describe("Sauts et suites", () => {
    test("un saut en arrière est refusé, vers l'avant il est gardé", () => {
        expect(codeDe(() => verifierSauts({
            nature: "questionnaire",
            type: "choix_unique",
            sauts: { o1: { vers: "section", id_section: 1 } },
            idSection: 2,
            sections,
            options: ["o1"],
        }))).toBe("SAUT_EN_ARRIERE");
        expect(codeDe(() => verifierSuite({ id_section: 3, ordre: 2, suite: "section", id_section_suite: 1 }, sections))).toBe("SAUT_EN_ARRIERE");
        expect(verifierSauts({
            nature: "questionnaire",
            type: "liste_deroulante",
            sauts: { o1: { vers: "section", id_section: 3 }, o2: null },
            idSection: 1,
            sections,
            options: ["o1", "o2"],
        })).toEqual({ o1: { vers: "section", id_section: 3 } });
    });

    test("un saut sur un quiz noté, ou sur un autre type, est refusé", () => {
        expect(codeDe(() => verifierSauts({ nature: "quiz", type: "choix_unique", sauts: { o1: { vers: "envoi" } }, idSection: 1, sections, options: ["o1"] }))).toBe("SAUT_INTERDIT");
        expect(codeDe(() => verifierSauts({ nature: "questionnaire", type: "echelle_lineaire", sauts: { o1: { vers: "envoi" } }, idSection: 1, sections, options: ["o1"] }))).toBe("SAUT_INTERDIT");
        expect(verifierSauts({ nature: "quiz", type: "choix_unique", sauts: {}, idSection: null, sections: [], options: [] })).toEqual({});
    });
});

describe("Chemin", () => {
    test("le saut emporte le chemin, et les réponses hors chemin sont écartées", () => {
        const saute = calculerChemin({ sections, questions, reponses: { 10: "o1", 11: 4, 12: 2, 13: "o1" } });
        expect(saute.chemin).toEqual([10, 13]);
        expect(saute.dehors).toEqual([11, 12]);
        expect(ecarterHorsChemin({ 10: "o1", 11: 4, 12: 2, 13: "o1" }, saute.dehors)).toEqual({ 10: "o1", 13: "o1" });

        const tout = calculerChemin({ sections, questions, reponses: { 10: "o2" } });
        expect(tout.chemin).toEqual([10, 11, 12, 13]);
        expect(tout.dehors).toEqual([]);
    });

    test("un obligatoire manquant est signalé sur le chemin, et ignoré dehors", () => {
        const saute = calculerChemin({ sections, questions, reponses: { 10: "o1" } });
        expect(obligatoiresManquants({ questions, chemin: saute.chemin, reponses: { 10: "o1" } })).toEqual([13]);
        expect(obligatoiresManquants({ questions, chemin: saute.chemin, reponses: { 10: "o1", 13: "o1", 12: "" } })).toEqual([]);

        const tout = calculerChemin({ sections, questions, reponses: { 10: "o2", 11: 1 } });
        expect(obligatoiresManquants({ questions, chemin: tout.chemin, reponses: { 10: "o2", 11: 1 } })).toEqual([12, 13]);
    });

    test("sans section, toutes les questions sont sur le chemin", () => {
        const chemin = calculerChemin({ sections: [], questions, reponses: {} });
        expect(chemin.chemin).toEqual([10, 11, 12, 13]);
        expect(chemin.dehors).toEqual([]);
    });
});
