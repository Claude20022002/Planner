import { origineValide } from "../../services/studio/copieSaisie.js";

/** Unité : valeurs d'origine acceptées pour TentativeQuiz (migration 0090). */
describe("EP-18 origine de tentative", () => {
    test("eleve et enseignant sont valides ; le reste non", () => {
        expect(origineValide("eleve")).toBe(true);
        expect(origineValide("enseignant")).toBe(true);
        expect(origineValide("ia")).toBe(false);
        expect(origineValide("")).toBe(false);
    });
});
