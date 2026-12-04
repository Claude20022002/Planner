/** Transmission de la marge au solveur (MOT-14, étape 4) : mêmes limites que Node et que Timefold. */
import { readFileSync } from "node:fs";
import { evaluerCapaciteSalle } from "../../services/planning/capaciteSalle.js";
import { bornesSalle, pourLeSolveur } from "../../services/generation/timefold/probleme.js";

const { cas } = JSON.parse(readFileSync(new URL("./donnees/capaciteSalle.json", import.meta.url), "utf8"));
const type = "Salle de cours";

/**
 * Reprise ligne à ligne de Tolerance.marge, Salle.getMarge et Salle.getLimite.
 * (int) ((long) capacite * pourcent / 100) est la division entière Java.
 */
const limiteTimefold = (capacite, tolerance, hardCap) => {
    let marge;
    if (tolerance == null) {
        marge = 0;
    } else {
        const pourcent = tolerance.relative_pct;
        const places = tolerance.places;
        if (pourcent == null) {
            marge = places == null ? 0 : places;
        } else {
            const relative = Number((BigInt(capacite) * BigInt(pourcent)) / 100n);
            marge = places == null ? relative : Math.min(relative, places);
        }
    }
    const limite = capacite + marge;
    return hardCap == null ? limite : Math.min(limite, hardCap);
};

/** Même correspondance que capaciteSalle.test.js : places seules = exception de salle. */
const versPlanner = (salle) => {
    const { capacite, tolerance = {}, hard_cap } = salle;
    const { relative_pct, places } = tolerance;
    const planner = { capacite, type_salle: type, marge_places: relative_pct == null ? places : null, capacite_max: hard_cap };
    const marge = { active: true, margePct: { [type]: relative_pct ?? 0 }, margePlaces: { [type]: places ?? null } };
    return { planner, marge };
};

test("les 200 cas : la limite Timefold égale celle d'evaluerCapaciteSalle", () => {
    expect(cas).toHaveLength(200);
    for (const { salle } of cas) {
        const { planner, marge } = versPlanner(salle);
        const { tolerance, hard_cap } = bornesSalle(planner, marge);
        const limite = limiteTimefold(planner.capacite, tolerance, hard_cap);
        expect(limite).toBe(evaluerCapaciteSalle(planner, 0, marge).limite);
    }
});

test("marge_places ignorée : l'exception de la salle remplace le barème du type, y compris à zéro", () => {
    const planner = { capacite: 80, type_salle: type, marge_places: 0, capacite_max: null };
    const marge = { active: true, margePct: { [type]: 10 }, margePlaces: { [type]: null } };
    const bornes = bornesSalle(planner, marge);
    expect(bornes).toEqual({ tolerance: { relative_pct: null, places: 0 }, hard_cap: null });
    expect(limiteTimefold(80, bornes.tolerance, bornes.hard_cap)).toBe(80);
    expect(limiteTimefold(80, bornes.tolerance, bornes.hard_cap)).toBe(evaluerCapaciteSalle(planner, 0, marge).limite);
});

test("tolerance envoyée alors que la marge est inactive : elle reste nulle", () => {
    const planner = { capacite: 80, type_salle: type, marge_places: 12, capacite_max: 90 };
    const marge = { active: false, margePct: { [type]: 10 }, margePlaces: { [type]: 5 } };
    expect(bornesSalle(planner, marge).tolerance).toBeNull();
    expect(limiteTimefold(80, null, 90)).toBe(evaluerCapaciteSalle(planner, 0, marge).limite);
});

test("hard_cap omis quand la marge est inactive : le plafond part quand même", () => {
    const planner = { capacite: 80, type_salle: type, capacite_max: 70 };
    const bornes = bornesSalle(planner, { active: false });
    expect(bornes).toEqual({ tolerance: null, hard_cap: 70 });
    const envoye = pourLeSolveur({ salles: [{ id: 1, capacite: 80, limite: 70, ...bornes }] });
    expect(envoye.salles[0]).toMatchObject({ tolerance: null, hard_cap: 70 });
    expect(envoye.salles[0].limite).toBeUndefined();
});

test("places null envoyé comme 0 : un plafond de places absent reste null", () => {
    const planner = { capacite: 80, type_salle: type, marge_places: null, capacite_max: null };
    const marge = { active: true, margePct: { [type]: 10 }, margePlaces: { [type]: null } };
    const bornes = bornesSalle(planner, marge);
    expect(bornes.tolerance).toEqual({ relative_pct: 10, places: null });
    expect(bornes.tolerance.places).toBeNull();
    expect(limiteTimefold(80, bornes.tolerance, null)).toBe(88);
    expect(limiteTimefold(80, { relative_pct: 10, places: 0 }, null)).toBe(80);
});

test("un type absent envoie zéro place de marge, pas null", () => {
    const planner = { capacite: 80, type_salle: "Labo", marge_places: null, capacite_max: null };
    const marge = { active: true, margePct: { [type]: 10 }, margePlaces: { [type]: null } };
    expect(bornesSalle(planner, marge).tolerance).toEqual({ relative_pct: 0, places: 0 });
    expect(evaluerCapaciteSalle(planner, 0, marge).limite).toBe(80);
});
