# Session du 3 décembre 2026 · MOT-14 · CX-12

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, étude demandée par le chef |
| Branche de lot | `etude/mot-14-marge` |
| Dossier de travail | `..\travaux-planner\mot-14-marge` |
| Base | `59c43bdd` |
| Dernier commit de code | `7f4b8eb2` |

## Plan

La [mission CX-12 validée](../../bench/tasks/TASK-CX-12-capacity-margin.md) applique le § 3.6 du contrat du banc. Le vérificateur a été écrit à partir de ce contrat. Le coordinateur a précisé le dénominateur du pourcentage, les critères d’évitabilité et l’ordre du relevé dans le contrat de la branche d’intégration.

## Fait

| Commit | Livraison |
|---|---|
| `5016764e` | Vérification de la limite dure, des trois paliers, du relevé de dépassement et de l’évitabilité. |
| `13a1b795` | Pourcentage avec un dénominateur minimal de 1 et prise en compte de la limite dure d’une salle de remplacement. |
| `42c18c1b` | Option `margin` hors laboratoires, famille `margin_only` avec témoin, compatibilité du renommage et des empreintes. |
| `7f4b8eb2` | Limite et pénalité dans CP-SAT, HiGHS, CBC et SCIP. La solution émise contient le relevé recalculé lorsqu’il y a dépassement. |

L’option reprend les champs de salle `tolerance` et `hard_cap`. Un plafond qui invaliderait le témoin déclenche une erreur explicite. La famille `margin_only` des scénarios synthétiques ajoute deux leçons dans le même créneau. Sans marge, elles ont une seule salle commune admissible. Avec la marge, une deuxième salle devient admissible. Le profil du supérieur privé accepte l’option `margin` sur son témoin existant.

## Vérifié

- Recette finale en deux processus Python successifs. Vérificateur, 52 tests et 1 862 sous-tests en 4,80 s. Générateur et adaptateurs, 167 tests et 54 sous-tests en 218,46 s. CBC émet deux avertissements de dépréciation de PuLP.
- Les deux exécutions groupées ont réussi 218 tests chacune. Seul le contrôle de vitesse de génération de Hypothesis a échoué. Le test de propriétés passe avec la même graine dans la suite séparée.

- Le vérificateur a passé 52 tests et 1 862 sous-tests dans sa recette d’étape, dont huit mutations ciblées.
- Sur les micro-cas, les quatre oracles natifs donnent les minima énumérés de 2, 12 et 42 aux trois paliers. Ils refusent deux affectations qui franchiraient le plafond, dont une au-dessous de la capacité nominale. Une salle libre exactement à la bonne taille donne `avoidable = 0` à l’optimum.
- Les trois paramètres de marge augmentés séparément font passer l’optimum énuméré et confirmé par CP-SAT de 11 à 8 dans le micro-cas métamorphique.
- Le témoin `margin_only` passe pour trois graines et sous permutation et renommage. Pour S1-easy, graine 1, il vaut C = 555, dont `s10_overcapacity = 2`, avec `avoidable = 0`. La même instance sans marge renvoie `INFEASIBLE` dans CP-SAT 9.15.6755, en 0,012 s de recherche et 3,939 s au total, un seul fil. Le relevé est dans `..\mot-14-codex-local\cx12\margin-only-infeasibility.json`.
- Dix empreintes historiques passent, ainsi que le contrôle agrégé des 18 scénarios nommés. Les coûts et compteurs souples historiques des 100 témoins S1-easy, graines 1 à 100, concordent avec l’exécution du code v1.1 à `59c43bdd`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 4 | La recette d’évitabilité porte-t-elle sur une salle libre à la bonne taille ? | La vérifier sur ce micro-cas. Avec 34 personnes et une salle libre de 150 places, `s08` vaut 11, alors que `s10` peut valoir 8 dans une salle de 30 places. L’optimum du contrat peut donc avoir `avoidable = 1`. | Soumise au coordinateur |

## État laissé

- CX-12 est livré au coordinateur pour intégration et confrontation avec le noyau et Timefold.
- Le verrou de l’index du dépôt partagé est en lecture seule. Les commits locaux sont dans `..\mot-14-codex-local\cx12\git` et exportés par bundle. La fusion à blanc sur `c9a56709` a passé sans conflit.

## Recette du coordinateur

Depuis le dossier `mot-14-banc-solveur`, importer le bundle de lot et rejouer la recette après intégration.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx12.bundle" refs/heads/etude/mot-14-marge
..\bench-venv\Scripts\python.exe -B -m pytest bench/verifier/tests -q
..\bench-venv\Scripts\python.exe -B -m pytest bench/generator/tests bench/adapters/tests -q
..\bench-venv\Scripts\python.exe -B -m bench.generator --spec S1-easy --variant margin_only --margin '{"tolerance":{"places":1}}' --seed 1 --out "..\mot-14-codex-local\cx12\recette-margin-only.json"
```

## Commandes pour le chef

Le chef publie la branche d’intégration depuis `mot-14-banc-solveur` après la recette du coordinateur.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

> Reprends MOT-14 CX-12 sur `etude/mot-14-banc-solveur`. Lis AGENTS.md, le contrat § 3.6, la mission CX-12 et cette fiche. Récupère le bundle CX-12, rejoue les tests et compare le vérificateur au noyau et à Timefold. Compare les solutions sur les mêmes profils et garde un seul calcul lourd à la fois. Vérifie la question 4 sur l’évitabilité avant de tirer une conclusion de produit. Le chef garde la publication.
