import { solutionEnCours } from "../../services/generation/timefold/suivi.js";

// Suivi du calcul (EDT-11) : la meilleure solution courante, telle que l'écran d'attente l'affiche
describe("solutionEnCours", () => {
    it("compte les séances placées à partir des non placées", () => {
        expect(solutionEnCours({ statut: "SOLVING_ACTIVE", nombreNonPlacees: 30 }, 412)).toEqual({ placees: 382, a_placer: 412 });
    });

    it("rend null tant que le moteur n'a pas de solution", () => {
        expect(solutionEnCours({ statut: "SOLVING_ACTIVE", lecons: [] }, 412)).toBeNull();
        expect(solutionEnCours(undefined, 412)).toBeNull();
    });

    it("rend null sans séance à placer", () => {
        expect(solutionEnCours({ nombreNonPlacees: 0 }, 0)).toBeNull();
    });

    it("ramène une valeur hors bornes entre 0 et le total", () => {
        expect(solutionEnCours({ nombreNonPlacees: 500 }, 412)).toEqual({ placees: 0, a_placer: 412 });
        expect(solutionEnCours({ nombreNonPlacees: -3 }, 412)).toEqual({ placees: 412, a_placer: 412 });
    });
});
