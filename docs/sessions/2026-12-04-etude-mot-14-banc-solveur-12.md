# Session du 2026-12-04 (fin de matinée, 10 h 55 à 12 h 10) · MOT-14 et coordination · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT ; document de produit hors chantier, à la demande du chef |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-11.md` |

## Fait

| Objet | Où |
|---|---|
| **CX-22b importée** (`refs/codex/cx-22b`, `8fc73067`) : Q40 dans le noyau, test de Q39 | `etude/mot-14-epinglees` |
| Couverture de s09 portée par l'épreuve dédiée de Q40 (question 1 de CX-22b) | `517f30e7` |
| **Q40 dans les modèles MILP et CP-SAT** : une séance à distance ne situe personne, même avec une salle | `f19e2a84` |
| Décisions du chef (Q40, campus, Planification, Suivi, code EDT, actions gratuites, modules vendus) inscrites | `doc/coordination-2026-12-02`, `74512ca0`, `83ee4c6f`, `e979fbf2` |
| **Parcours et applications**, versions 2 puis 3 : actions de chaque rôle dans chaque module ; applications relevées chez OpenEduCat, Go4School et Odoo ; questions 1 à 15 | `doc/parcours-applications`, `07669ddf`, `5a88e1e5` |
| Audit de l'espace enseignant (Cursor) reçu : `7e7c86d5` | `doc/espace-enseignant-audit` |
| Étude de parité Classroom, Moodle et Teams (Codex) importée du bundle (empreinte vérifiée) : `e8efbfa9`, `78dda754` | `doc/parite-classroom-moodle` |
| Rapports de Claude n° 2 reçus : T1 (relecture de CX-22 et CX-22b, `c26a30a3`), T3 (R13, seuils, `ce2740e7`), T4 (R8b, campus séparés, `2a75f0a3`) | `etude/mot-14-recherche` |
| Six rapports lus et rangés dans `traites\` (Codex : 3 ; Cursor : 1 ; Claude n° 2 : 2) | `boites\` |

## Vérifié

- **CX-22b** :
  - débit sur le serveur contre `0265d7a3` (même méthode que CX-22) : 97,5 % à 101,2 % ; empreintes identiques ;
  - mutant Q39 « au plus une libre par heure » retiré : tué par `659a4f55` (relu par Claude n° 2, T1) ;
  - relecture T1 : aucun écart de justesse.
- **Q40 dans les adaptateurs** : `test_cpsat_model` et `test_adapters`, 17 sur 17 ; deux mutants tués (filtre retiré dans le MILP, `lieux()` retiré dans le CP-SAT).
- **Suite complète du banc** à `f19e2a84` (noyau, coups, vérificateur, adaptateurs, générateur) : **776 tests et 1 916 sous-tests réussis**, aucun échec (avant le correctif des adaptateurs : 2 tests et 2 sous-tests en échec).
- Commit de Cursor : la seconde ligne de co-auteur est le compte du chef (hook permis) ; aucune ligne Claude.

## Décisions du coordinateur (réversibles)

- Q33 : le mutant `dur()` → `durConstruction()` est **équivalent** (preuve de T1, point 2), tant que l'invariant de `sansMoities` reste éprouvé.
- T1, point 3 : le troisième critère (coût des placées) n'a pas d'oracle. Une mission suivra pour ajouter `objective_placed` au vérificateur et préciser le contrat du banc, avec le mutant `coutPlace = candidat.cout()`. Le contrat du banc reste interne à MOT-14.
- T1, point 4 : les deux mesures de débit proposées (`--stop-file`, construction avec paquets durs) entrent dans la recette d'E1 sur le serveur.

## À faire remonter au chef

1. **E1** (noyau hérité, Q39, Q40) : recettée et suite complète verte : prête à soumettre.
2. **Étape 5 de la marge** (plan de Cursor) : avis favorable sur ses 12 questions, sauf la 8 : `capacite_max` doit aussi valoir pour les réservations et les examens. Visa du chef nécessaire.
3. **Parcours et applications v3** : questions 1 à 15.
4. **Audit** (Cursor, 7 questions) et **parité** (Codex, 7 questions) : à lire avec la v3 ; plusieurs recoupent ses questions 2, 4, 5 et 6.
5. **Recherche** : Q41 à Q47 (seuils, R13) et Q48 à Q51 (campus, R8b). Q48 : D-20 garde un établissement à plusieurs sites ; « établissements séparés » se lit comme des sites résolus à part, reliés par le registre.
6. PR des étapes 3 puis 4 de la marge.

## Prompt de reprise

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis cette fiche (`docs/sessions/2026-12-04-etude-mot-14-banc-solveur-12.md`) dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur et l'agent principal de MOT-14. Vérifie l'état avant tout lancement (`boites\envoyer.ps1 -Etat`, `sortie\` de Codex, de Cursor et de `claude-2`). En attente :
> - les réponses du chef : E1, étape 5 de la marge, questions 1 à 15 du parcours, Q41 à Q51 ;
> - après la réponse sur E1 : la mission `objective_placed` (Codex) et les deux mesures de débit ;
> - après le visa du parcours : fichiers de module RES, SUI, EDT et plan de VEN-01 ;
> - Claude n° 2 a une file vide.
