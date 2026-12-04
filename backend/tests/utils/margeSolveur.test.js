/** Transmission de la marge au solveur (MOT-14, étape 4) : mêmes limites que Node et que Timefold. */
import { readFileSync } from "node:fs";
import { evaluerCapaciteSalle } from "../../services/planning/capaciteSalle.js";
import { comptagesAvantGeneration } from "../../services/generation/timefold/comptages.js";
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

test("sans marge ni plafond, le problème envoyé ne s'écarte de l'étape 3 que par deux champs nuls", () => {
    const etape3 = {
        dureeSecondes: 60,
        creneaux: [{ id: 1, jour: 1, debut: 480, fin: 570, rang: 1, regime: "initiale", suivantId: null, finAvecSuivant: null }],
        salles: [
            { id: 1, nom: "A", capacite: 40, type: "Salle de cours", equipements: [], campusId: 3 },
            { id: 2, nom: "B", capacite: 18, type: "Labo", equipements: ["paillasse"], campusId: 3 },
        ],
        voeux: [],
        ressources: [{ nature: "GROUPE", id: 9 }],
        parametres: { maxMinutesJourGroupe: 480 },
        lecons: [{ id: "e1-1", effectif: 40 }],
    };
    const salles = etape3.salles.map((s) => {
        const planner = { capacite: s.capacite, type_salle: s.type, marge_places: null, capacite_max: null };
        const bornes = bornesSalle(planner, { active: false });
        return { ...s, limite: evaluerCapaciteSalle(planner, 0, { active: false }).limite, ...bornes };
    });
    expect(salles.map((s) => s.limite)).toEqual([40, 18]);
    expect(pourLeSolveur({ ...etape3, salles, enseignants: [{ id: "1", nom: "A" }], groupes: [], matieres: [] })).toEqual({
        ...etape3,
        salles: etape3.salles.map((s) => ({ ...s, tolerance: null, hard_cap: null })),
    });
    const lecon = { id: "l", enseignementId: 1, type: "TD", regime: "initiale", longueur: 1, enseignants: [1], feuilles: [1], effectif: 18, typeSalleRequis: null, equipementsRequis: [], distanciel: false };
    const nominales = etape3.salles.map(({ id, type: typeSalle, capacite, equipements }) => ({ id, type: typeSalle, capacite, equipements }));
    const avecLimite = salles.map(({ id, type: typeSalle, capacite, equipements, limite, tolerance, hard_cap }) => ({ id, type: typeSalle, capacite, equipements, limite, tolerance, hard_cap }));
    const donnees = { lecons: [lecon], creneaux: etape3.creneaux, voeux: [], enseignants: [{ id_user: 1, nom: "A" }], occupations: [] };
    expect(comptagesAvantGeneration({ ...donnees, salles: avecLimite })).toEqual(comptagesAvantGeneration({ ...donnees, salles: nominales }));
});
