// Vérifie les jours nationaux français et les bornes du calendrier.
import { evenementsCalendrierFrance } from "../../utils/feriesFrance.js";

describe("evenementsCalendrierFrance", () => {
    test.each([
        [2026, ["01-01", "04-06", "05-01", "05-08", "05-14", "05-25", "07-14", "08-15", "11-01", "11-11", "12-25"]],
        [2027, ["01-01", "03-29", "05-01", "05-06", "05-08", "05-17", "07-14", "08-15", "11-01", "11-11", "12-25"]],
        [2028, ["01-01", "04-17", "05-01", "05-08", "05-25", "06-05", "07-14", "08-15", "11-01", "11-11", "12-25"]],
    ])("génère les onze jours fériés nationaux de %i", (annee, dates) => {
        const evenements = evenementsCalendrierFrance(`${annee}-01-01`, `${annee}-12-31`);
        expect(evenements.map((evenement) => evenement.date_debut))
            .toEqual(dates.map((date) => `${annee}-${date}`));
    });

    test("inclut les deux bornes et crée des événements confirmés", () => {
        const evenements = evenementsCalendrierFrance("2026-12-25", "2027-01-01");

        expect(evenements).toEqual([
            {
                titre: "Noël",
                date_debut: "2026-12-25",
                date_fin: "2026-12-25",
                type_evenement: "ferie",
                bloque_affectations: true,
                date_confirmee: true,
                portee: "etablissement",
            },
            {
                titre: "Jour de l'An",
                date_debut: "2027-01-01",
                date_fin: "2027-01-01",
                type_evenement: "ferie",
                bloque_affectations: true,
                date_confirmee: true,
                portee: "etablissement",
            },
        ]);
    });

    test("renvoie une liste vide pour un jour ordinaire couvert", () => {
        expect(evenementsCalendrierFrance("2027-01-02", "2027-01-02")).toEqual([]);
    });

    test.each([
        ["2025-12-25", "2026-01-01", 2025],
        ["2028-12-25", "2029-01-01", 2029],
    ])("refuse une plage partiellement couverte de %s à %s", (debut, fin, annee) => {
        expect(() => evenementsCalendrierFrance(debut, fin))
            .toThrow(`Jours fériés de France indisponibles pour ${annee}.`);
    });
});
