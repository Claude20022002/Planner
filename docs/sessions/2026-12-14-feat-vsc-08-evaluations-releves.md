# Session du 14 décembre 2026 · VSC-08 · `feat/vsc-08-evaluations-releves`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC · étape serveur 2a |
| Dossier de travail | `..\travaux-planner\vsc-08-code` |
| Dernier commit | `bd2b59e9`, visa du chef. Commit du lot par le coordinateur après relecture. |

## Objectif de la session

Livrer la migration 0119, les modèles résolus par école et le moteur de calcul pur du supérieur.

## Plan

[Conception VSC-08](../conception/vie-scolaire/vsc-08-evaluations-releves.md), visée par le chef le 14 décembre à 8 h 08. Les douze propositions du § 3 sont retenues et la migration 0119 est réservée. La lecture étudiante publiée porte sur les moyennes, les crédits et la décision du jury.

## Fait

- Migration 0119 avec les 13 tables du § 6, leurs index, les clés composites de concordance et les contrôles de cohérence des notes. La montée reprend les éléments manquants d'une exécution interrompue. La descente vérifie que les 13 tables sont vides avant de retirer une contrainte ou une table.
- Modèles et liens Sequelize dans `backend/models/evaluations/`, raccordés à `definitions.js` et au résolveur d'établissement dans `index.js`. Le fichier historique `definitions.js` reste à 766 lignes.
- Moteur dans `backend/services/evaluations/`. Les calculs conservent des fractions exactes à partir des décimaux saisis, appliquent les seuils avant arrondi et renvoient les moyennes affichables à deux décimales. Les crédits sont additionnés une fois par module avec le motif de validation.
- Relecture de 8 h 27 traitée. `backend/models/evaluations/attributs.js` porte les attributs des 13 modèles. Les colonnes de 0119 restent privées à la migration. Un test unitaire compare les tables, les colonnes et les types SQL. La suite d'intégration couvre la montée sur base neuve, sa réexécution, la descente vide, le refus avec une ligne et les deux valeurs invalides du `CHECK` sur les notes.
- 0 commit créé par Codex. Le coordinateur dispose des fichiers dans le dossier de travail indiqué.

## Vérifié

- Avant relecture, 40 tests du moteur réussis sur 40 en 0,719 s, avec deux workers au maximum et 2,94 Go de mémoire libre au lancement.
- Après relecture, syntaxe des 5 fichiers JavaScript de la correction vérifiée avec `node --check`, maximum de 266 lignes. `git diff --check` et contrôle des espaces de fin de ligne de ces fichiers réussis. Les deux suites unitaires restent à lancer. La dernière mesure a donné 0,81 Go libres pour un seuil de 1,5 Go.
- Les 6 cas de `tests/integration/evaluationsMigration.test.js` attendent l'essai du coordinateur. La recette sur deux bases doit aussi vérifier la montée sur une base existante, la reprise après interruption et la concordance des liens entre contexte, inscription, module, épreuve et publication.

## Écarts et points à confirmer

Le suivi de la branche de travail précède le visa du 14 décembre. Le coordinateur reporte l'état du lot sur sa branche après relecture.

| N° | Question | Proposition appliquée au moteur | État |
|---|---|---|---|
| 1 | Quels modules contribuent à la compensation et au contrôle du plancher ? | Calculer la moyenne de compensation sur les modules admissibles. Un module sous le plancher bloque la compensation sur ce périmètre. La moyenne affichée porte sur tous les modules. | Jeu d'exemples à faire confirmer pour la recette métier. |
| 2 | Comment appliquer le plafond du rattrapage ? | Plafonner la seconde note normalisée, puis l'utiliser comme note retenue. Une seconde tentative notée peut résoudre une première tentative absente. | Jeu d'exemples à faire confirmer pour la recette métier. |

Une épreuve facultative sans tentative de rattrapage ouverte peut être écartée si elle reste à saisir ou absente. Après ouverture d'une tentative, une absence non résolue donne un module incomplet. Un semestre incomplet conserve les crédits acquis par seuil individuel et suspend la compensation.

## État laissé

- VSC-08 → corrections de la relecture 2a livrées dans le dossier de travail. Les essais et le commit du lot attendent le coordinateur. Les étapes suivantes portent sur la maquette, l'effectif, les mandats, la saisie et le jury.

## Reste à faire, dans l'ordre

1. Le coordinateur lance les deux suites unitaires si la mémoire libre atteint 1,5 Go, puis la recette MySQL. Depuis `backend`, utiliser `npm test -- tests/unit/evaluationsCalcul.test.js tests/unit/evaluationsModeles.test.js -w 2` et `npm run test:integration -- tests/integration/evaluationsMigration.test.js`. Après relecture, il commite le lot et reporte son état dans le suivi.
2. Confirmer les exemples métier de compensation et de plafond avant le raccordement du moteur. Le lot suivant contrôle la cohérence du semestre avec l'année et la période, la borne du barème et les périmètres.
3. Poursuivre l'étape serveur selon le § 9 du plan. La recette de publication devra relire les instantanés tandis que le jury prépare une révision corrigée.

## Commandes réservées au chef de projet

Quand le chef décide de publier la branche, depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\vsc-08-code" push -u origin feat/vsc-08-evaluations-releves
gh pr create --base main --head feat/vsc-08-evaluations-releves --title "VSC-08 · Évaluations et relevés du supérieur" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-08, étape 2a, branche feat/vsc-08-evaluations-releves,
dans ..\travaux-planner\vsc-08-code. Lis AGENTS.md, le suivi, cette fiche et
docs/conception/vie-scolaire/vsc-08-evaluations-releves.md (visa bd2b59e9).
Les 13 modèles ont leurs propres attributs et la migration 0119 garde ses colonnes.
Avant correction, la suite du moteur a passé 40 tests. Comme coordinateur,
exécute les deux suites unitaires si la mémoire le permet et les 6 cas MySQL
selon les commandes de la fiche. Relis la compensation et le plafond sur les
exemples de la fiche, puis commite le lot et reporte son état dans le suivi.
Le lot suivant couvrira la maquette, l'effectif et la saisie. Publication par le chef.
```

## Essais du coordinateur (14 déc., 20 h 15)

- Unitaires : `evaluationsCalcul` et `evaluationsModeles`, 2 suites, 41 tests verts.
- MySQL 8.4.13 (conteneur de test, port 3317) : `evaluationsMigration`, 6 tests verts (montée, reprise, descente vide, descente refusée, deux contrôles CHECK).
- Non-régression du registre des modèles : `projetsFiliere`, `documentsDeuxEcoles`, `justificatifsMigration`, 4 suites, 40 tests verts.
- Étape 2a relue et prête ; étape 2b à confier.
