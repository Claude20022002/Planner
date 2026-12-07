# Session du 2026-12-05 · MOT-14 E5 / CX-28 · `feat/mot-14-node`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-node` |
| Base E4 | `89c08bb5` |
| Commit E5 | `fcd82f84` |

## Objectif et plan

E5 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md`, sur `etude/mot-14-integration-noyau`, validé par le chef le 4 décembre. Mission `bench/tasks/TASK-CX-28-node.md` à `8d118aa3`, complétée par la consigne du coordinateur sur `config.calcul`.

## Fait

- `config.moteur: "timefold"` reste le repère de suivi d’une génération automatique, qu’elle ait été calculée par Timefold ou par le noyau. `config.calcul` reprend la provenance du résultat. Une réponse de l’ancien service est attribuée à Timefold.
- Le rapport nomme le moteur et donne la raison du relais quand elle est fournie. Il liste les conflits des séances existantes et les séances manquantes de la semaine type. Le placement des séances trouvées suit le circuit de brouillon et de publication en vigueur.
- Les deux suites d’intégration utilisent la simulation HTTP en CI et peuvent appeler le service Java en fixant `SOLVER_MOTEUR_TEST` à `timefold` ou `noyau`. Le cas partiel du noyau vérifie qu’un CM est créé en brouillon tandis que le TP manquant est signalé.

## Écarts

- `gen.intro` (fr.js et en.js) reprend le texte de `89c08bb5` : Timefold reste le moteur par défaut, et les captures ainsi que les vidéos du site montrent encore « Le service Timefold calcule… ». Le texte neutre reviendra avec l’activation du noyau, en même temps que la boucle VIT-25 refaite.

## Vérifié

- Backend, rapport de génération : **8/8** tests, dont quatre cas E5. Suite backend complète : **691 tests réussis** dans **57 suites**. La suite `bibliothequeStockage.test.js` ne charge pas, faute de `@aws-sdk/client-s3` dans les dépendances locales.
- Frontend : **239/239** tests unitaires. Lint ciblé sur **8 fichiers backend** et **3 frontend**, zéro erreur et zéro avertissement. Jest repère les **2 fichiers** d’intégration. Playwright repère **1 parcours** de génération.
- Le rapport de boîte contient les commandes de recette pour MySQL, le service Java et Playwright. Le défaut Timefold avec `SOLVER_MOTEUR` absent doit être confirmé par cette recette, avant toute publication.

## État laissé

E5 livrée pour recette. Le bundle `2026-12-05-cx-28-e5.bundle` expose `refs/codex/cx-28` sur la base `89c08bb5`. Les commits ont été créés dans une copie Git isolée. Le dossier de travail reste à la base E4 avec les fichiers E5 modifiés.

## Reste à faire

1. Le coordinateur importe le bundle et exécute la recette avec Timefold par défaut, puis avec le noyau. Une régression de comportement sans réglage ou un parcours rouge arrête la livraison.
2. Le chef publie E5 après recette et ouvre la PR vers `feat/mot-14-moteur` si E4 est encore ouverte, ou vers `main` si E4 est fusionnée.

## Commandes pour le chef de projet

Après import du bundle, avec `feat/mot-14-node` à la tête livrée et la recette verte, depuis le dossier de livraison :

```powershell
git push -u origin feat/mot-14-node
gh pr create --base feat/mot-14-moteur --head feat/mot-14-node --title "MOT-14 E5 · Rapport de génération" --fill
```

Si E4 est déjà fusionnée, utiliser `--base main`.

## Prompt de reprise

```text
Tu reprends MOT-14 E5 / CX-28 sur feat/mot-14-node, base 89c08bb5.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, cette fiche,
le plan mot-14-integration-noyau et bench/tasks/TASK-CX-28-node.md.
Importe refs/codex/cx-28 depuis le bundle indiqué dans la boîte Codex.
Exécute les deux suites MySQL et le parcours de génération avec Timefold
sans SOLVER_MOTEUR, puis avec SOLVER_MOTEUR=noyau, selon le rapport.
Arrête la livraison si le défaut change de comportement ou si un parcours
échoue. Les graines 301 à 303 et ITC-2007 paires restent scellées.
Le chef publie la branche et ouvre la PR après la recette.
```
