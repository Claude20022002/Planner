# Session du 2 décembre 2026 · MOT-14 · etude/mot-14-adaptateurs

| | |
|---|---|
| Fait par | Codex |
| Mission | CX-03, R2 · demande directe du chef, hors chantier |
| Dossier | `..\travaux-planner\mot-14-adaptateurs` |
| Dernier commit de code | `6989457b` |

## Objectif et plan

[Mission d'équipe](../plan/missions/mot-14-equipe.md), [contrat](../../bench/BENCHMARK_CONTRACT.md) et [tâche CX-03](../../bench/tasks/TASK-CX-03-adapters.md). Fusions locales `37b08f13` (CX-01) et `c728d0db` (CX-02) avant l’écriture des adaptateurs.

## Fait et vérifié

- `6989457b` ajoute la matrice creuse, les trois adaptateurs, l’arrêt externe, les mesures et le rapport validé au schéma.
- Pytest donne 11 réussites et 10 sous-tests pour CX-03. Les trois oracles prouvent les optima 0, 20, 20, 27 et 1 sur les cinq cas énumérés en core. CP-SAT prouve également les valeurs 0, 20, 20, 29 et 1 en full. Sur S1 réduit à trois leçons, les trois prouvent C = 0, avec une solution passée en indice.
- Les quatre cas S1 infaisables sont reconnus. L’absence de salle et l’enseignant bloqué sont prouvés par absence de candidat. Les deux autres ont une preuve CP-SAT. Le test d’arrêt d’un calcul bloqué rend la main dans le délai demandé.
- La suite intégrée CX-01 et CX-02, relancée après le retour de l’accès aux dépendances, donne 20 tests et 1 906 sous-tests réussis. Les 36 témoins de CX-01 passent avec CX-02.

## Essais à 60 secondes

Graine 1, un fil, profil core. Un lancement par cellule. Temps total et verdict.

| Scénario | CP-SAT | HiGHS | CBC |
|---|---|---|---|
| S1-easy | 60,052 s, délai atteint | 60,040 s, délai atteint | 43,002 s, faisable, C = 337, borne 17 |
| S2-easy | 60,044 s, délai atteint | 60,085 s, délai atteint | 60,068 s, délai atteint |
| S3-easy | 60,041 s, délai atteint | 60,066 s, délai atteint | 60,075 s, délai atteint |

## État laissé et questions

CX-03 livré pour relecture R2. CBC a livré le seul témoin vérifié sur les trois tailles entières pendant ces essais. CP-SAT conserve les améliorations vérifiées reçues par rappel. HiGHS et CBC rendent les solutions disponibles à leur retour. Les questions de sémantique du rapport CX-02 restent pour la confrontation native.

L’index partagé refuse l’écriture. Le bundle `boites\codex\sortie\2026-12-02-mot-14-adaptateurs.bundle` contient les commits des trois lots et requiert R0 `aaf8f58b`. Le coordinateur l’importe dans l’intégration et tient l’état MOT. Le chef décide de la publication après relecture.

```powershell
git -C "..\travaux-planner\mot-14-banc-solveur" fetch "..\boites\codex\sortie\2026-12-02-mot-14-adaptateurs.bundle" refs/heads/etude/mot-14-adaptateurs
```

## Prompt de reprise

Reprends R2 de MOT-14 dans `..\travaux-planner\mot-14-banc-solveur`. Lis les règles, la mission d’équipe, le contrat et les trois rapports Codex. Importe le bundle CX-03, relance les tests du banc et confronte CX-02 au score natif. Confirme les règles des cas ambigus et les limites de temps avant de figer le protocole.
