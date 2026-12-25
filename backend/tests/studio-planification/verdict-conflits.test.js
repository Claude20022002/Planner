/**
 * Parité du module partagé `shared/planning/verdict` avec `validerAffectation` (EDT-09, étape 1) :
 * sur les scénarios de la caractérisation, le module rend les mêmes violations de conflit (codes,
 * références, ordre), sans message ; ses `faits` désignent la séance ou l'occupation en cause ; il
 * ne lit aucune base et ne modifie pas le jeu reçu.
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { STATUTS_ACTIFS as STATUTS_SERVEUR, validerAffectation } from "../../services/planning/affectationRules.js";
import { ancetres, descendants } from "../../services/planning/groupes.js";
import { anneeDepuisNiveau } from "../../config/referentiel.js";
import { anneeDuNiveau, CODES_CONFLIT, STATUTS_ACTIFS, evaluer, evaluerSurJeu, indexerJeu, verdictDe } from "../../../shared/planning/verdict/index.js";
import { GROUPES, SCENARIOS, cachePour, candidatPour, jeuPour, seancePour } from "./scenarios-conflits.js";

const DOSSIER_MODULE = fileURLToPath(new URL("../../../shared/planning/verdict/", import.meta.url));

const conflitsServeur = async (scenario) => {
    const { violations } = await validerAffectation(seancePour(scenario), { cache: cachePour(scenario) });
    return violations.filter((v) => CODES_CONFLIT.includes(v.code)).map(({ message, ...reste }) => reste);
};

const gelerEnProfondeur = (objet) => {
    for (const valeur of Object.values(objet)) if (valeur && typeof valeur === "object") gelerEnProfondeur(valeur);
    return Object.freeze(objet);
};

describe("parité avec validerAffectation", () => {
    test.each(Object.keys(SCENARIOS))("scénario %s : mêmes violations de conflit", async (nom) => {
        const scenario = SCENARIOS[nom];
        const { violations } = evaluerSurJeu(jeuPour(scenario), candidatPour(scenario));
        expect(violations.map(({ faits, ...reste }) => reste)).toEqual(await conflitsServeur(scenario));
        for (const { faits, id_affectation, id_occupation } of violations) {
            if (id_affectation !== undefined) expect(faits.seance.id_affectation).toBe(id_affectation);
            else expect(faits.occupation.id).toBe(id_occupation);
        }
    });

    test("les statuts qui occupent un créneau sont ceux du serveur", () => {
        expect(STATUTS_ACTIFS).toEqual(STATUTS_SERVEUR);
    });

    test.each(GROUPES.map((g) => g.id_groupe))("groupe %i : mêmes groupes liés que groupes.js", (id) => {
        const groupe = GROUPES.find((g) => g.id_groupe === id);
        const famille = GROUPES.filter((g) => g.id_filiere === groupe.id_filiere);
        const attendu = [groupe, ...ancetres(groupe, new Map(famille.map((g) => [g.id_groupe, g]))), ...descendants(groupe, famille)].map((g) => g.id_groupe);
        expect(indexerJeu({ groupes: GROUPES }).groupesLies(id)).toEqual(attendu);
    });
});

describe("le module seul", () => {
    test("un créneau qui touche deux séances donne deux violations, pas une", () => {
        const scenario = SCENARIOS.deux_seances_deux_violations;
        const { verdict, violations } = evaluerSurJeu(jeuPour(scenario), candidatPour(scenario));
        expect(verdict).toBe("impossible");
        expect(violations.map((v) => [v.code, v.id_affectation])).toEqual([
            ["conflit_salle", 110],
            ["conflit_enseignant", 111],
        ]);
    });

    test("un créneau libre est « possible », sans violation", () => {
        const scenario = SCENARIOS.td_voisin_libre;
        expect(evaluerSurJeu(jeuPour(scenario), candidatPour(scenario))).toEqual({ verdict: "possible", violations: [] });
    });

    test("les horaires d'un jour particulier (Ramadan) remplacent ceux du créneau", () => {
        const scenario = SCENARIOS.salle_libre_a_la_suite; // l'autre séance est à 10 h - 11 h
        const jeu = { ...jeuPour(scenario), horaires: { "1|2035-01-01": { heure_debut: "09:30", heure_fin: "10:30" } } };
        expect(evaluerSurJeu(jeu, candidatPour(scenario)).violations.map((v) => v.code)).toEqual(["conflit_salle"]);
    });

    test("un créneau inconnu du jeu ne donne aucun conflit (le serveur le refuse en « introuvable »)", () => {
        const scenario = SCENARIOS.salle_occupee;
        expect(evaluerSurJeu(jeuPour(scenario), { ...candidatPour(scenario), id_creneau: 99 }).violations).toEqual([]);
    });

    test("un index sert à plusieurs évaluations sans changer le jeu", () => {
        const scenario = SCENARIOS.une_seance_trois_violations;
        const index = indexerJeu(gelerEnProfondeur(jeuPour(scenario)));
        const premiere = evaluer(index, candidatPour(scenario));
        expect(evaluer(index, candidatPour(scenario))).toEqual(premiere);
        expect(premiere.violations).toHaveLength(3);
    });

    test("verdictDe : un avertissement seul donne « possible, mais »", () => {
        expect(verdictDe([{ code: "voeu_eviter", bloquant: false }])).toBe("possible_mais");
        expect(verdictDe([{ code: "voeu_eviter", bloquant: false }, { code: "conflit_salle", bloquant: true }])).toBe("impossible");
    });

    test("l'année d'un niveau est celle du serveur (événements de portée « niveau »)", () => {
        for (const niveau of ["L1", "L2", "M1", "3e année", "Licence", "", null, undefined, "S7"]) {
            expect(anneeDuNiveau(niveau)).toBe(anneeDepuisNiveau(niveau));
        }
    });

    test("aucune lecture de base : le module n'importe que ses propres fichiers", () => {
        for (const fichier of readdirSync(DOSSIER_MODULE).filter((f) => f.endsWith(".js"))) {
            const source = readFileSync(path.join(DOSSIER_MODULE, fichier), "utf8");
            const imports = [...source.matchAll(/^\s*(?:import|export)[^"']*from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
            expect(imports.every((chemin) => chemin.startsWith("./"))).toBe(true);
            expect(source).not.toMatch(/sequelize|models\/|fetch\(|process\.env/);
        }
    });
});
