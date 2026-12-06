# Session du 2026-12-05 · MOT-14 / CX-26 · `feat/mot-14-traduction`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-traduction` |
| Base du produit | `0d06663a` |
| Commit de traduction | `d36b4387` |
| Correctif séparé du banc | `bebbd74e`, basé sur `d9d81502` |

## Objectif et plan

Étape E3 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md`, validé par le chef le 4 décembre sur `etude/mot-14-integration-noyau`, et mission `bench/tasks/TASK-CX-26-traduction.md` à `d9d81502`. La reprise complète le jeu déclaratif et met à l’épreuve les charges produites par `probleme.js` en E3b.

## Fait

- `Traduction` écrit le N1 hebdomadaire au profil `full` en mémoire. Le résultat expose les tables d’identifiants et se lit par le nouveau flux du noyau. Le raccordement au service est prévu à E4.
- Le test du solveur compare sept références écrites par `export.py`. Les captures `generation-01` et `generation-03` contiennent chacune une occupation épinglée. L’épreuve externe vérifie également les tables et les empreintes. Elle accepte un dossier d’entrées.
- Le correctif Python accepte les formes nulles de la tolérance des salles envoyées par le produit. La lecture du banc retire les bornes nulles de son index interne et garde la charge brute intacte. Le correctif se livre par un bundle distinct.

## Vérifié

- **56/56 N1** et tables d’identifiants concordants, dont **55 octet pour octet** et un après renumérotation canonique de `Salle.equipements` et `Lecon.equipementsRequis`. Les **18/18** captures brutes E3b concordent octet pour octet.
- **1 176/1 176 empreintes** concordantes dont **378/378** sur E3b. Sept stratégies, graines 1, 31 et 99, budget de 160 coups. Les quatre mutants de traduction ont été détectés.
- Les **252/252** empreintes historiques de CX-25 et les deux audits à trois lignes concordent avec la recette d’E2.
- **8/8** tests JUnit de traduction exécutés par un lanceur local après compilation avec `javac --release 21`. Maven et l’image du service attendent la recette du coordinateur.
- **44/44** tests du fichier `bench/verifier/tests/test_capacity.py`, dont quatre nouveaux cas de tolérance nulle. Les données scellées sont restées fermées.
- Suite intégrale du banc corrigé compilée depuis `solver/` : 855 réussites, un échec d’encodage de la sortie d’erreur Java sous Windows et 1 916 sous-tests réussis. Le mutant de fenêtre concerné passe au rejeu en UTF-8, soit **856/856 tests validés sur deux passages**.

## État laissé

MOT-14 E3 et E3b sont livrées pour recette dans `2026-12-05-cx-26-e3.bundle` sur `refs/codex/cx-26`. Le banc est livré dans `2026-12-05-cx-26-banc.bundle` sur `refs/codex/cx-26-banc`. Le rapport de la boîte Codex contient les commandes, les sommes de contrôle et les résultats de chaque capture.

## Reste à faire

1. Le coordinateur importe les deux bundles, relit la traduction et lance `mvn -q test` ainsi que `docker build -t planner-solver:cx26 .` dans `solver/`.
2. Le chef publie le correctif du banc et ouvre la PR E3 vers `main` après recette.

## Commandes du chef de projet

Après import et recette, depuis le dossier `mot-14-traduction`, publier la branche et ouvrir dans GitHub une PR vers `main` intitulée « MOT-14 E3 · Traduction du problème vers le noyau ».

```powershell
git push -u origin feat/mot-14-traduction
```

Depuis le dossier du banc, une fois sa branche avancée sur le correctif relu, publier le correctif avec `git push origin etude/mot-14-banc-solveur`.

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-26 sur feat/mot-14-traduction, dossier
..\travaux-planner\mot-14-traduction. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et la mission bench/tasks/TASK-CX-26-traduction.md.
Importe les deux bundles selon le rapport de la boîte Codex. Le banc corrigé
accepte les 18 charges brutes de probleme.js. Vérifie Maven et l’image du solveur.
Les graines 301 à 303 et ITC-2007 paires restent scellées. Le chef publie et
décide de la fusion. Le lot E4 commence sur consigne du coordinateur.
```
