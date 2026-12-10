/** Régressions des dates du jeu d’essai, indépendantes de MySQL. */
import { anneeScolaire, DATE_SEANCE_ESSAI, jourDeLEcole, prochainLundi } from "./helpers/calendrierEssai.js";

test("un mardi 5 janvier donne le lundi 11 janvier", () => {
    expect(prochainLundi("2027-01-05")).toBe("2027-01-11");
    if (process.env.JOUR_TEST_INTEGRATION === "2027-01-05") {
        expect(jourDeLEcole()).toBe("2027-01-05");
        expect(DATE_SEANCE_ESSAI).toBe("2027-01-11");
    }
});

test("un lundi donne le lundi suivant", () => {
    expect(prochainLundi("2027-01-04")).toBe("2027-01-11");
});

test("le jour de l’école peut déjà être celui du lendemain en UTC", () => {
    const instant = new Date("2027-01-03T23:30:00Z");
    expect(prochainLundi(jourDeLEcole(instant, "UTC"))).toBe("2027-01-04");
    expect(prochainLundi(jourDeLEcole(instant, "Asia/Tokyo"))).toBe("2027-01-11");
});

test("l’année scolaire bascule en septembre", () => {
    expect(anneeScolaire("2027-08-30")).toBe("2026-2027");
    expect(anneeScolaire("2027-09-06")).toBe("2027-2028");
});
