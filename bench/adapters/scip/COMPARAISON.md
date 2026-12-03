# MOT-14 · Comparaison HiGHS, CBC, SCIP et CP-SAT

Campagne de développement sur poste partagé, en série. Chaque solveur part sans indice, avec le profil core, la graine 1, un fil et une limite externe de 60 s. Le temps total inclut l’arrêt et la vérification. Versions observées dans les rapports exploitables de chaque solveur · HiGHS 1.16.1, CBC 2.10.3, SCIP 10.0.2 via PySCIPOpt 6.3.0 et OR-Tools CP-SAT 9.15.6755. Les deux instances CB-CTT utilisées sont impaires.

| Instance | Solveur | Statut | C vérifié | B native | B retenue | Source de B retenue | Temps total (s) |
|---|---|---|---:|---:|---:|---|---:|
| S1-easy | HiGHS | `feasible` | 266 | 18 | 18 | Solveur | 59,28 |
| S1-easy | CBC | `feasible` | 322 | 17 | 17 | Solveur | 42,08 |
| S1-easy | SCIP | `feasible` | 506 | 18 | 18 | Solveur | 60,08 |
| S1-easy | CP-SAT | `feasible` | 142 | 18 | 18 | Solveur | 59,24 |
| S2-easy | HiGHS | `unknown` | — | 54 | 54 | Solveur | 59,55 |
| S2-easy | CBC | `timeout` | — | — | 0 | Relaxation | 60,06 |
| S2-easy | SCIP | `feasible` | 494 | 53 | 53 | Solveur | 59,27 |
| S2-easy | CP-SAT | `feasible` | 300 | 53 | 53 | Solveur | 59,28 |
| comp05 | HiGHS | `unknown` | — | 0 | 426 | Relaxation | 59,30 |
| comp05 | CBC | `timeout` | — | — | 426 | Relaxation | 60,02 |
| comp05 | SCIP | `unknown` | — | — | 426 | Relaxation | 59,58 |
| comp05 | CP-SAT | `unknown` | — | 426 | 426 | Solveur | 59,39 |
| comp11 | HiGHS | `unknown` | — | 734 | 734 | Solveur | 59,40 |
| comp11 | CBC | `timeout` | — | — | 134 | Relaxation | 60,06 |
| comp11 | SCIP | `timeout` | — | — | 134 | Relaxation | 60,03 |
| comp11 | CP-SAT | `unknown` | — | 734 | 734 | Solveur | 59,64 |

La relaxation choisit séparément la colonne admissible la moins coûteuse de chaque leçon. Dans toute solution, les lignes d’affectation sélectionnent exactement une telle colonne par leçon. Pour une variable auxiliaire de coefficient a et de borne supérieure u, sa contribution est au moins min(0, a × u). La somme de ces minima et de la constante de l’objectif est une borne, également minorée par la borne contractuelle 0 au sens où on conserve la plus forte des deux. La relaxation vaut 0 sur S1-easy et S2-easy, 426 sur comp05 et 134 sur comp11. Le script retient la meilleure borne entre celle du solveur et celle de la relaxation.

Les 16 rapports ont une borne retenue dont 11 avec une borne native publiée. CBC n’a pas publié de borne native sur S2-easy, comp05 et comp11, et SCIP n’en a pas publié sur comp05 ni comp11. La borne native 0 de HiGHS sur comp05 est aussi renforcée par la relaxation. Les meilleures bornes par instance sont 18, 54, 426 et 734 dans l’ordre du tableau. Aucun des quatre solveurs n’a livré de témoin universitaire dans cette campagne.

## Rejouer

Depuis le dossier du banc, avec le venv du banc et PySCIPOpt 6.3.0 installé, lancer les quatre cellules puis consulter le fichier JSONL. Les instances CB-CTT restent hors du dépôt.

```powershell
New-Item -ItemType Directory -Force -Path 'bench/.local/cx08' | Out-Null
..\bench-venv\Scripts\python.exe -B -m bench.adapters.scip.comparer --cbctt '..\instances-publiques\cbctt' --sortie 'bench/.local/cx08/compares.jsonl'
```

Référence du coût et des statuts. [Contrat du banc v1.1](../../BENCHMARK_CONTRACT.md)
