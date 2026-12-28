import { joursCouverts, voeuDuCreneau, voeuxDeLaSemaineType } from "../../services/generation/timefold/voeux.js";
import { aCorriger } from "../../services/generation/timefold/rapport.js";

// Vœux datés dans la semaine type : un vœu ne compte que s'il couvre au moins la moitié de la période

const periode = { date_debut: "2026-09-01", date_fin: "2026-12-31" };
const creneaux = [{ id: 1 }, { id: 2 }];
const dispo = (plus = {}) => ({ id_user_enseignant: 10, id_creneau: 1, disponible: true, preference: "neutre", ...periode, ...plus });
const semaine = (declarations, statut = "permanent") =>
    voeuxDeLaSemaineType({ enseignants: [{ id_user: 10, statut }], declarations, creneaux, periode });

describe("joursCouverts", () => {
    test("bornes comprises, limité à la période, sans compter deux fois un jour", () => {
        const dix = { date_debut: "2026-09-01", date_fin: "2026-09-10" };
        const jours = (...plages) => joursCouverts(plages.map(([date_debut, date_fin]) => ({ date_debut, date_fin })), dix);
        expect(jours(["2026-09-03", "2026-09-03"])).toBe(1);
        expect(jours(["2026-08-01", "2027-01-31"])).toBe(10);
        expect(jours(["2026-09-04", "2026-09-06"], ["2026-09-01", "2026-09-05"])).toBe(6);
        expect(jours(["2026-09-01", "2026-09-08"], ["2026-09-02", "2026-09-03"])).toBe(8);
        expect(jours()).toBe(0);
    });
});

describe("vœux de la semaine type", () => {
    test("régression : « à éviter » en septembre seulement ne pèse pas sur toute la période", () => {
        expect(semaine([dispo({ preference: "eviter", date_fin: "2026-09-30" })])).toEqual({ voeux: [], voeuxCourts: 1 });
    });

    test("un vœu sur toute la période compte, l'autre créneau reste neutre", () => {
        expect(semaine([dispo({ preference: "eviter" })])).toEqual({ voeux: [{ enseignantId: 10, creneauId: 1, type: "EVITER" }], voeuxCourts: 0 });
        expect(semaine([dispo({ preference: "prefere" })]).voeux).toEqual([{ enseignantId: 10, creneauId: 1, type: "PREFERE" }]);
    });

    test("la moitié juste suffit, un jour de moins ne suffit pas", () => {
        const dix = { date_debut: "2026-09-01", date_fin: "2026-09-10" };
        const jusquau = (date_fin) => voeuDuCreneau([{ preference: "prefere", date_debut: "2026-09-01", date_fin }], dix);
        expect(jusquau("2026-09-05")).toEqual({ type: "PREFERE", court: false });
        expect(jusquau("2026-09-04")).toEqual({ type: null, court: true });
    });

    test("plusieurs déclarations du même vœu s'additionnent", () => {
        const declarations = [dispo({ preference: "eviter", date_fin: "2026-10-05" }), dispo({ preference: "eviter", date_debut: "2026-11-20" })];
        expect(semaine(declarations).voeux).toEqual([{ enseignantId: 10, creneauId: 1, type: "EVITER" }]);
    });

    test("deux vœux contraires : le plus long l'emporte, et « à éviter » s'ils couvrent chacun la moitié", () => {
        const long = dispo({ preference: "prefere", date_debut: "2026-10-01" });
        const court = dispo({ preference: "eviter", date_fin: "2026-09-30" });
        expect(semaine([court, long])).toEqual({ voeux: [{ enseignantId: 10, creneauId: 1, type: "PREFERE" }], voeuxCourts: 0 });
        // 1er septembre au 31 décembre : 122 jours, coupés en deux moitiés de 61
        const moities = [dispo({ preference: "prefere", date_fin: "2026-10-31" }), dispo({ preference: "eviter", date_debut: "2026-11-01" })];
        expect(semaine(moities).voeux).toEqual([{ enseignantId: 10, creneauId: 1, type: "EVITER" }]);
    });

    test("vacataire et indisponibilités : règles inchangées", () => {
        expect(semaine([dispo()], "vacataire").voeux).toEqual([{ enseignantId: 10, creneauId: 2, type: "INDISPONIBLE" }]);
        expect(semaine([dispo({ disponible: false })]).voeux).toEqual([{ enseignantId: 10, creneauId: 1, type: "INDISPONIBLE" }]);
        expect(semaine([dispo({ disponible: false, date_fin: "2026-09-07" })])).toEqual({ voeux: [], voeuxCourts: 0 });
        // Les déclarations d'un autre enseignant ne comptent pas
        expect(semaine([dispo({ id_user_enseignant: 11, preference: "eviter" })]).voeux).toEqual([]);
    });
});

describe("rapport", () => {
    test("les vœux trop courts sont dits, rien quand il n'y en a pas", () => {
        expect(aCorriger({})).toEqual([]);
        expect(aCorriger({ voeuxCourts: 1 })).toEqual([expect.objectContaining({ type: "voeux_courts", texte: "1 vœu d'enseignant couvre moins de la moitié de la période : la semaine type n'en tient pas compte." })]);
        expect(aCorriger({ voeuxCourts: 2 })[0].texte).toMatch(/^2 vœux d'enseignants couvrent moins/);
    });
});
