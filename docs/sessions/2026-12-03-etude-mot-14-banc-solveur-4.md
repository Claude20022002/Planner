# Session du 2026-12-03 (fin de matinée) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-3.md` |
| État | **en cours** : attend la fin d'`improve` (serveur) et de CX-16 (Codex) |

## Fait

| Objet | Où |
|---|---|
| Question A du chef : modèle mathématique (réponse : il était **partiel**) | `docs/MODELE_MATHEMATIQUE.md` |
| Question B : processus des établissements, questionnaire d'entretien (15 questions) | `docs/PROCESSUS_ETABLISSEMENTS_PRIVES.md` |
| Plan du calendrier du supérieur, 17 questions | `feat/mot-14-calendrier`, `docs/conception/moteur-planification/mot-14-calendrier-superieur.md` |
| Plan de déploiement et de saisie de la marge, 8 questions | `feat/mot-14-marge-deploiement`, même dossier |
| Défaut corrigé : le départ CP-SAT ignorait la marge et pouvait prouver l'infaisable à tort (six cas de test ajoutés, dont trois échouent sur l'ancienne règle) | `c90e03b5` |
| Graphe, DSatur, symétries, borne par décomposition, 6 tests | `bench/analysis/structure.py`, `results/audit/2026-12-03-structure-design.jsonl` |
| Campagne `improve` (CX-10, marge) prête, critères écrits avant la mesure | `REFERENCE_SOLVERS_STUDY.md` § 1 quater |
| Mission CX-13 (niveau moyen) envoyée à Codex | `bench/tasks/TASK-CX-13-medium-level.md` |

| Plans du calendrier et de la marge **validés** (chef, 11 h 05) ; 0099 et 0100 réservées | branches des plans, `coordination-2026-12-02` |
| Contrat **v1.3** (calendrier) et mission CX-15 écrite, pas encore envoyée | `bench/BENCHMARK_CONTRACT.md` § 3.7 |
| CX-13 reçue, recettée, fusionnée dans le banc ; CX-13b et CX-14 chez Codex | `bench/tasks/STATUS.md` |
| Questionnaire du supérieur privé (35 questions, script Google Forms, plan d'exploitation, guide d'entretien) | `etude/mot-14-enquete`, `docs/enquete/` |
| Prototype MiniZinc, adaptateur `proto`, fiches du modèle, matrice d'écarts | `proto/`, `docs/MODELE_FICHES.md`, `docs/MATRICE_ECARTS.md` |

| **Campagne `starts` finie, `confirm` lu : aucun des quatre critères d'échec atteint** | `REFERENCE_SOLVERS_STUDY.md` § 1 ter |
| CX-14 (borne, 45,0 % au lieu de 55,2 % dans le privé) et CX-15 (calendrier) reçues et fusionnées ; CX-16 (noyau à calendrier) chez Codex | `bench/tasks/STATUS.md` |
| Campagne `improve` lancée sur le serveur à 13 h 51 (408 calculs, 314 min estimées) | `~/planner-bench/etat/improve.log` |

## Mesuré

1. Borne par décomposition : écart médian au meilleur connu **30,7 %** sur 43 instances `design` (supérieur privé 55,2 %, ITC-2007 20,0 %, `comp11` 1,3 %).
2. DSatur avec salles : incomplet sur **26 instances sur 27** du supérieur privé ; le noyau place tout, 43 sur 43.
3. « CM avant TD » fait **57 à 59 %** du coût à 300 étudiants (deux relevés), salles **64 %** à 2 000 (un relevé).

## Consigné

Le 3 décembre à 10 h 34, cinq lignes de `confirm` sont apparues dans un `tail` du journal `starts.log` (217 à 221, `private-300-tight` et une `private-800-easy`, graine 301). La règle « noyau seul » et ses critères étaient commités avant (`767e5db1`) : rien ne change. Plus aucune lecture depuis.
La suite complète du banc : 350 tests verts avant le test ajouté ensuite ; les 18 tests du départ CP-SAT et les 6 de `structure` rejoués après.
