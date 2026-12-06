# Session du 2026-12-05 · MOT-14 / CX-26 · `feat/mot-14-traduction`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-traduction` |
| Base produit | `0d06663a` |
| Référence du banc | `2d3fcd25`, mission `d9d81502` |

## Objectif et plan

E3 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md`, validé par le chef le 4 décembre sur `etude/mot-14-integration-noyau`. La mission CX-26 demande de comparer la traduction Java à l’exporteur Python au profil `full` sur les mêmes JSON, dont les deux fichiers de test du solveur.

## Vérifié

- L’exporteur de référence produit **6 157 octets N1** pour `college-fictif.json` (108 leçons, 32 créneaux). Sur `concordance-declarees.json`, il lève `KeyError: 'suivantId'` au créneau 2, avant la création du fichier N1. Les créneaux 2, 4, 6, 8 et 10 omettent aussi `finAvecSuivant`. Les neuf leçons omettent `type`, `enseignementId`, les listes de ressources, `effectif`, `distanciel` et `epinglee`. Les trois salles omettent `equipements`. Le problème omet `parametres`, `voeux` et `ressources`.
- Une sonde compilée pour Java 21 a désérialisé les deux fichiers avec Jackson 3.1.7 et la configuration du test `ConcordanceTest`. `ProblemeRecu.verifier` accepte **2/2 fichiers** et `ProblemeRecu.relier` s’exécute. Dans le cas déclaratif, le type de la première leçon reste `null`. L’exporteur exige un type parmi `CM`, `TD`, `TP` et `occupation`.
- **1/2 références Python produites**, **0 comparaison Java/Python**, **0 empreinte**, **0 mutant**, **0 test du banc** et **0 test Maven**. Les données scellées sont restées fermées.

## État laissé

MOT-14 E3 est suspendue au contrôle du jeu de référence. La fiche est le seul changement livré, par bundle sur `refs/codex/cx-26`. Le rapport de la boîte Codex contient la reproduction et le SHA-256 du bundle. La publication et la PR E3 attendent l’implémentation et la recette.

## Question au coordinateur

1. Quel fichier commun utiliser pour le cas déclaratif ? Proposition pour la recette E3 de produire un problème complet à partir de la fixture MOT-13b, avec les valeurs de désérialisation rendues explicites et un type non-CM convenu pour les neuf leçons. Les deux chemins liraient ce même problème. Le test MOT-13b continuerait à lire sa fixture actuelle.

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-26, étape E3, sur feat/mot-14-traduction dans
..\travaux-planner\mot-14-traduction. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche, la mission TASK-CX-26-traduction.md
(d9d81502) et le plan MOT-14 d’intégration du noyau (sections 4, 5, 8, 9).
Le banc à 2d3fcd25 exporte college-fictif.json au profil full. Sur
concordance-declarees.json, export.py échoue sur suivantId alors que
ProblemeRecu accepte la fixture. Applique l’arbitrage du coordinateur
sur le problème commun du cas déclaratif avant d’écrire Traduction.
Poursuis la concordance et les empreintes selon les points d’arrêt de
la mission. Laisse les graines 301 à 303 et ITC-2007 paires scellées.
Livre par bundle sur refs/codex/cx-26 et rends compte dans la boîte Codex.
Interdictions de la session, git push et gh.
```
