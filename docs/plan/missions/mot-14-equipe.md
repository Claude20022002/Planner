# Mission d'équipe · MOT-14 · Audit et banc d'essai du solveur

| | |
|---|---|
| État | ouverte |
| Demande | chef, 2 décembre 2026 (prompt « Audit scientifique et benchmark du solveur de planification ») : mesure de la rapidité, de la précision, de la complexité, de la stabilité et de la qualité de décision |
| Module et chantier | [MOT](../modules/MOT-moteur.md) · **hors chantier**, demande directe du chef |
| Plan | le prompt du chef ; contrat : [BENCHMARK_CONTRACT.md](../../../bench/BENCHMARK_CONTRACT.md) ; protocole figé avant les campagnes : `docs/PROTOCOL.md` |
| Intégrateur | agent principal (coordinateur), branche `etude/mot-14-banc-solveur`, dossier `..\travaux-planner\mot-14-banc-solveur` |

## Lots et propriétaires

| Lot | Agent | Branche et dossier | Fichiers | Fiche |
|---|---|---|---|---|
| CX-01 générateur | Codex | `etude/mot-14-generateur`, `mot-14-generateur` | `bench/generator/` | [tâche](../../../bench/tasks/TASK-CX-01-generator.md) |
| CX-02 vérificateur | Codex | `etude/mot-14-verificateur`, `mot-14-verificateur` | `bench/verifier/` | [tâche](../../../bench/tasks/TASK-CX-02-verifier.md) |
| CX-03 adaptateurs | Codex | `etude/mot-14-adaptateurs`, `mot-14-adaptateurs` | `bench/adapters/` sauf `timefold/` | [tâche](../../../bench/tasks/TASK-CX-03-adapters.md) |
| CU-01, CU-02 tableau | agent de Cursor | `etude/mot-14-tableau`, `mot-14-tableau` | `dashboard/` | [CU-01](../../../bench/tasks/TASK-CU-01-dashboard.md), [CU-02](../../../bench/tasks/TASK-CU-02-methodology.md) |
| audit, exécuteur, analyse, rapport | agent principal | branche d'intégration | le reste (contrat, § 1) | prompt du chef |

## Rendez-vous

| | Quoi |
|---|---|
| R0 | contrat, schémas, tâches et branches posés (ce commit) |
| R1 | CX-01 et CX-02 rendus, tests relancés par l'agent principal, vérificateur confronté au score natif |
| R2 | CX-03 rendu ; oracles d'accord sur S1 ; profil de complexité ; **gel du protocole** |
| R3 | pilote (3 graines), puis campagnes complètes |
| R4 | CU-01 et CU-02 avec les vraies données ; rapport |

## Règles

`solver/`, `backend/` et `frontend/` ne changent pas pendant l'audit. `results/` est en ajout seul. Personne ne pousse. Données synthétiques seulement.
La publication du tableau de bord sur le site est une décision du chef, après le rapport.
