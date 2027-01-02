// Rôle : rangement des problèmes (EDT-09 P2) : portée, ordre fixe, tri, comptes, gravité et corrections typées.
import { ORDRE_SECTIONS, correctionsDe, filtrerParPortee, graviteDe, rangerEnSections } from "../../services/planification/problemes/sections.js";

const SEANCES = {
    1: { id_groupe: 11, date_seance: "2035-01-02" },
    2: { id_groupe: 20, date_seance: "2035-01-01" },
    3: { id_groupe: 11, date_seance: "2035-01-01" },
};
/** Un problème minimal : identifiant, section, ressource, puis ce que le test précise. */
const probleme = (id, section, ressource, champs = {}) => ({ id, section, ressource, seances: [], sous_groupes: [], ...champs });
const ENS = (id) => ({ type: "enseignant", id });
const EMT = (id) => ({ type: "enseignement", id });
const ecole = { seanceDe: (id) => SEANCES[id], groupeVisible: () => true };
const filiere1 = { seanceDe: (id) => SEANCES[id], groupeVisible: (id) => [10, 11, 12].includes(id) };

const conflit = {
    id: "conflit_salle:salle:1:2035-01-01", section: "seances_en_conflit", code: "conflit_salle", ressource: { type: "salle", id: 1 }, date: "2035-01-01",
    seances: [2, 3], sous_groupes: [{ cle: "groupe", id: 11, seances: [3] }, { cle: "groupe", id: 20, seances: [2] }],
};
const capacite = probleme("capacite:salle:1", "salles_trop_petites", { type: "salle", id: 1 }, {
    code: "capacite", seances: [1], sous_groupes: [{ cle: "groupe", id: 11, seances: [1] }],
});
const sansEnseignant = probleme("sans_enseignant:enseignement:502", "enseignements_sans_enseignant", EMT(502), {
    code: "sans_enseignant", groupes: [20], sous_groupes: [{ cle: "etat", id: "aucun" }],
});
const heures = (id, h) =>
    probleme(`heures_sans_place:enseignement:${id}`, "seances_sans_place", EMT(id), { code: "heures_sans_place", groupes: [11], heures: h });

test("les sections suivent l'ordre fixe, bloquantes d'abord ; une section vide est absente", () => {
    const { sections, total, bloquants } = rangerEnSections([sansEnseignant, capacite, conflit], ecole);
    expect(sections.map((s) => s.cle)).toEqual(["seances_en_conflit", "salles_trop_petites", "enseignements_sans_enseignant"]);
    expect(sections.map((s) => s.gravite)).toEqual(["bloquant", "bloquant", "a_savoir"]);
    expect({ total, bloquants }).toEqual({ total: 3, bloquants: 2 });
    expect(ORDRE_SECTIONS.indexOf("autres_regles")).toBeLessThan(ORDRE_SECTIONS.indexOf("enseignements_sans_enseignant"));
});

test("dans une section, les problèmes se rangent par séances touchées, puis par heures", () => {
    const { sections } = rangerEnSections([heures(501, 3), heures(500, 12)], ecole);
    expect(sections[0].problemes.map((p) => p.id)).toEqual(["heures_sans_place:enseignement:500", "heures_sans_place:enseignement:501"]);
    expect(sections[0].compte).toEqual({ problemes: 2, seances: 0, heures: 15 });
});

test("portée de filière : un problème hors portée disparaît ; un conflit avec une autre filière reste, l'autre séance comptée, pas nommée", () => {
    const p = filtrerParPortee(conflit, filiere1);
    expect(p).toMatchObject({ seances: [3], hors_portee: 1, groupes: [11], sous_groupes: [{ cle: "groupe", id: 11, seances: [3] }] });
    expect(filtrerParPortee(sansEnseignant, filiere1)).toBeNull();
    expect(rangerEnSections([conflit], filiere1).sections[0].compte.seances).toBe(2);
});

test("corrections typées : ouvrir le tableau sur la ressource et la date, puis réajuster", () => {
    expect(correctionsDe(conflit, null)).toEqual([
        { action: "ouvrir_tableau", cible: { date: "2035-01-01", regrouper: "salle", id: 1 } },
        { action: "reajuster", cible: { id_affectation: 2 } },
    ]);
    const [rangé] = rangerEnSections([capacite], ecole).sections[0].problemes;
    expect(rangé.corrections).toEqual([
        { action: "ouvrir_tableau", cible: { date: "2035-01-02", regrouper: "salle", id: 1 } },
        { action: "dedoubler_groupe", cible: { id_groupe: 11 } },
    ]);
});

test("chaque section a au moins une correction, et chaque correction a une cible", () => {
    const exemples = [
        conflit, capacite, sansEnseignant, heures(500, 3),
        { ...heures(500, 3), code: "a_reprogrammer", seances: [1] },
        probleme("charge:enseignant:1000", "charges_enseignants", ENS(1000), { seances: [1] }),
        probleme("indisponible:enseignant:1002", "enseignants_indisponibles", ENS(1002), { seances: [1] }),
        probleme("autre:jour_creneau", "autres_regles", null, { seances: [1], sous_groupes: [{ cle: "groupe", id: 11, seances: [1] }] }),
        probleme("disponibilite_manquante:enseignant:1002", "disponibilites_manquantes", ENS(1002), { groupes: [11] }),
        probleme("demande_report:demande:4", "demandes_report", ENS(1000), { id_demande: 4, seances: [1] }),
        probleme("en_retard:enseignement:500", "enseignements_en_retard", EMT(500), { groupes: [11] }),
    ];
    const ranges = rangerEnSections(exemples, ecole).sections.flatMap((s) => s.problemes);
    expect(ranges).toHaveLength(exemples.length);
    for (const p of ranges) {
        expect(p.corrections.length).toBeGreaterThan(0);
        for (const c of p.corrections) expect(c.cible).toBeTruthy();
    }
});

test("un plafond de la semaine seul n'est qu'à savoir ; le maximum du jour bloque", () => {
    const charge = (code) => ({ section: "charges_enseignants", sous_groupes: [{ cle: "date", id: "2035-01-01", code }] });
    expect(graviteDe(charge("max_heures_semaine"))).toBe("a_savoir");
    expect(graviteDe(charge("max_heures_enseignant"))).toBe("bloquant");
});

test("le rangement ne change pas les identifiants : deux calculs de suite donnent les mêmes", () => {
    const ids = () => rangerEnSections([conflit, capacite], ecole).sections.flatMap((s) => s.problemes.map((p) => p.id));
    expect(ids()).toEqual(ids());
});
