# Session du 3 décembre 2026 · MOT-14 · CX-08

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, étude demandée par le chef |
| Branche | `etude/mot-14-adaptateurs` |
| Dossier de travail isolé | `..\travaux-planner\mot-14-codex-local\cx08\work` |
| Dernier commit de code | `453447bf` |

## Objectif et plan

Ajouter SCIP sur le modèle MILP existant et comparer quatre oracles sur les quatre cellules de développement précisées par le coordinateur. La base d’intégration du banc `af2bb19e` a été fusionnée par avance rapide depuis `57950f58`. [Contrat du banc](../../bench/BENCHMARK_CONTRACT.md)

## Fait

- `ccd1429e` branche SCIP sur le processus supervisé et transpose le modèle commun en conservant la constante de l’objectif. HiGHS et CBC réservent du temps à la publication du résultat. CBC conserve la borne de son journal même sans témoin si le processus la publie.
- `453447bf` calcule une borne par relaxation des choix, réutilise les lignes et les coûts de la matrice et enregistre séparément sa provenance.

## Vérifié

21 tests et 10 sous-tests réussis. Le test commun vérifie SCIP sur cinq problèmes énumérés, puis sur le S1 réduit avec démarrage à chaud. Les régressions contrôlent la borne CBC sans témoin et la validité de la relaxation par rapport aux optima énumérés. Le seul test exclu exécute CP-SAT à huit fils. Les deux avertissements sont des dépréciations PuLP.

Les 16 rapports ont une borne retenue dont 11 avec une borne native publiée. CBC n’a pas publié de borne native sur S2-easy, comp05 et comp11, et SCIP n’en a pas publié sur comp05 ni comp11. La borne native 0 de HiGHS sur comp05 est aussi renforcée par la relaxation. Les meilleures bornes par instance sont 18, 54, 426 et 734 dans l’ordre du tableau. Aucun des quatre solveurs n’a livré de témoin universitaire dans cette campagne.

[Mesures par cellule et preuve de la borne](../../bench/adapters/scip/COMPARAISON.md)

## État laissé

CX-08 est livré pour relecture. Le bac à sable protège l’index du dépôt partagé. Les commits et le bundle ont été créés dans le dépôt local isolé, avec `af2bb19e` comme prérequis. Le coordinateur peut importer le bundle depuis le dossier d’intégration et relancer la comparaison.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx08.bundle" refs/heads/etude/mot-14-adaptateurs
..\bench-venv\Scripts\python.exe -Bm pytest bench/adapters -q --deselect 'bench/adapters/tests/test_adapters.py::EngineTests::test_cpsat'
..\bench-venv\Scripts\python.exe -Bm pytest 'bench/adapters/tests/test_adapters.py::EngineTests::test_cpsat_infeasible' -q
```

Le chef publie la branche d’intégration après recette et relecture.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

Reprends MOT-14 après CX-08 et CX-09 sur la branche d’intégration du banc. Lis AGENTS.md, le contrat, l’étude des solveurs et les deux fiches de session. Importe les bundles, relance les contrôles et vérifie la provenance de chaque borne. Pour la campagne, conserve le profil core, un seul fil et les seules instances CB-CTT impaires de développement. Fais valider la suite du programme avant un choix d’intégration en production.
