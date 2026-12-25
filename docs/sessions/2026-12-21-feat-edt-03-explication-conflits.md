# Session du 21 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex (GPT-6) |
| Chantier | EDT, studio de planification, lot A |
| Dossier de travail | `..\travaux-planner\edt-03-codex` |
| Dernier commit | `b96fdd43` |

## Objectif de la session

Comparer le contrat livré par le noyau et Timefold au plan EDT-03. Passer à l'étape 2 après arbitrage des écarts bloquants.

## Plan

[EDT-03, explication des conflits et des refus](../conception/emploi-du-temps/edt-03-explication-conflits.md), visé le 5 décembre. Les réponses du chef figurent dans [les décisions](../plan/decisions.md). MOT-14 E5 (#375) est fusionnée.

## Fait

- R-A1 terminé à `b96fdd43` avec `origin/main` à `9db1be7d`. Inventaire des champs depuis la réponse Java jusqu'au rapport de génération, y compris le relais, les refus de préparation et de déploiement.
- Les deux moteurs livrent les identifiants de leçon, créneau et salle. Le noyau livre aussi les identifiants non placés et un bilan séparé des fautes héritées. Timefold livre une analyse de la solution finale, sans cette séparation. Les réponses agrégées perdent les liens entre règle, leçon, ressource et occurrence.
- Le rapport R-A1 dans la boîte Codex contient les écarts et les propositions d'arbitrage. Il couvre aussi les écarts entre la rédaction du plan et les cas réellement rencontrés par le serveur, ainsi que l'accès aux explications. Étape 2 suspendue. Seule cette fiche est à commiter par le coordinateur.

## Vérifié

- Catalogue du plan vérifié statiquement, 38 lignes et 38 codes distincts.
- Jest, 5 suites et 37 tests verts sur 37 en 6,985 s. Suites `rapportGeneration`, `comptagesGeneration`, `comptagesFinsGeneration`, `margeSolveur` et `avertissementsGeneration`.
- Contrat Java lu dans les sources. Suites Java et MySQL non exécutées, diagnostic EDT-03 non implémenté et surcoût non mesuré.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Que couvre une leçon non déployable issue de la semaine type ? | Suivre le filtre de déploiement pour les références du problème, dont le présentiel sans salle. Ne diagnostiquer qu'un résultat final confirmé. | Coordinateur |
| 2 | Comment former les preuves et reconnaître l'héritage après relais ? | Conserver les correspondances Java et calculer la référence épinglée pour les deux moteurs. Garder les agrégats historiques. | Coordinateur, visa du plan mis à jour |
| 3 | Quelle date afficher pour une occupation épinglée ? | Décrire son créneau de semaine type. Afficher une date seulement si elle est attestée. | Coordinateur |
| 4 | Comment distinguer les refus de préparation et de déploiement ? | Conserver les exclusions et le détail des refus à la source. Utiliser un état distinct pour la période vide et garder les résumés historiques. | Coordinateur |
| 5 | Quels droits pour le nouveau rapport paginé ? | Décision du chef sur l'alignement avec les lectures R188/R189 d'ADM-01, PLN-é et DIR dans l'école active. Garder `conflits.consulter` pour le détail de conflit. | Chef |
| 6 | Quel budget pour la recherche des causes ? | Mesurer sur les deux moteurs avant activation. Arbitrer à R-A2 à partir du temps et du volume mesurés. | Chef, à R-A2 |

## État laissé

- EDT-03, étape 1 terminée. Étape 2 en attente des arbitrages R-A1. Chantier studio de planification, vague 1.
- Fichier à commiter par le coordinateur depuis `edt-03-codex` avec un ajout ciblé, `docs/sessions/2026-12-21-feat-edt-03-explication-conflits.md`. Aucun commit créé pendant la session.

## Reste à faire, dans l'ordre

1. Reporter R-A1 dans le suivi et faire viser les écarts du plan, dont les droits de lecture.
2. Livrer les preuves, le catalogue et le contrat de lecture. Tester le serveur et les deux moteurs, puis mesurer le diagnostic et soumettre son budget au chef.
3. Arrêter le lot à R-A2 pour relecture. Les écrans relèvent de la vague 2.

## Commandes pour le chef de projet

Publication après la réalisation et la relecture du lot. Le chef peut arbitrer les droits de lecture dès R-A1. Le coordinateur transmettra les commandes de publication quand la branche sera prête.

## Prompt de reprise

```text
Reprends EDT-03, lot A du studio de planification, dans ..\travaux-planner\edt-03-codex,
sur feat/edt-03-explication-conflits. Lis AGENTS.md, la boîte Codex, le plan EDT-03
et docs/sessions/2026-12-21-feat-edt-03-explication-conflits.md.
R-A1 est terminé à b96fdd43. Lis le rapport R-A1 dans sortie et les arbitrages.
Après visa du plan ajusté, réalise l'étape 2 dans les fichiers du lot A. Mesure le diagnostic
avec les deux moteurs, soumets le budget au chef et arrête-toi pour relecture à R-A2.
Le coordinateur tient le suivi et commite les fichiers du lot.
```
