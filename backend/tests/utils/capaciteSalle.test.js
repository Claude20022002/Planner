/** Concordance avec le banc Python et décisions propres à la saisie Planner. */
import { readFileSync } from "node:fs";
import { evaluerCapaciteSalle, lireMargeSalle } from "../../services/planning/capaciteSalle.js";

const { cas } = JSON.parse(readFileSync(new URL("./donnees/capaciteSalle.json", import.meta.url), "utf8"));
const type_salle = "Salle de cours";

test("les 200 cas distincts du banc donnent la même limite et le même excès", () => {
    expect(cas).toHaveLength(200);
    expect(new Set(cas.map(({ salle, effectif }) => JSON.stringify([salle, effectif]))).size).toBe(200);
    for (const { salle, effectif, attendu } of cas) {
        const { capacite, tolerance = {}, hard_cap } = salle;
        const { relative_pct, places } = tolerance;
        // « Places seules » dans le banc correspond à une exception de salle dans Planner.
        const marge_places = relative_pct == null ? places : null;
        const resultat = evaluerCapaciteSalle({ capacite, type_salle, marge_places, capacite_max: hard_cap }, effectif, {
            active: true,
            margePct: { [type_salle]: relative_pct ?? 0 },
            margePlaces: { [type_salle]: places ?? null },
        });
        expect({ salle, effectif, ...resultat }).toEqual({ salle, effectif, ...attendu });
    }
});

test("sans activation explicite, la marge est inactive et les barèmes ne sont pas lus", async () => {
    expect(await lireMargeSalle({ date: "2035-01-01" })).toEqual({ active: false });
});

const salle = { type_salle, capacite: 80 };
const bareme = { active: true, margePct: { [type_salle]: 10 }, margePlaces: { [type_salle]: 5 } };

test.each([
    ["barème inactif", { marge_places: 9 }, { ...bareme, active: false }, 80],
    ["les deux bornes du type", {}, bareme, 85],
    ["pas de plafond de marge en places", {}, { ...bareme, margePlaces: { [type_salle]: null } }, 88],
    ["pas de barème pour le type", { type_salle: "Labo informatique" }, bareme, 80],
    ["exception qui augmente la marge", { marge_places: 12 }, bareme, 92],
    ["exception à zéro", { marge_places: 0 }, bareme, 80],
    ["exception nulle", { marge_places: null }, bareme, 85],
    ["plafond sous le nominal, marge active", { capacite_max: 79 }, bareme, 79],
    ["plafond sous le nominal, marge inactive", { capacite_max: 79 }, {}, 79],
    ["plafond au-dessus du nominal, marge inactive", { capacite_max: 90 }, {}, 80],
    ["plafond qui prime sur l'exception", { marge_places: 12, capacite_max: 87 }, bareme, 87],
])("%s : la limite inclut sa dernière place et exclut la suivante", (_nom, champs, options, limite) => {
    expect(evaluerCapaciteSalle({ ...salle, ...champs }, limite, options)).toMatchObject({ limite, admis: true });
    expect(evaluerCapaciteSalle({ ...salle, ...champs }, limite + 1, options)).toMatchObject({ limite, admis: false });
});
