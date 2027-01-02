# Session du 2026-12-04 (matin, 9 h 56 à 10 h 55) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-10.md` |

## Fait

| Objet | Où |
|---|---|
| Q39 confirmée par le chef (9 h 56), inscrite dans `decisions.md` | `doc/coordination-2026-12-02`, `13cebfbe` (poussée) |
| **Marge, étape 4 recettée** : partie Node de Cursor ; retouches `d3d1d04d` et `2cd679ae` ; essai de bout en bout au vrai Timefold `dd83203f` ; recette `4c39985d` | `feat/mot-14-marge-solveur` |
| **CX-22 recettée** : bundle importé (`refs/codex/cx-22`, `0265d7a3`), mesure sur le serveur | `etude/mot-14-epinglees` |
| **Q40 appliquée** au contrat et au vérificateur (`891925b6`) : h12, s01 et s09 ignorent une séance à distance | `etude/mot-14-epinglees` |
| **CX-22b** à Codex (10 h 51) : Q40 dans le noyau, et un test pour Q39 | `boites\codex\entree` |
| **Plan de l'étape 5 de la marge** à Cursor (10 h 52), sans code ; nouvelle branche `feat/mot-14-marge-activation` depuis `4c39985d` | `boites\cursor\entree` |
| Message de Claude n° 2 (10 h 22) lu et rangé ; tâches T1 (relire CX-22), T2 (épreuves de Q40) et T3 (R13, seuils et compromis : demande du chef) | `boites\claude-2` |

## Vérifié

- **Marge, étape 4** :
  - unitaire 652 sur 652 ; intégration complète 756 sur 756 (75 fichiers), 2 tests sautés (l'essai au vrai solveur) ; Java 66 sur 66 ;
  - bout en bout au vrai solveur, 2 sur 2 ;
  - mutants : 3 sur 3 en unitaire ; « `tolerance` jamais envoyée » tué par l'essai au vrai solveur.
- **CX-22** :
  - 761 tests et 1 916 sous-tests ;
  - mutants : meilleure feuille au lieu de la pire et coût inversé, tués ; « au plus une libre par heure » retirée (`HeritagePaquet.java:84`) **survit** à `bench/kernel` et `bench/moves` (347 tests), d'où CX-22b, point 1.
- **Débit de CX-22 sur le serveur** (`mesure_calendrier`, `--repetitions 0`, classes de base compilées à `64851f0c`, cœurs 2 et 3), médiane des rapports par paire :
  - à 600 000 coups (5 paires) : 99,8 % (privé 300), 99,0 % (privé 800) ;
  - à 3 000 000 coups (15 paires) : 97,4 % (privé 300), 99,7 % (privé 800) ;
  - empreintes identiques. Le premier passage à 3 000 000 coups (5 paires) donnait 93,9 % pour privé 800 ; les 10 paires suivantes ont tranché. Le point d'arrêt (5 %) n'est pas atteint.
- **Q40** :
  - `bench/verifier` : 145 tests et 1 862 sous-tests ; trois mutants tués ;
  - l'oracle daté et l'exemple des règles souples sont alignés (ils supposaient l'ancienne règle) ;
  - noyau à `891925b6` : 2 échecs sur 347, attendus (comparaison au vérificateur), à corriger par CX-22b.

## Décisions du coordinateur (réversibles)

- Questions de Cursor : `margeCapacite.test.js` aligné ; coût du dépassement exclu du test du catalogue.
- Question 1 de CX-22 : le mutant `dur()` → `durConstruction()` après normalisation est accepté comme équivalent, sous réserve de la relecture T1.

## À faire remonter au chef

1. Q40 : la confirmer, comme Q39 (décision prise dans la session de recherche à 1 h 28).
2. Campus : questions posées à 10 h 45. Bâtiments d'un même site = un seul campus ; campus éloignés = établissements séparés, reliés par le registre d'occupation ; étude dans R8.
3. PR de l'étape 3, puis de l'étape 4 de la marge.

## Prompt de reprise

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis cette fiche (`docs/sessions/2026-12-04-etude-mot-14-banc-solveur-11.md`) dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur et l'agent principal de MOT-14. Ne relance rien avant d'avoir vérifié l'état (`boites\envoyer.ps1 -Etat`, `sortie\` de Codex, de Cursor et de `claude-2`). En attente :
> - le rapport de CX-22b (bundle vers `refs/codex/cx-22b`), puis la recette, le débit sur le serveur (même méthode, base `0265d7a3`) et E1 soumise au chef ;
> - le plan de l'étape 5 de la marge (Cursor), à relire avant le visa du chef ;
> - la relecture de CX-22 par Claude n° 2 (T1), puis T2 et R13 ;
> - les réponses du chef sur Q40 et les campus.
