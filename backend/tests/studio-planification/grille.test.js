/**
 * Grille par tranches (EDT-09, lot D1, point 3 de la relecture de #589) : tranches de 50 ms au plus,
 * main rendue entre deux tranches, ordre des verdicts gardé, arrêt quand le calcul est annulé.
 * Horloge simulée : chaque pose « coûte » un temps fixé par le test.
 */
import { evaluerGrille, evaluer, indexerJeu } from "../../../shared/planning/verdict/index.js";
import { SCENARIOS, candidatPour, jeuPour } from "./scenarios-conflits.js";

/** Horloge simulée et évaluation qui avance l'horloge de `cout` ms par pose. */
const simuler = (cout) => {
    let t = 0;
    return {
        maintenant: () => t,
        evaluerPose: (index, pose) => {
            t += cout(pose);
            return { verdict: "possible", violations: [], pose };
        },
    };
};
const poses = (n) => Array.from({ length: n }, (_, i) => ({ rang: i }));

test("aucune tranche ne dépasse 50 ms, et la main est rendue entre deux tranches", async () => {
    let cessions = 0;
    const { resultats, tranches } = await evaluerGrille(null, poses(30), { ...simuler(() => 7), ceder: async () => { cessions += 1; } });
    expect(resultats.map((r) => r.pose.rang)).toEqual([...Array(30).keys()]);
    expect(Math.max(...tranches)).toBeLessThanOrEqual(50);
    expect(tranches).toEqual([42, 42, 42, 42, 42]); // 6 poses de 7 ms : une 7e ne laisserait pas deux fois 7 ms
    expect(cessions).toBe(tranches.length - 1);
});

test("une pose plus longue que les autres fait fermer la tranche plus tôt", async () => {
    const { tranches } = await evaluerGrille(null, poses(10), { ...simuler((p) => (p.rang === 2 ? 30 : 5)), ceder: async () => {} });
    expect(Math.max(...tranches)).toBeLessThanOrEqual(50);
    expect(tranches[0]).toBe(40); // 5 + 5 + 30, puis deux fois 30 de marge ne tiendraient plus
});

test("une grille courte tient en une tranche, sans céder", async () => {
    let cessions = 0;
    const { tranches } = await evaluerGrille(null, poses(4), { ...simuler(() => 1), ceder: async () => { cessions += 1; } });
    expect(tranches).toEqual([4]);
    expect(cessions).toBe(0);
});

test("un calcul annulé s'arrête à la tranche suivante et ne rend rien", async () => {
    const controle = new AbortController();
    let evaluees = 0;
    let t = 0;
    const resultat = await evaluerGrille(null, poses(30), {
        maintenant: () => t,
        evaluerPose: () => { evaluees += 1; t += 10; return {}; },
        ceder: async () => controle.abort(),
        signal: controle.signal,
    });
    expect(resultat).toBeNull();
    expect(evaluees).toBeLessThan(30);
});

test("sur un vrai jeu, la grille rend les mêmes verdicts que `evaluer` pose par pose", async () => {
    const scenario = SCENARIOS.une_seance_trois_violations;
    const index = indexerJeu(jeuPour(scenario));
    const liste = [candidatPour(scenario), { ...candidatPour(scenario), id_salle: 6, id_groupe: 3, id_user_enseignant: 11 }];
    const { resultats } = await evaluerGrille(index, liste);
    expect(resultats).toEqual(liste.map((p) => evaluer(index, p)));
});
