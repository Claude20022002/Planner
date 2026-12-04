# Session du 2026-12-04 (nuit) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-7.md` |

## Objectif de la session

Appliquer les réponses du chef aux questions 1 à 7, relancer la marge, écrire le plan d'intégration du noyau (sans code).

## Plan

Vérifier l'état avant de relancer ; ce que ni le plan ni les décisions n'établissent est demandé au chef par l'outil de questions.

## Fait

| Objet | Où |
|---|---|
| Réponses du chef (outil de questions, 4 déc., 0 h) : marge (étape 4, valeurs d'école, `marge_places` remplace, salle sans plafond) ; protocole (H7 = 3 points, adaptation plus tard, calendrier inclus, mention 94 %) | `decisions.md` (`1641d81f`, coordination), `PROTOCOL-EXTENSION.md` § 7 (`1b2d2d5e`) |
| Question 7 : CU-04 et Q26 à Q28 réellement tapées par le chef (messages de 23 h 48 et 23 h 52 relus) | `decisions.md` |
| Fiche de Codex intégrée (`a2e4c412`), plan de la marge amendé (`0816a4f6`, § 3 bis), Codex relancé à 0 h 02 | `feat/mot-14-marge-deploiement` |
| **Plan d'intégration du noyau**, au visa (`7951aff8`) | `docs/conception/moteur-planification/mot-14-integration-noyau.md`, branche `etude/mot-14-integration-noyau`, dossier `..\mot-14-integration-noyau` |

## Vérifié

- État au départ : serveur libre (charge 0,06), aucune campagne ; Codex fini, Cursor sur CU-04. Bundle de Codex vérifié, empreinte des 200 cas identique à son rapport.
- Essai sur `S1-easy` (profil `core`, 6 s) : sans épinglée 28 / 28 ; une saine 28 / 28 ; deux sur le même créneau et la même salle, une sur une indisponibilité, une dans une salle hors liste : **0 / 28** chaque fois. Script jetable, hors du dépôt.
- Non vérifié : fréquence réelle des épinglées fautives ; mémoire du noyau à 5 000 leçons ; profil complet (toutes les campagnes sont en `core`) ; CU-04 et R7 à R11, pas relus.

## Suite (0 h 10 à 0 h 20)

Chef : « 1 oui 2 oui 3 oui 4 oui, j'ai poussé ». Plan du noyau **validé** (`c9b4b2eb`) ; forçage interdit au-delà de `capacite_max` (étape 5 de la marge) ; Q24 : table des trajets non complétée, école avertie ; adresse des commits corrigée (vérifiée). Décisions : `21853e16`.
Contrat **v1.4** (§ 3.8), `n_unplaced` et `inherited_violations` facultatifs, missions **CX-21** (vérificateur) puis **CX-22** (noyau) écrites, **pas lancées** (`ced23aed`). Relancé après le schéma : 187 réussis (`analysis`, `adapters`, `verifier`, `runner`, avec `..ench-venv`), `test_noyau.py` réussi. Le Python par défaut n'a pas `highspy`.

## Questions

Restent à poser : Q29 à Q32 (session de Claude n° 2) ; R8, choix d'architecture, pas relu. Q25 acceptée (CX-22, pas codée).

## Reste à faire

1. Recette de la marge, étape 3 (rapport ou bundle `2026-12-04-marge-etape-3.bundle` dans `boites\codex\sortie\`) : suite complète sur MySQL local, 200 cas, violations identiques sans marge, mutants.
2. Relire CU-04 (rapport dans `boites\cursor\sortie\`).
3. Relire R7 à R11 (branche `etude/mot-14-recherche`), présenter R8 et R9 § 5 au chef.
4. Après la recette de la marge : CX-21 à Codex (créer `..\mot-14-epinglees`, branche `etude/mot-14-epinglees`), puis CX-22 après la recette de CX-21.
5. Protocole : instances datées dans les contextes, formule de l'adaptation, report dans `PROTOCOL.md`, gel par le chef.

## Commandes pour le chef de projet

```powershell
cd "C:\Users\clusa\Desktop\Github Project\travaux-planner"
git -C mot-14-banc-solveur push
git -C coordination-2026-12-02 push
git -C mot-14-integration-noyau push -u origin etude/mot-14-integration-noyau
git -C mot-14-marge-deploiement push
git -C mot-14-recherche push
```

## Prompt de reprise

```text
Tu reprends MOT-14 (coordinateur et agent principal) sur etude/mot-14-banc-solveur, dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\mot-14-banc-solveur.
Lis AGENTS.md, docs/sessions/PROMPT-REPRISE-2026-12-04.md (garde-fous), puis la fiche docs/sessions/2026-12-04-etude-mot-14-banc-solveur-8.md, bench/tasks/STATUS.md et docs/plan/decisions.md (branche doc/coordination-2026-12-02).
Vérifie l'état avant de relancer quoi que ce soit (envoyer.ps1 -Etat ; boîtes sortie ; git log de chaque branche ; serveur libre).
Suite : « Reste à faire », dans l'ordre. Code du noyau dans le produit : seulement les étapes E1 à E6 du plan validé, dans l'ordre.
Règles : jamais de git push, aucune ligne de co-auteur Claude, une campagne à la fois sur le serveur, rien de lourd ailleurs pendant une mesure, un seul lanceur d'agents.
```
