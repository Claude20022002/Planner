# Session du 2026-11-29 · EP-18 Robot Route tableau · `feat/ep18-robot-route-tableau`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | exception hors chantier (parcours sans appareil) |
| Dossier de travail | `..\travaux-planner\ep18-robot-route-tableau` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Coder Robot Route au tableau (résultat de classe, sans migration) après le visa du chef ; puis corriger le refus élève (rejoindre / proposer) et masquer le code d'accès.

## Plan

[docs/conception/qualite/ep18-robot-route-tableau.md](../conception/qualite/ep18-robot-route-tableau.md) · validé le 2026-11-29 (sans migration ; 0093 si champ dédié plus tard).

## Fait

- Validé + réponses § 3.
- `modes: collectif` sur robot-route ; `jouerProgrammeClasse` ; UI `TableauRobot` ; tests.
- **Correction (30 nov.)** : `rejoindreSession` et `proposer` refusent une simulation collective (409, message tableau) ; `SessionJeu` n'affiche plus `CodeAcces` pour Robot Route collectif ; ligne JEU ; deux tests d'intégration dans le bloc EP-18.

## Vérifié

- Unitaire `ep18RobotRoute` : 1/1.
- Unitaires `simulationSession` : 19/19.
- Intégration `sessionsJeu` : 10/10 (dont 3 EP-18 : programme classe, rejoindre 409, proposer 409).
- `verifier-neutre` : OK.

## Questions

Aucune.

## État laissé

- EP-18 Robot Route → code + correctif tableau-only, prêt pour relecture / PR

## Reste à faire

1. Push et PR par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\ep18-robot-route-tableau" push -u origin feat/ep18-robot-route-tableau
gh pr create --base main --head feat/ep18-robot-route-tableau --title "EP-18 : Robot Route au tableau (résultat de classe)" --fill
```

## Prompt de reprise

```text
Tu reprends EP-18 Robot Route sur feat/ep18-robot-route-tableau,
dossier ..\travaux-planner\ep18-robot-route-tableau.
Fait : Validé + code + correctif 409 rejoindre/proposer + sans CodeAcces. Jamais de push ; pas de suivi.md.
```
