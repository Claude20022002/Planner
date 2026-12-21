# Session du 21 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT, studio de planification, lot A |
| Dossier de travail | `..\travaux-planner\edt-03-codex` |
| Dernier commit | `c61f10cd`, R-A2a |

## Objectif

Livrer les preuves, les lectures serveur et le banc du diagnostic au rendez-vous R-A2b.

## Plan

[Conception EDT-03 validée](../conception/emploi-du-temps/edt-03-explication-conflits.md), avec les précisions de la consigne R-A2b.

## Fait

- Les preuves de préparation, de calcul et de déploiement sont conservées dans le JSON de la session, y compris les refus datés d'un volume ensuite complété.
- Les trois lectures de session exigent `planning.generation_lire`. Les réponses courantes exposent le compteur. La lecture paginée sert le détail à la demande.
- Les conflits exposent des compteurs par type et un détail sous `conflits.consulter`. La paire de séances sert à établir les ressources du conflit courant.
- Java expose la ressource du trajet et vérifie les candidats dans un budget d'essais et de temps. Le banc appelle cette recherche sur les résultats finaux des deux moteurs.

## Vérifié

| Contrôle | Résultat |
|---|---|
| Jest ciblé et parité des violations | 94 tests verts sur 94, dans 9 suites |
| Jest serveur | 1 250 tests verts dans 104 suites. Sept suites ne se chargent pas sans le SDK S3. |
| ESLint | 0 erreur et 0 avertissement sur les fichiers JavaScript modifiés |
| Java | Compilation pour Java 21, 105 tests verts sur 105 |
| MySQL | Trois suites d'intégration bloquées au chargement par l'absence du SDK S3. Aucun service MySQL ne répond sur le port de test local. |
| Banc Java | 25 leçons, 8 créneaux, 3 salles, 8 candidats vérifiés par moteur sur un TP |

Le scénario de trajet donne `-1hard/0medium/-4soft` avec la règle du commit `c61f10cd` et avec la justification enrichie.

| Moteur | Surcoût médian | 95e centile | JSON brut avant et après |
|---|---|---|---|
| Timefold | 27,28 ms | 33,53 ms | 5 279 → 7 416 octets |
| Noyau | 19,78 ms | 22,11 ms | 4 881 → 7 018 octets |

## Questions

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Quel budget retenir avant l'activation du diagnostic ? | Arbitrer après la recette sur un jeu représentatif du supérieur. | Chef |
| 2 | Où jouer les suites à deux bases ? | Reprendre en CI ou sur un poste équipé de MySQL et des dépendances du backend. | Coordinateur |

## État laissé

EDT-03 est en cours de relecture. Les modifications de R-A2b sont dans le dossier de travail pour le commit local du coordinateur. La recherche de candidats est accessible au banc et reste désactivée dans la génération.

## Suite

1. Relire R-A2b et rejouer les suites d'intégration. Après relecture, commiter les fichiers du rapport.
2. Mesurer en recette sur un jeu représentatif et soumettre le budget au chef.
3. Après arbitrage, raccorder le diagnostic aux deux moteurs en production dans un lot validé. L'étape 3 couvre les écrans.

## Publication

La publication attend la relecture du coordinateur et les vérifications d'intégration.

## Prompt de reprise

```text
Reprends EDT-03, lot A du studio, sur feat/edt-03-explication-conflits dans
..\travaux-planner\edt-03-codex. Lis AGENTS.md, le plan EDT-03, cette fiche et le rapport R-A2b dans sortie/ de Codex.
Relis les fichiers cités dans le rapport et vérifie les lectures sur deux bases MySQL. Joue le banc RecherchePlacements
sur les résultats finaux des deux moteurs, puis soumets le budget de calcul au chef avant de raccorder le diagnostic.
Garde le travail dans le périmètre du lot A. Le coordinateur tient suivi.md et commite les modifications après relecture.
```
