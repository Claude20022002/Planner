# Session du 2026-12-04 (matin, 9 h 45 à 10 h 05) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-9.md` |

Demande du chef : « répartis les tâches entre les agents pour que l'on avance ».

## Fait

| Objet | Où |
|---|---|
| **CX-21b recettée, acceptée** : bundle importé dans `refs/codex/cx-21b` puis branche avancée (`14003545`), fichiers du dossier identiques au bundle | `etude/mot-14-epinglees` |
| Question 1 de Codex (grille vide) tranchée : `[0, 0]` dans le rapport, `InputError` seulement dans une comparaison (coordinateur, réversible) | message CX-22 |
| **Q39 appliquée** au vérificateur et au contrat (§ 3.8, table d'héritage) : `64851f0c` | `etude/mot-14-epinglees` |
| **CU-04b recettée, acceptée** (`29109001`, `6688567e`), captures non refaites (écart connu) | `etude/mot-14-tableau` |
| Marge, étape 4 : branche `feat/mot-14-marge-solveur` depuis `d3c09b2e`, essai Timefold `f003c9a3` repris (`84fcd963`) | `..\travaux-planner\mot-14-marge-solveur` |
| **CX-22** envoyée à Codex à 9 h 54 (pid 29248), effort xhigh | `boites\codex\entree` |
| **Marge, étape 4, partie Node** envoyée à Cursor à 9 h 54 (pid 11084) : `tolerance` et `hard_cap` dans `probleme.js`, limite dans `comptages.js` | `boites\cursor\entree` |

## Vérifié

- CX-21b : 408 tests et 1 916 sous-tests (`bench/verifier`, `bench/adapters`, `bench/generator`). Mes trois mutants (D3 avant D4, meilleure feuille au lieu de la pire, coût inversé) sont tués.
- Q39 : `bench/verifier` donne 143 tests et 1 862 sous-tests. Trois mutants sont tués : l'ancienne règle (2 échecs), « une libre par heure » retirée (1 échec), « toujours héritée » (4 échecs). Le mutant existant `seule-lecon-fautive` est repointé.
- CU-04b : `node --test dashboard/tests/*.test.js` donne 56 réussis sur 56. Deux mutants injectés dans une copie à moi (seuil 599, garde des épinglées retirée) sont tués, avec 2 échecs de plus chacun.
- Étape 4 : `mvn test` dans `maven:3.9-eclipse-temurin-21`, 66 tests, 0 échec. `capaciteSalle.test.js` donne 13 sur 13 dans le nouveau dossier (`node_modules` lié à celui de `mot-14-marge-recette`, même verrou).

## Non vérifié

- **Q39 décidée par le chef** : je ne l'ai lu que dans `etude/mot-14-recherche` (`ETAT.md`, « Q39 : proposition suivie »), pas dans `decisions.md`. Le chef doit la confirmer. Sinon, il faut défaire `64851f0c`.
- Push de `cee1a2c0`, PR de la marge (étape 3) : `gh` est absent de ce terminal.

## Répartition

| Agent | Tâche | Branche | Suite |
|---|---|---|---|
| Codex | CX-22 (E1, noyau) | `etude/mot-14-epinglees` | recette, débit sur le serveur, E1 au chef |
| Cursor | marge, étape 4 (Node) | `feat/mot-14-marge-solveur` | recette, puis essai de bout en bout (MySQL et solveur) par moi |
| Coordinateur | recettes, mesure de débit, essai de bout en bout, protocole | — | — |

## Prompt de reprise

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis cette fiche (`docs/sessions/2026-12-04-etude-mot-14-banc-solveur-10.md`) dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur et l'agent principal de MOT-14. Ne relance rien avant d'avoir vérifié l'état (`boites\envoyer.ps1 -Etat`, `sortie\` de Codex et de Cursor). En attente : le rapport de CX-22 (Codex, bundle vers `refs/codex/cx-22`), puis la recette, la mesure de débit sur le serveur (point d'arrêt : plus de 5 % de perte) et E1 soumise au chef. Le rapport de l'étape 4 de la marge (Cursor, `mot-14-marge-solveur`), puis la recette et l'essai de bout en bout. La confirmation de Q39 par le chef (`64851f0c`).
