# Session du 2026-11-29 · EP-18 Robot Route au tableau · `feat/ep18-robot-route-tableau`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | exception hors chantier (parcours sans appareil) |
| Dossier de travail | `..\travaux-planner\ep18-robot-route-tableau` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Écrire le plan court de l'étape 6 (Robot Route au tableau, résultat de classe). Aucun code métier.

## Plan

[docs/conception/qualite/ep18-robot-route-tableau.md](../conception/qualite/ep18-robot-route-tableau.md)

## Fait

- Plan court : `modes` collectif sur Robot Route seulement ; pas de `JeuProgression` individuelle.
- Migration : **proposition aucune** (réutiliser `commandes` + `reussi`) ; sinon demander 0092 au coordinateur.

## Vérifié

- Relu `sessions.js` (jeux), `simulations.js`, `robot-route.js`, `modesDuJeu` sur `origin/main`.

## Questions

Voir le plan § 3 (migration oui/non, propositions élèves, historique) : au chef.

## État laissé

- EP-18 Robot Route tableau → plan écrit, en attente du visa du chef

## Reste à faire

1. Visa du chef (surtout la question migration).
2. Code après « validé ».

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\ep18-robot-route-tableau" push -u origin feat/ep18-robot-route-tableau
```

## Prompt de reprise

```text
Tu reprends EP-18 Robot Route au tableau sur feat/ep18-robot-route-tableau,
dossier ..\travaux-planner\ep18-robot-route-tableau.
Lis le plan docs/conception/qualite/ep18-robot-route-tableau.md et cette fiche.
Fait : plan seul. Reste : code après visa. Jamais de push ; pas de suivi.md.
```
