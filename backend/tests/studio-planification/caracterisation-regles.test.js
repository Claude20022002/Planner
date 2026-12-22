/**
 * Caractérisation de toutes les règles de `validerAffectation` (EDT-09, lot D1), prise sur `main`
 * avant la refonte qui lui fait appeler `shared/planning/verdict`. Deux niveaux :
 * - lisible : les codes rendus par chaque scénario (un cas qui déclenche, un cas voisin qui ne
 *   déclenche pas), plus quelques champs qui comptent pour les écrans et le forçage ;
 * - exact : la sortie entière, messages et preuves compris, comparée à `attendus-regles.json`,
 *   écrit par le code d'avant la refonte et jamais regénéré par elle.
 */
import { readFileSync } from "node:fs";
import { validerAffectation } from "../../services/planning/affectationRules.js";
import { SCENARIOS_REGLES, cacheRegles, seanceRegles } from "./scenarios-regles.js";
import { SCENARIOS, cachePour, seancePour } from "./scenarios-conflits.js";

const ATTENDUS = JSON.parse(readFileSync(new URL("./attendus-regles.json", import.meta.url), "utf8"));
const valider = (nom, options = {}) => {
    const s = SCENARIOS_REGLES[nom];
    return validerAffectation(seanceRegles(s), { cache: cacheRegles(s), ...options });
};

const CODES = {
    base_valide: [],
    creneau_introuvable: ["introuvable"],
    tout_introuvable: ["introuvable", "introuvable", "introuvable", "introuvable", "introuvable"],
    date_passee: ["date_passee"],
    jour_creneau: ["jour_creneau"],
    grille_regime: ["grille_regime"],
    plage_interdite: ["plage_interdite"],
    plage_a_eviter: ["plage_a_eviter"],
    plage_un_autre_jour: [],
    plage_apres_la_seance: [],
    plage_d_une_autre_salle: [],
    salle_indisponible: ["salle_indisponible"],
    capacite: ["capacite"],
    capacite_au_dela_du_maximum: ["capacite"],
    capacite_juste: [],
    marge_capacite: ["marge_capacite"],
    marge_capacite_inactive: ["capacite"],
    type_salle_et_equipements: ["type_salle", "equipements"],
    type_salle_conforme: [],
    salle_distanciel: ["salle_distanciel"],
    distanciel_sans_salle: [],
    salle_requise: ["salle_requise"],
    trajet_campus: ["trajet_campus"],
    trajet_campus_du_groupe_avant: ["trajet_campus"],
    trajet_suffisant: [],
    trajet_meme_campus: [],
    max_heures_groupe: ["max_heures_groupe"],
    max_heures_groupe_voisin: [],
    max_heures_enseignant: ["max_heures_enseignant"],
    max_heures_enseignant_juste: [],
    evenement_etablissement: ["evenement"],
    evenement_autre_heure: [],
    evenement_campus: ["evenement"],
    evenement_filiere: ["evenement"],
    evenement_niveau: ["evenement"],
    evenement_groupe: ["evenement"],
    enseignant_indisponible: ["enseignant_indisponible"],
    vacataire_sans_disponibilite: ["enseignant_indisponible"],
    vacataire_disponible: [],
    voeu_eviter: ["voeu_eviter"],
    voeu_eviter_autre_creneau: [],
    max_heures_semaine: ["max_heures_semaine"],
    max_heures_semaine_juste: [],
    hors_equipe: ["hors_equipe"],
    ordre_des_regles: [
        "grille_regime", "plage_a_eviter", "plage_interdite", "salle_indisponible", "conflit_salle", "trajet_campus",
        "max_heures_enseignant", "evenement", "voeu_eviter", "max_heures_semaine", "hors_equipe",
    ],
    co_enseignant_tout_compte: ["max_heures_enseignant", "voeu_eviter"],
};

describe("chaque code : un cas qui le déclenche, un cas voisin qui ne le déclenche pas", () => {
    test("chaque scénario a ses codes attendus", () => {
        expect(Object.keys(CODES).sort()).toEqual(Object.keys(SCENARIOS_REGLES).sort());
    });
    test.each(Object.keys(CODES))("%s", async (nom) => {
        const { violations, bloquant } = await valider(nom);
        expect(violations.map((v) => v.code)).toEqual(CODES[nom]);
        expect(bloquant).toBe(violations.some((v) => v.bloquant));
    });
});

describe("champs qui comptent pour les écrans et le forçage", () => {
    test("une capacité au-delà du maximum de la salle n'est pas forçable", async () => {
        expect((await valider("capacite_au_dela_du_maximum")).violations[0]).toMatchObject({ code: "capacite", forceable: false });
        expect((await valider("capacite")).violations[0]).not.toHaveProperty("forceable");
    });
    test("la marge de capacité donne la salle et l'excès, sans bloquer", async () => {
        expect((await valider("marge_capacite")).violations).toEqual([{
            code: "marge_capacite", bloquant: false, message: "Salle B3 : 2 places de trop (5 %).", id_salle: 3, nom_salle: "Salle B3", exces: 2, exces_pct: 5,
        }]);
    });
    test("les avertissements ne bloquent pas", async () => {
        for (const nom of ["plage_a_eviter", "salle_distanciel", "voeu_eviter", "max_heures_semaine", "hors_equipe"]) {
            expect((await valider(nom)).bloquant).toBe(false);
        }
    });
    test("un introuvable arrête la validation", async () => {
        expect(await valider("tout_introuvable", { avecPreuves: true })).toEqual(ATTENDUS.regles.tout_introuvable.avec);
    });
});

describe("sortie entière, figée avant la refonte", () => {
    test.each(Object.keys(SCENARIOS_REGLES))("%s, sans preuves", async (nom) => {
        expect(await valider(nom)).toEqual(ATTENDUS.regles[nom].sans);
    });
    test.each(Object.keys(SCENARIOS_REGLES))("%s, avec preuves", async (nom) => {
        expect(await valider(nom, { avecPreuves: true })).toEqual(ATTENDUS.regles[nom].avec);
    });
    test.each(Object.keys(SCENARIOS))("conflit %s, avec preuves", async (nom) => {
        const s = SCENARIOS[nom];
        expect(await validerAffectation(seancePour(s), { cache: cachePour(s), avecPreuves: true })).toEqual(ATTENDUS.conflits[nom].avec);
    });
});
