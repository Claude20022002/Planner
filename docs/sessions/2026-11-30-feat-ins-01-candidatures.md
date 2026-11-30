# Session du 2026-11-30 · INS-01 · `feat/ins-01-candidatures`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | INS (hors chantier : conception seule, exception du chef) |
| Dossier de travail | `..\travaux-planner\ins-01-candidatures` |
| Dernier commit | *(après commit)* |

## Objectif de la session

Plan de conception INS-01 (formulaire public, pièces, suivi, liste d'attente), après DOC-01.

## Plan

[docs/conception/admissions/ins-01-candidatures.md](../conception/admissions/ins-01-candidatures.md) — en attente de relecture coordinateur puis visa du chef.

## Fait

- Worktree créé depuis `origin/main` (`a93d8bd5`).
- Lecture : module INS, import étudiants, décision 8 nov., COU-02 / MinIO / `fichiers.js`, routes publiques, absence totale de code candidature.
- Plan L découpé en 3 lots ; 19 questions (dont lever VSC-02, pièces 5 Mo, acceptation sans ressaisie).

## Vérifié

Conception seule.

## Questions

§ 3 (bloquantes 1–3, 5–9, 11, 14, 16, 19).

## État laissé

- INS-01 → conception (plan écrit, visa)
- Suite mission : FIN-01 après relecture INS-01

## Reste à faire, dans l'ordre

1. Relecture coordinateur.
2. Visa du chef.
3. Lots a→c après visa ; puis FIN-01.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\ins-01-candidatures" push -u origin feat/ins-01-candidatures
gh pr create --base main --head feat/ins-01-candidatures --title "INS-01 : plan du formulaire public de candidature" --fill
```

## Prompt de reprise

```text
Tu reprends INS-01 sur feat/ins-01-candidatures,
dossier ..\travaux-planner\ins-01-candidatures.
Plan : docs/conception/admissions/ins-01-candidatures.md (3 lots).
Reste : relecture coordinateur, visa chef, puis code ; ensuite FIN-01.
Pas de code avant visa ; suivi.md non modifié ; jamais de git push.
```
