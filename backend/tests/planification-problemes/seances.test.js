// Rôle : problèmes tenus par les séances de la semaine (EDT-09 P2) : l'évaluateur unique rejoué, regroupé par ressource.
import { classerViolation, problemesDesSeances, seancesAEvaluer } from "../../services/planification/problemes/seances.js";
import { AUJOURDHUI, LUNDI, indexFictif, jeuFictif, seance } from "./jeuFictif.js";

const problemes = (options) => problemesDesSeances(indexFictif(options), { aujourdhui: AUJOURDHUI });
const autreFiliere = { id_groupe: 20, id_user_enseignant: 1001, id_enseignement: 502, id_cours: 200 };

test("deux séances dans la même salle au même moment font un seul problème, qui nomme les deux", () => {
    const [p, ...reste] = problemes({ seances: [seance(1), seance(2, autreFiliere)] });
    expect(reste).toEqual([]);
    expect(p).toMatchObject({ id: `conflit_salle:salle:1:${LUNDI}`, section: "seances_en_conflit", ressource: { type: "salle", id: 1 }, seances: [1, 2] });
    expect(p.sous_groupes.map((sg) => sg.id)).toEqual([11, 20]);
});

test("un enseignant pris deux fois donne un conflit d'enseignant, à son nom", () => {
    const liste = problemes({ seances: [seance(1), seance(2, { ...autreFiliere, id_user_enseignant: 1000, id_salle: 2 })] });
    expect(liste.map((p) => p.id)).toEqual([`conflit_enseignant:enseignant:1000:${LUNDI}`]);
});

test("un CM et un TD de sa promotion au même moment donnent un conflit de groupe", () => {
    const liste = problemes({ seances: [seance(1), seance(2, { id_groupe: 10, id_enseignement: null, id_user_enseignant: 1001, id_salle: 2 })] });
    expect(liste).toHaveLength(1);
    expect(liste[0]).toMatchObject({ section: "seances_en_conflit", code: "conflit_groupe", ressource: { type: "groupe" }, seances: [1, 2] });
});

test("une salle trop petite pour le groupe donne un problème par salle, avec l'effectif et la limite", () => {
    const [p] = problemes({ seances: [seance(3, { id_creneau: 3, id_groupe: 10, id_enseignement: null, id_user_enseignant: 1001 })] });
    expect(p).toMatchObject({ id: "capacite:salle:1", section: "salles_trop_petites" });
    expect(p.sous_groupes).toEqual([{ cle: "groupe", id: 10, effectif: 60, limite: 40, seances: [3] }]);
});

test("un enseignant au-dessus du maximum d'heures du jour donne un problème de charge, par date", () => {
    const liste = problemes({ seances: [seance(1), seance(2, { id_creneau: 2 })], maxHeures: { groupe: 8, enseignant: 2 } });
    const charge = liste.find((p) => p.section === "charges_enseignants");
    expect(charge).toMatchObject({ id: "charge:enseignant:1000", seances: [1, 2] });
    expect(charge.sous_groupes).toEqual([{ cle: "date", id: LUNDI, code: "max_heures_enseignant", seances: [1, 2] }]);
});

test("un plafond de la semaine dépassé est un problème de charge (avertissement du verdict)", () => {
    const liste = problemes({ seances: [seance(1), seance(2, { id_creneau: 2 })], enseignants: [{ id_user: 1000, statut: "permanent", plafond: 2 }] });
    expect(liste.find((p) => p.section === "charges_enseignants").sous_groupes.map((sg) => sg.code)).toEqual(["max_heures_semaine"]);
});

test("un vacataire sans disponibilité déclarée sur sa séance donne un enseignant indisponible", () => {
    const liste = problemes({ seances: [seance(1, { id_user_enseignant: 1002 })] });
    expect(liste.map((p) => p.id)).toEqual(["indisponible:enseignant:1002"]);
});

test("un autre bloquant (créneau d'un autre jour) va dans « Autres règles », un problème par code", () => {
    const liste = problemes({ seances: [seance(1, { id_creneau: 3, date_seance: LUNDI })] });
    expect(liste).toEqual([expect.objectContaining({ id: "autre:jour_creneau", section: "autres_regles", ressource: null, seances: [1] })]);
});

const AUTRES_BLOQUANTS = [
    "grille_regime", "type_salle", "equipements", "evenement", "trajet_campus",
    "max_heures_groupe", "salle_indisponible", "salle_requise", "introuvable", "plage_interdite",
];
const NON_PROBLEMES = ["date_passee", "marge_capacite", "salle_distanciel", "voeu_eviter", "hors_equipe", "plage_eviter"];

test.each(AUTRES_BLOQUANTS)(
    "le code bloquant %s n'est jamais perdu : il tombe dans « Autres règles »",
    (code) => {
        expect(classerViolation({ code, bloquant: true }, seance(1))).toMatchObject({ section: "autres_regles", code, cle: `autre:${code}` });
    },
);

test.each(NON_PROBLEMES)("le code %s ne fait pas un problème", (code) => {
    expect(classerViolation({ code, bloquant: false }, seance(1))).toBeNull();
});

test("une séance passée ou réalisée n'est pas évaluée ; une séance du jour l'est", () => {
    const jeu = jeuFictif({ seances: [seance(1, { date_seance: "2034-12-30" }), seance(2, { statut: "realise" }), seance(3, { date_seance: AUJOURDHUI })] });
    expect(seancesAEvaluer(jeu, AUJOURDHUI).map((s) => s.id_affectation)).toEqual([3]);
});

test("une semaine sans conflit ne donne aucun problème", () => {
    expect(problemes({ seances: [seance(1), seance(2, { ...autreFiliere, id_creneau: 2, id_salle: 2 })] })).toEqual([]);
});
