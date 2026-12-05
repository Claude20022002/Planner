# Session du 2026-12-05 · CX-30 · `etude/mot-14-cpsat-declarees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, contribution à MOT-16a E3-3 |
| Dossier de travail | `..\travaux-planner\mot-14-cpsat-declarees` |
| Commit du plan | `f15b1f89` |

## Objectif de la session

Proposer une formulation exacte des contraintes déclarées requises par le benchmark public. Livrer le plan au coordinateur puis attendre son visa.

## Fait

- [Plan CX-30](../../bench/tasks/CX-30-PLAN.md), 83 lignes. Le plan décrit sept formulations, les refus motivés, la recette par le vérificateur et trois mesures locales appariées.
- Les contraintes nommées peuvent invalider le départage symétrique actuel. La complexité commune emprunte encore le modèle MILP. Le plan traite ces deux points et la recherche préliminaire de témoin.
- Plan commité seul, puis fiche de session. Le bac à sable bloque l’index du worktree partagé. Les commits sont dans un dépôt Git local isolé, avec la base `808a4e04` et la même branche, pour livraison via `refs/codex/cx-30`.

## Vérifié

Formulations relues face au contrat v1.4, au décompte du vérificateur et aux niveaux émis par le convertisseur XHSTT. Les trois cas proposés figurent dans le jeu de développement `design`. Le plan reste sous la limite de 120 lignes et `git diff --cached --check` passe. Les tests Python et mesures attendent le code.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Valider la couverture et les refus du premier lot ? | Sept formulations aux niveaux DUR et SOUPLE, refus motivés pour MOYEN, les cas de faute héritée précisés et les familles hors lot. | Au coordinateur |
| 2 | Valider les cas de mesure et les champs de complexité ? | S3-easy, S3-tight et S4-easy, graine 201. Publier la taille native dans la mesure locale et laisser les champs MILP communs nuls pour les instances déclarées. | Au coordinateur |

## État laissé

CX-30 · plan livré pour visa. Le code de CX-30 attend un second message. Le message du coordinateur signale que le plan EDT-01 a le visa du chef et que le code EDT-01 et EDT-03 attend la fusion de #375 et une consigne distincte.

## Commandes de relecture

Depuis un dossier de travail sous `travaux-planner` disposant de la base `808a4e04` :

```powershell
git bundle verify '..\boites\codex\sortie\2026-12-05-cx-30-plan.bundle'
git fetch '..\boites\codex\sortie\2026-12-05-cx-30-plan.bundle' refs/codex/cx-30
git log --oneline 808a4e04..FETCH_HEAD
```

## Prompt de reprise

```text
Reprends CX-30 (CP-SAT et contraintes déclarées) sur etude/mot-14-cpsat-declarees,
dans ..\travaux-planner\mot-14-cpsat-declarees. Lis AGENTS.md, la boîte Codex,
bench/tasks/TASK-CX-30-cpsat-contraintes.md, bench/tasks/CX-30-PLAN.md et cette fiche.
Récupère les deux commits depuis le bundle 2026-12-05-cx-30-plan.bundle
(refs/codex/cx-30, base 808a4e04). Attends le visa et le périmètre de code dans le
second message. Suis le plan visé, rejoue la recette et les trois mesures locales,
puis livre un bundle et un rapport avec les chiffres et les écarts. Respecte le
périmètre de mission et laisse les graines 301 à 303 et les cas ITC-2007 pairs scellés.
```
