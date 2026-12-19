// Règles civiles de Mon stage : échéance, retard, clôture et purge, sans base.
import {
    contenusConserves, dateClotureRemises, datePurgeRemises, dateValide, depotsOuverts,
    echeanceEffective, etatRemise, jourEcole,
} from "../../services/stages/conservation.js";

test("l’échéance par défaut est la fin du stage", () => {
    expect(echeanceEffective(null, "2026-08-31")).toBe("2026-08-31");
    expect(echeanceEffective({ echeance_le: "2026-09-10" }, "2026-08-31")).toBe("2026-09-10");
});

test("la clôture tombe à la fin du 30e jour après la plus tardive des deux échéances", () => {
    expect(dateClotureRemises(["2026-08-31", "2026-09-10"])).toBe("2026-10-10");
    expect(datePurgeRemises("2026-10-10")).toBe("2027-01-08");
    expect(depotsOuverts("2026-10-10", "2026-10-10")).toBe(true);
    expect(depotsOuverts("2026-10-10", "2026-10-11")).toBe(false);
    expect(contenusConserves("2027-01-08", "2027-01-08")).toBe(true);
    expect(contenusConserves("2027-01-08", "2027-01-09")).toBe(false);
});

test("le retard commence le lendemain, pour un fichier comme pour le papier", () => {
    expect(etatRemise({ echeance: "2026-08-31", jour: "2026-08-31" })).toBe("a_rendre");
    expect(etatRemise({ echeance: "2026-08-31", jour: "2026-09-01" })).toBe("en_retard");
    expect(etatRemise({
        confirme_le: "2026-08-31T22:00:00.000Z", canal: "numerique", echeance: "2026-08-31", jour: "2026-09-02",
    })).toBe(jourEcole(new Date("2026-08-31T22:00:00.000Z")) > "2026-08-31" ? "en_retard" : "rendu");
    expect(etatRemise({
        confirme_le: "2026-09-02T10:00:00.000Z", remis_le: "2026-08-31", canal: "papier", echeance: "2026-08-31",
    })).toBe("rendu");
    expect(etatRemise({
        confirme_le: "2026-09-02T10:00:00.000Z", remis_le: "2026-09-01", canal: "papier", echeance: "2026-08-31",
    })).toBe("en_retard");
});

test("une date civile refuse un jour impossible", () => {
    expect(dateValide("2026-08-31")).toBe(true);
    expect(dateValide("2026-02-31")).toBe(false);
    expect(dateValide("31-08-2026")).toBe(false);
});
