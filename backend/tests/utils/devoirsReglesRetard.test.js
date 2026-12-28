// Rôle : règle de retard d'un devoir fichier (COU-02, lot 2) : les trois règles avant, pendant et après, la tolérance de cinq minutes, un délai accordé, et l'interdiction de retirer du temps.
import { depotRefuse, echeancesDe, enTeteDevoir, estEnRetard, lireRegle, retireDuTemps, TOLERANCE_MS } from "../../services/devoirs/reglesRetard.js";

const LIMITE = new Date("2099-01-10T22:59:00Z");
const FERMETURE = new Date("2099-01-14T22:59:00Z");
const a = (iso) => new Date(iso);
const devoir = (plus = {}) => ({ id_devoir: 1, titre: "Dossier", date_limite: LIMITE, regle_retard: "accepter", date_fermeture: null, ...plus });
const maintenant = a("2099-01-01T08:00:00Z");

describe("dates qui valent", () => {
    test("accepter : jamais fermé ; un devoir d'avant la migration se lit pareil", () => {
        for (const d of [devoir(), devoir({ regle_retard: undefined })]) {
            const dates = echeancesDe(d);
            expect(dates).toEqual({ limite: LIMITE, fermeture: null });
            expect(depotRefuse(dates, a("2099-06-01T00:00:00Z"))).toBe(false);
            expect(estEnRetard(dates, a("2099-01-11T00:00:00Z"))).toBe(true);
            expect(estEnRetard(dates, a("2099-01-10T20:00:00Z"))).toBe(false);
        }
    });

    test("délai : pris et marqué jusqu'à la seconde date, puis refusé", () => {
        const dates = echeancesDe(devoir({ regle_retard: "delai", date_fermeture: FERMETURE }));
        expect(depotRefuse(dates, a("2099-01-12T00:00:00Z"))).toBe(false);
        expect(estEnRetard(dates, a("2099-01-12T00:00:00Z"))).toBe(true);
        expect(depotRefuse(dates, a("2099-01-15T00:00:00Z"))).toBe(true);
    });

    test("fermer : cinq minutes de tolérance, marquées en retard, puis refusé", () => {
        const dates = echeancesDe(devoir({ regle_retard: "fermer" }));
        const juste = new Date(LIMITE.getTime() + TOLERANCE_MS - 1);
        expect(depotRefuse(dates, juste)).toBe(false);
        expect(estEnRetard(dates, juste)).toBe(true);
        expect(depotRefuse(dates, new Date(LIMITE.getTime() + TOLERANCE_MS))).toBe(true);
    });

    test("un délai accordé devient la date limite ; la fermeture n'arrive jamais avant", () => {
        const accorde = a("2099-01-20T10:00:00Z");
        expect(echeancesDe(devoir({ regle_retard: "fermer" }), accorde)).toEqual({ limite: accorde, fermeture: accorde });
        expect(echeancesDe(devoir({ regle_retard: "delai", date_fermeture: FERMETURE }), accorde)).toEqual({ limite: accorde, fermeture: accorde });
        expect(echeancesDe(devoir(), accorde)).toEqual({ limite: accorde, fermeture: null });
        // La classe a reçu plus de temps depuis : le délai plus court ne compte plus
        expect(echeancesDe(devoir(), a("2099-01-05T10:00:00Z")).limite).toEqual(LIMITE);
    });

    test("l'en-tête dit si le dépôt est ouvert, sans promettre la tolérance", () => {
        const ferme = devoir({ regle_retard: "fermer" });
        expect(enTeteDevoir(ferme, null, maintenant)).toMatchObject({ ouvert: true, depot_ouvert: true, delai_accorde: false, date_fermeture: LIMITE });
        expect(enTeteDevoir(ferme, null, new Date(LIMITE.getTime() + 1000))).toMatchObject({ ouvert: false, depot_ouvert: false });
        expect(enTeteDevoir(devoir(), null, FERMETURE)).toMatchObject({ ouvert: false, depot_ouvert: true, date_fermeture: null });
    });
});

describe("règle reçue", () => {
    const lire = (donnees) => lireRegle(donnees, LIMITE, maintenant);
    test("sans règle : accepter ; la seconde date n'est gardée que pour « délai »", () => {
        expect(lire({})).toEqual({ regle_retard: "accepter", date_fermeture: null });
        expect(lire({ regle_retard: "fermer", date_fermeture: FERMETURE })).toEqual({ regle_retard: "fermer", date_fermeture: null });
        expect(lire({ regle_retard: "delai", date_fermeture: FERMETURE.toISOString() })).toEqual({ regle_retard: "delai", date_fermeture: FERMETURE });
    });

    test.each([
        ["règle inconnue", { regle_retard: "penalite" }],
        ["seconde date absente", { regle_retard: "delai" }],
        ["seconde date illisible", { regle_retard: "delai", date_fermeture: "demain" }],
        ["seconde date avant la date limite", { regle_retard: "delai", date_fermeture: "2099-01-09T00:00:00Z" }],
        ["seconde date à plus d'un an", { regle_retard: "delai", date_fermeture: "2100-06-01T00:00:00Z" }],
    ])("refus : %s", (_, donnees) => {
        expect(() => lire(donnees)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

test("donner plus de temps seulement", () => {
    const dates = (plus) => echeancesDe(devoir(plus));
    const plusTard = new Date(LIMITE.getTime() + 1000);
    expect(retireDuTemps(dates(), dates({ date_limite: plusTard }))).toBe(false);
    expect(retireDuTemps(dates({ date_limite: plusTard }), dates())).toBe(true);
    expect(retireDuTemps(dates(), dates({ regle_retard: "fermer" }))).toBe(true);
    expect(retireDuTemps(dates({ regle_retard: "fermer" }), dates({ regle_retard: "delai", date_fermeture: FERMETURE }))).toBe(false);
    expect(retireDuTemps(dates({ regle_retard: "delai", date_fermeture: FERMETURE }), dates({ regle_retard: "fermer", date_limite: plusTard }))).toBe(true);
    expect(retireDuTemps(dates({ regle_retard: "delai", date_fermeture: FERMETURE }), dates())).toBe(false);
});
