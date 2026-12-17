# Session du 2026-12-16 · VSC-08 · `feat/vsc-08-unites-serveur`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, fonction ouverte par le chef le 14 décembre |
| Dossier de travail | `..\travaux-planner\vsc-08-unites-serveur` |
| Dernier commit | `c98e9202`, plan visé par le chef |

## Objectif de la session

Livrer le serveur de l’avenant 2, étape 2 du § 9. [Plan visé](../conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md)

## Fait

- Migration 0122 additive avec reprise du DDL et refus de descente dès qu’une table ou colonne ajoutée est utilisée. Trois modèles supplémentaires sont instanciés sur la connexion de chaque école.
- Catalogue propre à l’école, administré sous `parametres.modifier`. La lecture des types actifs pour la maquette vérifie la portée du contexte. Une maquette en mode unités valide ses rattachements, ses dates et ses types. Un type désactivé reste utilisable lors de la reprise d’une épreuve de la maquette précédente avec ce même type.
- Calcul en fractions exactes, de la matière à l’unité puis au semestre. Le jury voit les alertes de seuil utilisables et les crédits acquis par unité. Les agrégats et tentatives sont figés dans la transaction qui bascule la publication active.
- Détail étudiant enrichi en mode unités et liste paginée `/mes-epreuves`. Les notes d’une révision en cours restent dans les tables de saisie. Les résultats 0119 gardent leurs champs historiques, y compris au détail.
- Contrat d’API et fiche du module actualisés. Le travail est dans le dossier de mission. Le coordinateur prend en charge les commits conformément à la consigne reçue.

## Vérifié

- Serveur hors intégration MySQL, **104 suites et 1 321 tests réussis**, avec `--runInBand --forceExit`. Dont **7 suites et 67 tests** ciblés sur les évaluations.
- ESLint sur les fichiers JavaScript touchés, `git diff --check` et contrôle de neutralité réussis. DDL et requêtes de comptage et de pagination générés et vérifiés sans connexion MySQL.
- Les routes réutilisent les droits et la session du montage Évaluations, les modèles résolus par école, le filtre de propriété et les DTO explicites. Les réponses restent privées. La vérification de la migration, de la concurrence et de l’isolation sur deux bases attend les résultats MySQL.
- Recette MySQL écrite, **0 suite exécutée** par Codex, conformément à la mission. Depuis `backend`, sur la base de test configurée :

  ```powershell
  node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.integration.config.js --runInBand evaluationsMigration evaluationsSaisie evaluationsPublication evaluationsFiltrePublications evaluationsUnitesPublication evaluationsDeuxEcoles
  ```

## Écarts et questions

- La vue par semestre reconnaît le format historique à la forme existante du détail. Le format `unites` apporte un marqueur explicite. Cette lecture préserve le contrat 0119 demandé par la mission.
- L’initialisation idempotente prend la liste confirmée par la direction. L’avenant mentionne cinq libellés de départ sans les énumérer et le message de mission ne les précise pas.
- Le relevé privé en unités, les écrans et les mesures sur une base représentative restent à réaliser dans les lots suivants. La Q1 de l’étude Moodle attend son propre visa.

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Où retrouver les cinq types proposés à l’initialisation ? | Transmettre la liste validée au lot site, qui proposera les types et soumettra les choix confirmés à l’API | Coordinateur, avant le lot site |

## État laissé

- VSC-08, avenant 2, lot serveur écrit et contrôlé en local. Relecture, validation MySQL et commits à faire par le coordinateur.
- Le chef publie la branche après recette et relecture. Les lots site avec DOC-01, puis application, suivent l’ordre visé.

## Commandes pour le chef de projet

Depuis le dossier de travail, après les commits et la relecture.

```powershell
git push -u origin feat/vsc-08-unites-serveur
gh pr create --base main --head feat/vsc-08-unites-serveur --title "VSC-08 · Unités et épreuves publiées, serveur" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-08, avenant 2, étape serveur, dans ..\travaux-planner\vsc-08-unites-serveur,
sur feat/vsc-08-unites-serveur. Lis AGENTS.md, le plan visé
docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md et cette fiche.
La migration 0122, le catalogue, les maquettes, le calcul et les lectures publiées
sont écrits dans le dossier, sur le plan c98e9202. Les 1 321 tests hors MySQL passent.
Exécute les six suites MySQL de la fiche, puis relis, corrige les écarts et commite.
Le coordinateur reporte l’état dans suivi.md et fournit les cinq types suggérés au lot site.
Le chef publie la branche. Le lot suivant est le site avec le relevé privé DOC-01.
```
