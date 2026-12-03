# Session du 2026-11-29 · EP-18 copie saisie · `feat/ep18-copie-saisie`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | exception hors chantier (parcours sans appareil) |
| Dossier de travail | `..\travaux-planner\ep18-copie-saisie` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Écrire le plan court de l'étape 3 (copie saisie, migration 0090) et remplir la ligne « Validé » du plan d'ensemble. Aucun code métier.

## Plan

[docs/conception/qualite/ep18-copie-saisie.md](../conception/qualite/ep18-copie-saisie.md) · plan d'ensemble [ep18-sans-appareil.md](../conception/qualite/ep18-sans-appareil.md).

## Fait

- Plan court `ep18-copie-saisie.md` (migration 0090, fichiers, tests qui mordent, questions).
- Plan d'ensemble : Validé = questions 1, 3 et 4 visées le 2026-11-28 selon les propositions ; réponses 1, 3, 4 remplies.
- Proposition étape 5 : test terminal collectif **dans cette branche**, dernière livraison, sans migration.

## Vérifié

- Aucun code applicatif.
- Fichiers cités relus sur `origin/main` (`590fb724`) : `tentatives.js`, `sessions.js` (Studio), `studio.js` (`TentativeQuiz`), M-2a présente.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1–3 | voir le plan § 3 | | au chef |
| 4 | étape 5 dans cette branche | oui, test seul en fin de livraison | au chef |

## État laissé

- EP-18 copie saisie → plan écrit, en attente du visa du chef (migration)

## Reste à faire

1. Visa du chef sur le plan.
2. Code après « validé ».

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\ep18-copie-saisie" push -u origin feat/ep18-copie-saisie
```

## Prompt de reprise

```text
Tu reprends EP-18 copie saisie sur feat/ep18-copie-saisie,
dossier ..\travaux-planner\ep18-copie-saisie.
Lis AGENTS.md, le plan docs/conception/qualite/ep18-copie-saisie.md
et cette fiche. Fait : plan seul + Validé du plan d'ensemble.
Reste : code après visa du chef. Jamais de push ; pas de suivi.md.
```
