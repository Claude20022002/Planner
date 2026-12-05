# Session du 2026-12-02 · MOT-14 · `fix/mot-14-score-stable`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), agent principal de MOT-14 |
| Chantier | MOT, hors chantier (demande directe du chef, 2 déc. ; correctif mesuré sur une branche dédiée) |
| Dossier de travail | `..\travaux-planner\mot-14-score-stable` |

## Défaut

`trajetsTropCourts` (règle dure « Temps de trajet entre campus ») et `changementsDeSalle` (règle souple) trient la journée par heure de début seulement. Deux leçons qui commencent ensemble restent dans l'ordre de leurs déplacements : le score dépend de l'historique. Timefold le détecte en fin de phase (`PHASE_ASSERT`) et arrête le calcul : « Solver corruption was detected ». La génération échoue côté Planner (`ECHEC`).

## Correctif

Ordre total `Lecon.ORDRE_DE_LA_JOURNEE` : début, fin, identifiant. Aucune règle ni aucun poids ne change ; pour une solution sans conflit, le score est le même qu'avant.

## Vérifié

- 60 tests Java, 0 échec ; sans le départage, les deux tests d'`OrdreDeLaJourneeTest` échouent.
- Mesures avant et après : `docs/SOLVER_AUDIT.md`, constat C1 (branche `etude/mot-14-banc-solveur`).

## Reste à faire

Relecture, puis push et PR par le chef. Mise en production : nouvelle image du solveur.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-score-stable" push -u origin fix/mot-14-score-stable
gh pr create --base main --head fix/mot-14-score-stable --title "MOT-14 : score du solveur indépendant de l'ordre des leçons" --fill
```

## Prompt de reprise

```text
Reprends fix/mot-14-score-stable dans ..\travaux-planner\mot-14-score-stable : lis cette fiche et docs/SOLVER_AUDIT.md (C1). Ne change rien d'autre dans solver/.
```
