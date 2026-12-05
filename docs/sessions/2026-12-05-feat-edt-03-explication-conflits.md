# Session du 5 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-03-explication` |
| Dernier commit | Commit de cette fiche, après le plan `798ab97f` |

## Objectif de la session

Concevoir l'explication des refus et des conflits pour l'administration, d'après la mission `edt-03-plan` du canal direct.

## Plan

[EDT-03, explication des conflits et des refus](../conception/emploi-du-temps/edt-03-explication-conflits.md), soumis au chef. Aucune migration prévue.

## Fait

- `798ab97f` ajoute le plan seul. Il décrit 38 motifs FR et EN, leurs cibles, leurs preuves côté serveur et les solutions. Il prévoit les lectures dans Génération automatique et Conflits, les cas de reprise et la recette.
- Le plan prend `origin/main` à `0d06663a` pour base et lit E5 (#375) à `97eb9c2f`. L'étude 16 est référencée à `54ba0155` et l'étude 17 à `78821a22`, car ces documents ne figurent pas dans cette révision de `main`.
- Cette fiche porte le prompt de reprise. Le bundle livre les deux commits sous `refs/codex/edt-03`.

## Vérifié

178 lignes pour le plan, 38 codes distincts avec texte et solution en deux langues, 7 questions numérotées, 3 liens locaux valides et 1 exemple JSON analysé. `git diff --cached --check` a réussi sur le plan. Aucune suite produit exécutée pour cette livraison documentaire.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quels refus couvrir ? | Génération, conflits et refus de séance ou de report. | Au chef |
| 2 | Comment expliquer une cause non prouvée ? | Afficher le motif fixe et une piste de vérification. | Au chef |
| 3 | Comment appliquer la solution ? | Ouvrir l'écran de correction existant. | Au chef |
| 4 | Que faire des données historiques incomplètes ? | Donner le type et les cibles attestées, avec une action de vérification. | Au chef |
| 5 | Quelles possibilités sans réseau ? | Lire la page déjà chargée ou la liste imprimée, puis corriger au retour du réseau. | Au chef |
| 6 | Quels droits de lecture ? | Garder les deux écrans admin. Restreindre les données du report à celles que son auteur peut déjà lire. | Au chef |
| 7 | Quels chiffres pour la recette ? | Dix lignes par page. Écrans à 360 et 1 280 px. Mesurer le surcoût avant de fixer le budget du diagnostic. | Au chef |

## État laissé

- EDT-03 a un plan en attente de visa. La réalisation attend #375 et les réponses du chef.
- Le coordinateur vérifie le bundle, transmet les questions et met à jour le suivi. La recette de CX-29 et ses deux questions restent dans la mission précédente.

## Reste à faire, dans l'ordre

1. Obtenir le visa du chef et consigner ses réponses.
2. Après fusion de #375, comparer la réponse du solveur, les champs de la session et les chemins frontend au plan. Refaire valider le plan si le contrat diffère.
3. Écrire le catalogue et le contrat, mesurer le diagnostic, puis brancher les écrans et exécuter la recette du plan.

## Commandes pour le chef de projet

Une fois le plan relu, si le chef décide de publier la branche et d'ouvrir la PR, lancer ces commandes depuis le dépôt principal.

```powershell
git -C '..\travaux-planner\edt-03-explication' push -u origin feat/edt-03-explication-conflits
gh pr create --base main --head feat/edt-03-explication-conflits --title 'EDT-03 : explication des conflits et des refus' --fill
```

## Prompt de reprise

```text
Tu reprends EDT-03 dans le chantier Planification, sur feat/edt-03-explication-conflits,
dans ..\travaux-planner\edt-03-explication. Lis AGENTS.md, la boîte Codex, le plan
docs/conception/emploi-du-temps/edt-03-explication-conflits.md et cette fiche.
Le plan est au commit 798ab97f. Fais consigner les réponses et le visa du chef.
Après #375, compare le contrat livré à la conception, puis réalise et vérifie le plan validé.
Le coordinateur tient suivi.md et decisions.md. Dépose le rapport dans la boîte Codex.
```
