# Session du 2026-12-03 · MOT-14 · `etude/mot-14-tableau`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | MOT · hors chantier (demande directe du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-tableau` |
| Dernier commit | *(ce commit de correctifs)* |

## Objectif de la session

Correctifs CU-01 après relecture coordinateur (message 2026-12-03 00:35).

## Plan

Consigne boîte + [TASK-CU-01](../../bench/tasks/TASK-CU-01-dashboard.md).

## Fait

- Merge `etude/mot-14-banc-solveur` (fast-forward).
- Largeur 390 : `overflow-x: clip`, test `largeur.test.js`.
- Tableaux de secours en `<details>` + pagination 25.
- Bandes gap chef (0–1 / 1–3 / 3–5 / 5–10 / >10) ; vue gap = médiane + bande vs **n** (log).
- `summary.js` gitignoré ; `data/resume.js` court (~33 Ko) commité ; `--fictif` pour 10k.
- Solveurs réels ; porte **NON FIABLE** si `invalid_runs > 0` ; critères note lus du résumé (poids 20/25/20/15/10/10).
- `donnees-factices.mjs` ≤ 300 lignes.

## Vérifié

- `node --test dashboard/tests/*.test.js` → **21 pass / 0 fail**.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Capture sombre 390 « deux fois la page » | Probable artefact **fullPage** Playwright + ancienne page trop haute (200 lignes ouvertes). Après repli des tableaux, une seule page ; à re-capturer. | proposée |

## État laissé

- CU-01 correctifs commités localement.
- CU-02 méthodologie : toujours en attente du gel `PROTOCOL.md`.

## Reste à faire

1. CU-02 après gel protocole.
2. Re-captures 390 après push éventuel du chef.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\mot-14-tableau" push
```

## Prompt de reprise

```text
Tu reprends MOT-14 tableau sur etude/mot-14-tableau.
CU-01 corrigé (relecture 3 déc.). CU-02 attend PROTOCOL.md figé.
Lis cette fiche et bench/tasks/TASK-CU-02-methodology.md quand autorisé.
Pas de git push.
```
