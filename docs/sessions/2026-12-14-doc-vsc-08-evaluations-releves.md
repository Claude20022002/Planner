# Session du 14 décembre 2026 · VSC-08 · `doc/vsc-08-evaluations-releves`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC · conception de VSC-08 ouverte par le chef le 14 décembre |
| Dossier de travail | `..\travaux-planner\vsc-08-evaluations` |
| Dernier commit | `d3d6f65f` (base de la mission) |

## Objectif de la session

Préparer le visa du chef pour les notes du supérieur par semestre, depuis la saisie et la délibération jusqu'à la lecture étudiante sur le site et au relevé DOC-01. La mission confie la relecture et le commit au coordinateur.

## Plan

[Conception VSC-08](../conception/vie-scolaire/vsc-08-evaluations-releves.md), en attente du chef. Migration 0119 réservée par le coordinateur le 14 décembre. Le plan du site et du serveur précède le lot de l'application C.

## Fait

- Rédaction du plan et de cette fiche de reprise sur la branche de la mission. 0 commit créé par Codex.
- Relevé dans le code des modèles du supérieur, du lien semestre de cursus/période annuelle, des droits ADM-01 et du fonctionnement DOC-01. Le type `releve` déjà livré correspond au relevé d'inscription. Le schéma proposé conserve les résultats publiés lors d'un changement de groupe ou de maquette.
- Proposition de schéma additif 0119, calcul, droits, traitement des notes et relevés, parcours EP-18 et étapes de livraison. Les 12 arbitrages sont ouverts dans le § 3 du plan.

## Vérifié

- Plan de 179 lignes, plafond de 300 respecté. 37 liens locaux vérifiés, dont les ancres de lignes citées, et 12 questions numérotées dans l'ordre.
- 0 test applicatif exécuté pour cette livraison documentaire. Le § 8 du plan donne la recette des lots à venir.

## Questions au chef

| N° du plan | Arbitrage | État |
|---|---|---|
| 1 à 4 | Barèmes et arrondis, absence, compensation et validation, rattrapage | À viser |
| 5 à 8 | Mandats et correction, verrouillage, publication par jury, détail des résultats étudiants | À viser |
| 9 à 12 | Source des notes pendant le pilote, conservation, lots et calendrier, vérification publique et remplacement DOC | À viser |

## État laissé

- VSC-08 → conception rédigée, relecture coordinateur et visa chef attendus. État de suivi à reporter par le coordinateur depuis sa branche, après le premier commit.
- Le message et la fiche de mission du 14 décembre attestent l'ouverture de la conception et la réservation de 0119. Le suivi à la base `d3d6f65f` précède cette décision et sa ligne VSC-08 indique encore « à faire ».

## Reste à faire, dans l'ordre

1. Le coordinateur relit le plan et la fiche, relève les questions et présente le plan au chef.
2. Le chef tranche les questions et vise le plan. Le coordinateur consigne les réponses, commite la conception seule puis la fiche selon la mission et reporte l'état.
3. Le chef décide quand ouvrir le premier lot. La reprise d'implémentation part du plan visé.

## Commandes réservées au chef de projet après visa et commits

Depuis le dépôt principal, si le chef décide de publier la conception.

```powershell
git -C "..\travaux-planner\vsc-08-evaluations" push -u origin doc/vsc-08-evaluations-releves
gh pr create --base main --head doc/vsc-08-evaluations-releves --title "VSC-08 : conception des évaluations et relevés" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-08 (notes du supérieur par semestre), branche doc/vsc-08-evaluations-releves,
dans ..\travaux-planner\vsc-08-evaluations. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la fiche de mission du coordinateur et cette fiche.
Lis docs/conception/vie-scolaire/vsc-08-evaluations-releves.md, rédigée depuis d3d6f65f.
Commence par la relecture et les questions 1 à 12 au chef. La migration 0119 est réservée.
Consigne le visa et les réponses avant le commit de conception. L'ouverture du lot serveur
appartient au chef. Après fusion du serveur et du site, traiter la lecture de la version C
dans un lot séparé. Le coordinateur tient suivi.md sur sa branche. Pour Codex, pas de git push ni de gh.
```
