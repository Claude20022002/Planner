// Vérifie la sélection des pays et le refus des plages incomplètes.
import { codePaysFeries, evenementsCalendrierPays, paysFeriesPrisEnCharge } from "../../utils/feriesCalendrier.js";

describe("sélection du calendrier des jours fériés", () => {
    test.each(["DE", "fr", "", null])("refuse le pays non pris en charge %s", (pays) => {
        expect(paysFeriesPrisEnCharge(pays)).toBe(false);
        expect(() => evenementsCalendrierPays(pays, "2026-01-01", "2026-12-31"))
            .toThrow("Pays des jours fériés non pris en charge.");
    });

    test("choisit le générateur qui correspond au pays", () => {
        expect(paysFeriesPrisEnCharge("FR")).toBe(true);
        expect(paysFeriesPrisEnCharge("MA")).toBe(true);

        const france = evenementsCalendrierPays("FR", "2026-01-01", "2026-12-31");
        const maroc = evenementsCalendrierPays("MA", "2026-01-01", "2026-12-31");

        expect(france).toContainEqual(expect.objectContaining({ titre: "Noël", date_debut: "2026-12-25" }));
        expect(france.some((evenement) => evenement.type_evenement === "ramadan")).toBe(false);
        expect(maroc).toContainEqual(expect.objectContaining({
            type_evenement: "ramadan",
            date_confirmee: false,
            bloque_affectations: false,
        }));
        expect(maroc.some((evenement) => evenement.titre === "Noël")).toBe(false);
    });

    test.each(["FR", "MA"])("refuse une plage incomplète pour %s", (pays) => {
        expect(() => evenementsCalendrierPays(pays, "2028-09-01", "2029-07-01")).toThrow(RangeError);
    });

    test.each([null, undefined, ""])("accepte l'absence de pays (%s)", (valeur) => {
        expect(codePaysFeries(valeur)).toBeNull();
    });

    test.each(["FR", "MA"])("accepte le code %s", (pays) => {
        expect(codePaysFeries(pays)).toBe(pays);
    });

    test.each(["fr", "DE", "MAR", " "])("refuse le code %s", (pays) => {
        expect(() => codePaysFeries(pays)).toThrow("Pays des jours fériés non pris en charge.");
    });

    test("inclut les bornes de la couverture marocaine", () => {
        expect(evenementsCalendrierPays("MA", "2026-01-01", "2028-12-31")).toContainEqual(
            expect.objectContaining({ titre: "Nouvel An", date_debut: "2026-01-01" }),
        );
    });
});
