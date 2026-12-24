/**
 * Parité du verdict du navigateur (EDT-09 E2) : chaque scénario de règles de D1 est évalué par
 * `validerAffectation` (serveur, cache prérempli) et par `evaluerPose` (navigateur, jeu complet bâti
 * du même cache). Codes, ordre et `bloquant` doivent être identiques. `introuvable` est exclu : le
 * navigateur ne pose que des entités du jeu (il reste couvert par `contexteDePose`, testé à part).
 */
import { aujourdhui, validerAffectation } from "../../services/planning/affectationRules.js";
import { contexteDePose, evaluerPose, indexerJeu } from "../../../shared/planning/verdict/index.js";
import { SCENARIOS_REGLES, cacheRegles, seanceRegles } from "./scenarios-regles.js";
import { jeuDepuisCache } from "./jeu-depuis-cache.js";

const AVEC_TOUTES_LES_REFERENCES = Object.keys(SCENARIOS_REGLES).filter((nom) => !SCENARIOS_REGLES[nom].manquants);
const resume = (violations) => violations.map(({ code, bloquant }) => ({ code, bloquant }));

const navigateur = (nom) => {
    const { jeu, pose } = jeuDepuisCache(SCENARIOS_REGLES[nom]);
    return evaluerPose(indexerJeu({ ...jeu, aujourdhui: aujourdhui() }), pose);
};

describe("le navigateur rend le verdict du serveur", () => {
    test.each(AVEC_TOUTES_LES_REFERENCES)("%s", async (nom) => {
        const s = SCENARIOS_REGLES[nom];
        const serveur = await validerAffectation(seanceRegles(s), { cache: cacheRegles(s) });
        const { verdict, violations } = navigateur(nom);
        expect(resume(violations)).toEqual(resume(serveur.violations));
        expect(verdict === "impossible").toBe(serveur.bloquant);
    });

    test("un avertissement seul donne « Possible, mais »", () => {
        for (const nom of ["plage_a_eviter", "salle_distanciel", "voeu_eviter", "max_heures_semaine", "hors_equipe", "marge_capacite"]) {
            expect(navigateur(nom).verdict).toBe("possible_mais");
        }
        expect(navigateur("base_valide")).toEqual({ verdict: "possible", violations: [] });
    });
});

describe("contexte d'une pose", () => {
    test("une référence absente du jeu est nommée, et rien d'autre n'est évalué", () => {
        const { jeu, pose } = jeuDepuisCache(SCENARIOS_REGLES.base_valide);
        const index = indexerJeu(jeu);
        expect(contexteDePose(index, { ...pose, id_salle: 404, id_cours: 405 })).toEqual({
            manquants: [{ type: "salle", id: 404 }, { type: "cours", id: 405 }],
        });
        expect(evaluerPose(index, { ...pose, id_creneau: 406 }).violations).toEqual([
            { code: "introuvable", bloquant: true, faits: { reference: { type: "creneau", id: 406 } } },
        ]);
    });

    test("pendant le Ramadan, les heures du jour remplacent celles du créneau, qui garde son identifiant", () => {
        const { jeu, pose } = jeuDepuisCache(SCENARIOS_REGLES.base_valide);
        const index = indexerJeu({ ...jeu, horaires: { [`1|${pose.date_seance}`]: { heure_debut: "08:30", heure_fin: "09:20" } } });
        expect(contexteDePose(index, pose).creneau).toMatchObject({ id_creneau: 1, jour_semaine: "lundi", heure_debut: "08:30", heure_fin: "09:20" });
    });

    test("le jeu ne porte aucun texte libre : raison d'indisponibilité retirée, titre d'événement ignoré", () => {
        const { jeu, pose } = jeuDepuisCache(SCENARIOS_REGLES.enseignant_indisponible);
        const sansRaison = { ...jeu, declarations: jeu.declarations.map(({ raison_indisponibilite, ...d }) => d) };
        expect(evaluerPose(indexerJeu(sansRaison), pose).violations.map((v) => v.code)).toEqual(["enseignant_indisponible"]);
    });
});
