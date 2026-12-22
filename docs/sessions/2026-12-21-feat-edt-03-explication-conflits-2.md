# Session du 21 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex (GPT-6) |
| Chantier | EDT, studio de planification, lot A |
| Dossier de travail | `..\travaux-planner\edt-03-codex` |
| Dernier commit | `7ef58fb0`, plan corrigé |

## Objectif de la session

Livrer la première partie de l'étape 2 au rendez-vous R-A2a.

## Plan

[EDT-03, explication des conflits et des refus](../conception/emploi-du-temps/edt-03-explication-conflits.md), corrigé et validé le 21 décembre.

## Fait

- Catalogue serveur de 38 motifs avec règle et action en français et en anglais.
- Le noyau et Timefold partagent le calcul de la référence épinglée. Le résultat Java final contient les preuves du calcul et de cette référence.
- Les preuves maintiennent le lien entre règle et occurrence et conservent l'identifiant des contraintes déclarées. Un plafond quotidien agrégé garde sa
  ressource et son jour avec une preuve partielle. Les occupations de la semaine type utilisent leur jour et leur intervalle.
- Les agrégats antérieurs sont préservés. Les fichiers sont laissés dans le dossier de travail pour relecture, suivant la consigne du coordinateur.

## Vérifié

- Jest ciblé, 77 tests sur 77 dans 6 suites. ESLint, 0 erreur et 18 avertissements dans des fichiers non modifiés.
- Java compilé pour la version 21, 102 tests sur 102 par le moteur JUnit 6 local. Le banc vérifie la concordance de la référence épinglée sur les deux
  moteurs et la conservation des agrégats antérieurs.
- La mesure locale porte sur la production des preuves du résultat final. La recette de la recherche de placements candidats reste à faire.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Comment aligner les lectures R188/R189 sur ADM-01 ? | Garder les trois lectures sous `planning.generation_lire`, à portée école. | Coordinateur |
| 2 | Quel budget de calcul pour le diagnostic ? | Trancher après la mesure de la recherche de placements candidats sur les deux moteurs. | Chef, à R-A2 |

## État laissé

EDT-03 est en cours. R-A2a couvre le catalogue et les preuves Java. Le contrat de lecture, le détail des conflits, la pagination, les tests MySQL
sur deux écoles et la recette du diagnostic restent à faire. Les preuves agrégées exposent les faits accessibles dans les justifications actuelles.

## Reste à faire, dans l'ordre

1. Relire R-A2a et préciser le raccord des droits avec ADM-01.
2. Assembler les explications et les faits de préparation et de déploiement. Ajouter la lecture paginée et le détail des conflits, puis tester les droits
   et les compteurs.
3. Implémenter et mesurer la recherche bornée en recette sur les deux moteurs avant de soumettre le budget au chef.

## Commandes pour le chef de projet

La publication attend la relecture et la fin de l'étape 2.

## Prompt de reprise

```text
Reprends EDT-03, lot A du studio de planification, sur feat/edt-03-explication-conflits
dans ..\travaux-planner\edt-03-codex. Lis AGENTS.md, le plan EDT-03, la boîte Codex et cette fiche.
Relis les fichiers R-A2a présents dans le dossier de travail avant de coder. La question R188/R189
porte sur la garde globale admin du routeur et le droit planning.generation_lire déjà défini par ADM-01.
Poursuis le contrat de lecture, les preuves de préparation et de déploiement, le détail de conflit,
l'intégration sur deux écoles et la mesure du diagnostic. Présente les chiffres au chef à R-A2.
```
