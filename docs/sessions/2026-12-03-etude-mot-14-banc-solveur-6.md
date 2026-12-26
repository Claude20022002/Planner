# Session du 2026-12-03 (nuit) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-5.md`, prompt `PROMPT-REPRISE-2026-12-04.md` |
| État | **en cours** (21 h au plus tard pour la prochaine fiche) |

## Plan

Relire les travaux des agents, puis distribuer (message du chef : « 1 oui 2 oui 3 oui 4 oui 5 oui, distribue les tâches »).

## Fait

| Objet | Où |
|---|---|
| CX-17 importée (`refs/codex/cx17`, `da3d2cdd`), diff relu, périmètre tenu ; `etude/mot-14-segments` avancée (fichiers identiques au bundle) | `bench/tasks/STATUS.md` |
| Critères de la mesure de CX-17, écrits avant | `docs/REFERENCE_SOLVERS_STUDY.md` § 1 sexies |
| Missions CX-17b et CX-18, Codex lancé à 20 h 45 (pid 8384) ; branche `etude/mot-14-deplacements` créée | `bench/tasks/` |
| CU-03 relue : à corriger ; message déposé, non lancé | `boites\cursor\entree\2026-12-03-2032-…` |
| Recherche relue ; réponses Q3, Q4, Q6, objection Q8 (`ab4e6e2e`), décisions du chef Q1, Q2, Q5, Q7 (`df4c89d7`) ; suite pour Claude n° 2 | `boites\claude-2\2026-12-03-suite-recherche.md` |
| Décisions inscrites (`8f2b6a20`) | `..\coordination-2026-12-02\docs\plan\decisions.md` |

## Vérifié

- CX-17 : suite complète `bench/kernel`, **238 réussis en 223 s**. Un premier passage a donné 131 erreurs, toutes dues à ma commande (`--basetemp` sans dossier parent).
- CX-17, 18 mutants du coordinateur : **15 tués**. Survivants : deux décalages sur 32 bits (plus de 32 classes : CX-17b) ; `trous` sans poids (choix des coups seulement).
- CU-03 : 31 tests relancés, 31 réussis ; propositions exécutées : 53 sur 133 cachent une séance.
- Recherche : preuves de R2 (P2, lemme F), R4, R6 relues, sans faute trouvée ; R1 et R5 lus ; diff du modèle lu pour l'essentiel. **Non vérifié** : sources citées, validation `jsonschema` des profils.
- `reconfirm` : 92 sur 132 à 20 h 45, aucune ligne non faisable.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | CX-17 : deux débits, deux budgets, seuils inchangés | oui | décidée (chef) |
| 2 à 5 | Q1, Q2, Q5, Q7 de la recherche | oui | décidées (chef) |
| 6 | Trois fichiers de `bench/` modifiés, non commités, dans `mot-14-tableau` (19 h 51, auteur inconnu) | posée à Cursor | ouverte |

## État laissé

- MOT-14 → en cours ; CX-17 **non fusionnée** (mesure serveur après `reconfirm`).

## Reste à faire, dans l'ordre

1. Fin de `reconfirm` (vers 21 h 30) : rapatrier, empreinte, voisins, lire contre § 1 quinquies.
2. Serveur libre : mesurer CX-17 contre § 1 sexies, présenter la fusion au chef.
3. Recette de CX-17b, puis de CX-18.
4. Relire CU-03 corrigée, les corrections de Claude n° 2, le plan de la LNS.

## Suite (21 h 37)

| Objet | Résultat |
|---|---|
| `reconfirm` | 132 sur 132, 0 invalide ; médiane 0,968 mais p = 0,068 : **`etalonnage` non confirmé**, `filtre` reste (`72d69559`) |
| CX-17, CX-17b | mesure serveur faite ; **un critère non tenu** (87,0 % au lieu de 95, privé 800, 600 000 coups, rapport des médianes) ; non fusionnées ; coût dès 1 date, prédiction 2 de R6 réfutée (`35f7f061`) |
| CX-18, CX-18b | faites ; 20 tests, 6 mutants sur 6, épreuve à part 0 écart |
| CU-02, CU-03 | structure en brouillon ; corrections acceptées (33 puis 38 tests relancés) ; poids affiché périmé (message envoyé) |
| Claude n° 2 | R6 § 4, plancher de Q7 et `PLAN-LNS.md` relus ; plan présenté au chef, non validé |

Reste ouvert pour le chef : CX-17 (confirmation ou abandon), intégration de CX-18b, plan de la LNS, trois fichiers de `bench/` non commités dans `mot-14-tableau`.

Reste à faire remplace la liste ci-dessus : 1. réponses du chef ; 2. CX-17, confirmation à critères écrits avant, si demandée ; 3. relire CU-02 au gel du protocole ; 4. gel du protocole étendu.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-banc-solveur" push origin etude/mot-14-banc-solveur
git -C "..\travaux-planner\mot-14-recherche" push origin etude/mot-14-recherche
git -C "..\travaux-planner\coordination-2026-12-02" push origin doc/coordination-2026-12-02
```

## Prompt de reprise

```text
Tu reprends MOT-14 (coordinateur, Claude n° 1) sur etude/mot-14-banc-solveur, dossier ..\travaux-planner\mot-14-banc-solveur.
Lis AGENTS.md, docs/sessions/PROMPT-REPRISE-2026-12-04.md (garde-fous), puis cette fiche (docs/sessions/2026-12-03-etude-mot-14-banc-solveur-6.md), bench/tasks/STATUS.md et docs/REFERENCE_SOLVERS_STUDY.md § 1 quinquies et § 1 sexies.
Fait : CX-17 relue (238 tests, 15 mutants sur 18), non fusionnée ; Codex sur CX-17b puis CX-18 ; CU-03 et la recherche relues.
Reste : « Reste à faire » de la fiche, dans l'ordre. Vérifier l'état avant de relancer quoi que ce soit.
Règles : jamais de git push, aucune ligne de co-auteur Claude, une campagne à la fois sur le serveur, rien de lourd ailleurs pendant une mesure.
```
