# Session du 2026-12-03 · MOT-14 · `etude/mot-14-ortools-java`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), agent principal de MOT-14 |
| Dossier de travail | `..\travaux-planner\mot-14-ortools` |
| Statut | **essai mesuré, jamais fusionné sans décision du chef** |

**Fait** : plan court (`640e2fdc`), `POST /timetables/preuve` (comptages, relaxation CP-SAT, explication), image glibc, mesures et conclusion (`449f50a6`) dans
[mot-14-essai-ortools.md](../conception/moteur-planification/mot-14-essai-ortools.md).

**Vérifié** : 68 tests Java (60 existants) dans le conteneur Maven ; sonde `bench/runner/proof_probe.py` (branche du banc) : 17 infaisables prouvés, aucune fausse preuve parmi les réponses rendues.

**Limites** : poste chargé ; contraintes déclarées ignorées ; `S6-tight` à deux campus fait tomber le service (mémoire native).

**Reste** : rien tant que le chef n'ouvre pas la suite. Si elle s'ouvre : porter `Comptages` et les raisons immédiates **sans** OR-Tools, et générer des infaisables que les comptages ne voient pas.

## Prompt de reprise

```text
Lis AGENTS.md puis docs/conception/moteur-planification/mot-14-essai-ortools.md (branche etude/mot-14-ortools-java, dossier ..\travaux-planner\mot-14-ortools).
L'essai est fini et n'est pas fusionné. Porte les comptages sans OR-Tools seulement si le chef l'a décidé (plan court d'abord).
```
