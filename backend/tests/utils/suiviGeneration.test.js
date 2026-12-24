import { solutionEnCours } from "../../services/generation/timefold/suivi.js";

// Suivi du calcul (EDT-11) : la meilleure solution courante, telle que l'écran d'attente l'affiche
const lecons = (placees, nonPlacees) => [
    ...Array.from({ length: placees }, (_, i) => ({ id: `p${i}`, creneauId: 1 + (i % 5), salleId: 2 })),
    ...Array.from({ length: nonPlacees }, (_, i) => ({ id: `n${i}`, creneauId: null, salleId: null })),
];

describe("solutionEnCours", () => {
    it("noyau : compte les séances placées à partir des non placées", () => {
        expect(solutionEnCours({ statut: "SOLVING_ACTIVE", nombreNonPlacees: 30 }, { aPlacer: 412 })).toEqual({ placees: 382, a_placer: 412 });
    });

    it("Timefold : compte les leçons qui ont un créneau, sans les leçons déjà fixées", () => {
        const etat = { statut: "SOLVING_ACTIVE", dur: 0, lecons: lecons(12, 3) };
        expect(solutionEnCours(etat, { aPlacer: 13, epinglees: 2 })).toEqual({ placees: 10, a_placer: 13 });
    });

    it("Timefold : rien tant que la solution courante a des conflits", () => {
        expect(solutionEnCours({ statut: "SOLVING_ACTIVE", dur: -4, lecons: lecons(15, 0) }, { aPlacer: 15 })).toBeNull();
    });

    it("rend null tant que le moteur n'a pas de solution", () => {
        expect(solutionEnCours({ statut: "SOLVING_ACTIVE", lecons: [], depassements: [] }, { aPlacer: 412 })).toBeNull();
        expect(solutionEnCours(undefined, { aPlacer: 412 })).toBeNull();
    });

    it("rend null sans séance à placer", () => {
        expect(solutionEnCours({ nombreNonPlacees: 0 }, { aPlacer: 0 })).toBeNull();
    });

    it("ramène une valeur hors bornes entre 0 et le total", () => {
        expect(solutionEnCours({ nombreNonPlacees: 500 }, { aPlacer: 412 })).toEqual({ placees: 0, a_placer: 412 });
        expect(solutionEnCours({ nombreNonPlacees: -3 }, { aPlacer: 412 })).toEqual({ placees: 412, a_placer: 412 });
    });
});
