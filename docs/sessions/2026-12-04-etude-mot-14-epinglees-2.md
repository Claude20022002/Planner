# Session du 2026-12-04 · MOT-14 / CX-21b · `etude/mot-14-epinglees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, étude du banc demandée par le chef |
| Dossier de travail | `..\travaux-planner\mot-14-epinglees` |
| Commit du lot | `2c9a5f4b` sur `5257402a` |

## Objectif et plan

Après la recette de CX-21, appliquer Q37 au vérificateur avant CX-22. La décision du chef est inscrite au § 3.8 du [contrat](../../bench/BENCHMARK_CONTRACT.md) depuis `7b8fe23d`. La [mission](../../bench/tasks/TASK-CX-21b-placed-share.md) demande aussi trois épreuves de régression pour les adaptateurs.

## Fait

- `verify` rend `placed_share` en minutes nominales entières. `compare_partials(a, b)` reçoit deux couples `(instance, solution)` et renvoie `1` si `a` gagne, `-1` si `b` gagne, `0` à égalité. Il juge D4, D3, puis le coût `C` sur les seules leçons placées. Le coût est évalué sur ce sous-ensemble lorsque les deux parts sont à égalité.
- Les adaptateurs transmettent `placed_share` dans `run_record` lorsqu’ils disposent d’un rapport du vérificateur. Les trois épreuves figent le refus d’une occupation au format historique et celui d’un trajet hérité après calcul, dans `reconcile` et dans le juge Timefold.
- Le test d’empreintes du générateur exclut `placed_share` de la comparaison avec les anciens rapports. Les empreintes attendues sont conservées.
- L’index Git partagé refuse la création d’`index.lock`. Les commits sont livrés dans `boites/codex/sortie/2026-12-04-cx-21b-part-placee.bundle`, avec `5257402a` comme prérequis.

## Vérifié

- `..\bench-venv\Scripts\python.exe -B -m pytest -p no:cacheprovider -q bench/verifier` → **137 tests et 1 862 sous-tests réussis**.
- Même commande pour `bench/adapters bench/generator` → **271 tests et 54 sous-tests réussis**, deux avertissements de dépréciation PuLP. Le premier passage groupé a échoué sur le contrôle de lenteur d’Hypothesis. Le vérificateur a passé ce contrôle au relancement.
- **8 mutants détectés sur 8**. Cinq sur les parts placées et trois sur les refus des adaptateurs.
- **651 rapports** identiques à ceux de `5257402a`, octet pour octet après tri des clés et retrait de `placed_share`. Le corpus comprend 132 scénarios nommés, 12 calendriers, 10 variantes, 400 cas bruités, 27 cas synthétiques du supérieur privé et 70 variantes à épinglées. Graines 1 à 99.

## Questions au coordinateur

1. Le contrat prend un minimum sur les créneaux pour fixer `d(l)`. Une entrée historique peut avoir une grille vide. Proposition à confirmer pour ce cas accepté par le vérificateur : publier `[0, 0]` et lever `InputError` si le comparateur reçoit ce partiel, faute de durée nominale. Cette représentation est couverte par un test.
2. R10b § 4 sur `origin/etude/mot-14-recherche` consigne Q39. Le § 3.8 de cette branche porte encore la règle antérieure pour `EN_MEME_TEMPS`. Proposition : aligner le contrat et consigner la mission de mise à jour du vérificateur avant la recette croisée de CX-22.

## État laissé

CX-21b livré pour recette. Le coordinateur importe les commits, rejoue les tests et règle les deux points ci-dessus avant la recette d’E1. Le chef valide E1 après CX-22 et la recette d’intégration.

## Commandes pour le chef de projet

Après recette et intégration d’E1, depuis `travaux-planner` :

```powershell
git -C mot-14-banc-solveur push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : banc du solveur" --fill
```

## Prompt de reprise

```text
Tu reprends MOT-14 / E1 dans ..\travaux-planner\mot-14-epinglees.
Lis AGENTS.md, cette fiche et le contrat § 3.8, puis vérifie le bundle CX-21b
dans boites/codex/sortie. Intègre ses deux commits après 5257402a.
Rejoue pytest sur bench/verifier, bench/adapters et bench/generator.
Relis le cas de la grille vide et aligne Q39 avant la recette croisée de CX-22.
Puis reprends la mission CX-22 et la recette E1. Garde les graines 301 à 303 et les ITC pairs scellés.
```
