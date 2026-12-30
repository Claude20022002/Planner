// Lecture d'une note, commune aux devoirs et aux quiz : un vrai nombre dans les bornes, rien d'autre. Sans base.
import { describe, expect, test } from "@jest/globals";
import { lireNotation, lireNote } from "../../utils/lectureNote.js";
import { noterQuestionAMain } from "../../services/studio/copies.js";

const REFUSEES = [undefined, null, "", " ", "12", "12abc", [], [12], {}, true, false, NaN, Infinity, -0.01, 20.01];
const options = { champ: "note", max: 20, message: "La note est un nombre entre 0 et 20" };

describe("lireNote", () => {
    test.each(REFUSEES)("refuse %p", (valeur) => expect(lireNote(valeur, 20)).toBeNull());
    test.each([[0, 0], [20, 20], [12.5, 12.5], [12.346, 12.35]])("%p donne %p", (valeur, attendu) => expect(lireNote(valeur, 20)).toBe(attendu));
});

describe("lireNotation", () => {
    test("rend la note et le commentaire ; un commentaire absent ou nul est vide", () => {
        expect(lireNotation({ note: 0, commentaire: "Bien" }, options)).toEqual({ note: 0, commentaire: "Bien" });
        for (const corps of [{ note: 3 }, { note: 3, commentaire: null }]) expect(lireNotation(corps, options)).toEqual({ note: 3, commentaire: "" });
    });

    test.each([
        ["corps absent", undefined],
        ["corps liste", [12]],
        ["note absente", { commentaire: "Bien" }],
        ["champ en trop", { note: 12, id_user: 4 }],
        ["autre nom de champ", { points: 12 }],
        ["commentaire objet", { note: 12, commentaire: {} }],
        ["commentaire liste", { note: 12, commentaire: ["Bien"] }],
        ["commentaire nombre", { note: 12, commentaire: 5 }],
    ])("refuse en 400 : %s", (_, corps) => {
        expect(() => lireNotation(corps, options)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

describe("lireNotation avec sansNote (COU-18)", () => {
    const facultative = { ...options, sansNote: true };

    test("une note nulle passe, avec ou sans commentaire ; un nombre passe comme avant", () => {
        expect(lireNotation({ note: null }, facultative)).toEqual({ note: null, commentaire: "" });
        expect(lireNotation({ note: null, commentaire: "Bon plan" }, facultative)).toEqual({ note: null, commentaire: "Bon plan" });
        expect(lireNotation({ note: 0 }, facultative)).toEqual({ note: 0, commentaire: "" });
    });

    test.each([...REFUSEES.filter((v) => v !== null).map((note) => [{ note }]), [{}], [{ commentaire: "Bien" }], [{ note: null, id_user: 4 }], [{ note: null, commentaire: 5 }]])("refuse en 400 : %p", (corps) => {
        expect(() => lireNotation(corps, facultative)).toThrow(expect.objectContaining({ status: 400 }));
    });

    test("sans l'option, une note nulle reste refusée", () => {
        expect(() => lireNotation({ note: null }, options)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

describe("note posée sur une question de quiz", () => {
    const session = { questions: [{ id_question: 1, points: 2 }, { id_question: 2, points: 1 }] };
    const deja = { 1: { points: 1.5, max: 2, statut: "partiel", main: true, commentaire: null }, 2: { points: 1, max: 1, statut: "juste" } };
    const copie = () => {
        const ecrits = [];
        return { ecrits, statut: "rendue", ordre: { questions: [1, 2] }, corrections: deja, update: async (champs) => ecrits.push(champs) };
    };

    test.each([null, "", [], true, "2", undefined, 2.01, -1])("points %p : refus, la note d'avant reste", async (points) => {
        const c = copie();
        await expect(noterQuestionAMain(session, c, 1, { points })).rejects.toMatchObject({ status: 400 });
        expect(c.ecrits).toEqual([]);
        expect(c.corrections).toBe(deja);
    });

    test("un vrai 0 est accepté et compte dans le total", async () => {
        const c = copie();
        await noterQuestionAMain(session, c, 1, { points: 0 });
        expect(c.ecrits).toEqual([expect.objectContaining({ points: 1, max: 3, corrections: expect.objectContaining({ 1: { points: 0, max: 2, statut: "faux", main: true, commentaire: null } }) })]);
    });
});
