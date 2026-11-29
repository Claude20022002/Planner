# Session du 2026-11-29 · EP-18 sondage papier · `feat/ep18-sondage-papier`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | exception hors chantier (parcours sans appareil) |
| Dossier de travail | `..\travaux-planner\ep18-sondage-papier` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Écrire le plan court de l'étape 4 (dépouillement papier, migration 0091). Aucun code métier.

## Plan

[docs/conception/qualite/ep18-sondage-papier.md](../conception/qualite/ep18-sondage-papier.md)

## Fait

- Plan court : colonne `papier`, remplacement des nombres, total ≤ effectif, aucun nom.

## Vérifié

- Relu `SondageChoix.js`, `sondages.js` (`vueEnseignant`, `repondre`) sur `origin/main`.

## Questions

Voir le plan § 3 (remplacement, seuil S-7, sondage ouvert, effectif) : au chef.

## État laissé

- EP-18 sondage papier → plan écrit, en attente du visa du chef (migration)

## Reste à faire

1. Visa du chef.
2. Code après « validé ».

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\ep18-sondage-papier" push -u origin feat/ep18-sondage-papier
```

## Prompt de reprise

```text
Tu reprends EP-18 sondage papier sur feat/ep18-sondage-papier,
dossier ..\travaux-planner\ep18-sondage-papier.
Lis le plan docs/conception/qualite/ep18-sondage-papier.md et cette fiche.
Fait : plan seul. Reste : code après visa. Jamais de push ; pas de suivi.md.
```
