/**
 * Plafond des courriels d'annonces (COU-12) : jour civil, horloge, seuil de vingt.
 * Ces cas échouent si le seuil, le fuseau ou l'horloge ne sont plus ceux du plan.
 */
import { bornesJourCivil, fuseauDuJour, jourCivil, maintenant, quotaDepasse, reglerHorloge } from "../../services/annonces/plafondEmail.js";

const utc = (iso) => new Date(iso);

describe("Jour civil du plafond", () => {
    test("UTC : le 1er avril 2099 va de minuit à minuit, le 23:30 reste ce jour-là", () => {
        const instant = utc("2099-04-01T23:30:00.000Z");
        expect(jourCivil(instant, "UTC")).toBe("2099-04-01");
        expect(bornesJourCivil(instant, "UTC")).toEqual({
            debut: utc("2099-04-01T00:00:00.000Z"),
            fin: utc("2099-04-02T00:00:00.000Z"),
        });
    });

    test("Africa/Lagos : 22:30 UTC est encore le 1er avril, 23:00 UTC est le 2 avril", () => {
        expect(jourCivil(utc("2099-04-01T22:30:00.000Z"), "Africa/Lagos")).toBe("2099-04-01");
        expect(bornesJourCivil(utc("2099-04-01T22:30:00.000Z"), "Africa/Lagos")).toEqual({
            debut: utc("2099-03-31T23:00:00.000Z"),
            fin: utc("2099-04-01T23:00:00.000Z"),
        });
        const minuit = utc("2099-04-01T23:00:00.000Z");
        expect(jourCivil(minuit, "Africa/Lagos")).toBe("2099-04-02");
        expect(bornesJourCivil(minuit, "Africa/Lagos").debut).toEqual(minuit);
    });

    test("fuseau vide ou inconnu : le jour est celui d'UTC", () => {
        expect(fuseauDuJour("")).toBe("UTC");
        expect(fuseauDuJour("Pas/Un_Fuseau")).toBe("UTC");
        expect(fuseauDuJour("Africa/Lagos")).toBe("Africa/Lagos");
        const instant = utc("2099-04-01T23:30:00.000Z");
        expect(bornesJourCivil(instant, "")).toEqual(bornesJourCivil(instant, "UTC"));
        expect(bornesJourCivil(instant, "Pas/Un_Fuseau")).toEqual(bornesJourCivil(instant, "UTC"));
    });
});

describe("Décision du plafond", () => {
    const enseignant = { avecEmail: true, horsPlafond: false };

    test("la vingtième annonce avec courriel atteint le plafond, la dix-neuvième non", () => {
        expect(quotaDepasse({ ...enseignant, compte: 19 })).toBe(false);
        expect(quotaDepasse({ ...enseignant, compte: 20 })).toBe(true);
        expect(quotaDepasse({ ...enseignant, compte: 21 })).toBe(true);
    });

    test("une annonce sans courriel passe, et un compte hors plafond aussi", () => {
        expect(quotaDepasse({ compte: 20, avecEmail: false, horsPlafond: false })).toBe(false);
        expect(quotaDepasse({ compte: 20, avecEmail: true, horsPlafond: true })).toBe(false);
    });
});

describe("Horloge simulée", () => {
    afterEach(() => reglerHorloge());

    test("un instant fixé est relu tel quel, puis l'horloge réelle revient", () => {
        const fixe = utc("2099-04-01T12:00:00.000Z");
        reglerHorloge(() => fixe);
        expect(maintenant()).toBe(fixe);
        reglerHorloge();
        expect(Math.abs(maintenant().getTime() - Date.now())).toBeLessThan(2000);
    });
});
