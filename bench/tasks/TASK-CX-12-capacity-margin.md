# TASK-CX-12 — Marge de capacité : vérificateur, générateur, oracles

| | |
|---|---|
| État | **validée** par le chef le 3 déc. ; à envoyer après CX-11 |
| Objectif | Tenir le contrat v1.2, § 3.6, de bout en bout dans le banc ; le noyau et Timefold suivent (agent principal) |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-marge`, `..\travaux-planner\mot-14-marge` (à créer depuis `etude/mot-14-banc-solveur`) |
| Fichiers permis | `bench/verifier/`, `bench/generator/`, `bench/adapters/` sauf `timefold/`, leurs tests, `docs/sessions/<fiche>` |
| Interdits | `solver/`, `backend/`, contrat et schémas |

Le noyau et Timefold sont faits par l'agent principal (`etude/mot-14-marge-noyau`, `etude/mot-14-marge-timefold`) : **ne pas les lire**, ni `bench/margin.py`. Le vérificateur s'écrit d'après le contrat
seul ; l'agent principal confronte ensuite les trois écritures. Le code `s10_overcapacity` va dans `soft` du rapport.

1. **Vérificateur** : `h04` sur `limite`, `s10_overcapacity`, `overcapacity` recalculée, `overcapacity_mismatch`, `o01_avoidable`. Un mutant par formule (borne, pentes, arrondis, `hard_cap < capacite`).
2. **Générateur** : option `margin` (défaut : aucune, **empreintes inchangées** sur dix instances) ; famille `margin_only`, faisable **seulement** grâce à la marge (témoin planté, et preuve CP-SAT que la même
   instance sans marge est infaisable) ; labos sans marge.
3. **CP-SAT, HiGHS, CBC, SCIP** : marge et pénalité convexe ; refus clair là où ce n'est pas fait.
4. **Tests** : oracle énuméré sur micro-cas ; métamorphique (marge plus grande, optimum jamais pire, trois paliers) ; salle suffisante libre → `avoidable = 0` à l'optimum ; plafond jamais franchi ; sans marge, coûts v1.1 identiques
   sur 100 solutions.

Bundle comme d'habitude, jamais de push.
