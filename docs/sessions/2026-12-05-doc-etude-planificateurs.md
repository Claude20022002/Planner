# Session du 2026-12-05 · coordination, étude des planificateurs et solveur vendu · `doc/etude-planificateurs`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur (session `plan-b-projet-pacte-38`) |
| Chantier | hors chantier : étude et plans demandés par le chef ; missions VIT, MOT, EDT, IAG |
| Dossier de travail | `..\travaux-planner\etude-planificateurs` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; travail : `b0a905ea` |

## Objectif de la session

Analyser usenos.org, Prime Timetable, OptaPlanner et QB365 à la demande du chef, puis mettre en œuvre ses décisions : le solveur vendu seul, le style du site inspiré de nOS, la répartition du travail entre les agents et l'équipe.

## Plan

Étude sur dossier, sans code. Plans écrits puis validés par le chef par l'outil de questions : `mot-15-solveur-vendu.md` et `vit-29-style-captures.md`.

## Fait

- `3b1d169e` étude [16-planificateurs-nos-prime-qb365.md](../etude-marche/16-planificateurs-nos-prime-qb365.md) (nOS, Prime Timetable, QB365 alias TimeTableSoftware.in, OptaPlanner et Timefold).
- `54ba0155` réponses du chef : Timefold 1.35 gardé en repli, propositions P-90 à P-96 (`03-propositions.md`).
- `87c4d39f` décision « solveur vendu seul » et plan d'ensemble [mot-15-solveur-vendu.md](../conception/moteur-planification/mot-15-solveur-vendu.md) (MOT-15 API, MOT-16 benchmark, VIT-28 page).
- `1b7929fd` visa du plan MOT-15 et de ses dix propositions ; fichier `LICENSE` « tous droits réservés » à la racine ; plan [vit-29-style-captures.md](../conception/vitrine/vit-29-style-captures.md).
- `b0a905ea` VIT-29 validé et découpé ; fiches [vit-29a](../plan/missions/vit-29a.md), [vit-29b](../plan/missions/vit-29b.md), [rlufwa](../plan/missions/rlufwa.md) ; quatre lignes dans « Missions en cours » ; deux lignes de `decisions.md`.
- Hors dépôt :
  - captures du site de nOS (14 pages sur ordinateur, 3 sur téléphone, 2 vidéos), puis **archives déplacées sur le disque externe** `G:\usenos\archives-planner\` : personnages 3D (sources Blender, images du site) et captures, 19 537 fichiers, copie vérifiée fichier par fichier avant suppression des originaux (`..\travaux-planner\atelier-personnages\`, `..\travaux-planner\captures\`) ; `LIRE-MOI.txt` sur place ;
  - script des tâches `..\travaux-planner\taches-github\creer-issues.ps1` (15 issues, étiquettes par module et par personne), **non lancé** : `gh` est absent de ce poste ;
  - missions envoyées : Codex (VIT-29a, 14 h 01, `..\travaux-planner\vit-29a-composants`), agent de Cursor (VIT-29b étape 1, 14 h 01, `..\travaux-planner\vit-29b-captures`) ; brief MOT-16a déposé pour Claude n° 2 (`boites\claude-2\2026-12-05-1359-mission-mot-16a-benchmark.md`, dossier `..\travaux-planner\mot-16-benchmark-public`) ; message d'Alexis déposé dans sa boîte.

## Vérifié

- Solveur sur `main` : Timefold 1.35.0 ; `ScoreAnalysis` utilisé dans `rest/AnalyseDesRegles.java`, `@ConstraintWeight` dans trois fichiers, paquets `score.buildin` dans 9 fichiers de code et 4 de tests ; noyau présent dans `solver/…/noyau/` (34 fichiers).
- Script des issues : analyse syntaxique PowerShell sans erreur ; jamais exécuté.
- Archives : aucun fichier source absent de la copie ; les seuls fichiers en plus venaient de deux jonctions internes (`node_modules`, `dist`), retirées de la copie.
- `node scripts/verifier-neutre.mjs` : passe (aucun nom d'école en dur, 7 exceptions justifiées). Non lancés : construction du site et tests (documentation seule sur cette branche, hors `LICENSE`).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | MOB-11 (plan validé) peut-il être codé par Whissy maintenant, hors chantier ? | **oui**, après la livraison de la connexion (chef, 5 déc.) | tranchée |
| 2 | « Un compte aussi pour le planificateur » : un rôle Planificateur dans Planner, ou le compte d'achat du solveur seul ? | **les deux** : rôle avec ADM-01, compte client avec MOT-15 (chef, 5 déc.) | tranchée |
| 3 | Compte GitHub de Whissy, pour lui attribuer ses issues ? | il s'attribue seul ses issues (chef, 5 déc.) | tranchée |
| 4 | Texte de `LICENSE` | à relire par le chef avant fusion | au chef |

## État laissé

- Branche `doc/etude-planificateurs` : 5 commits plus cette fiche ; PR **#345** ouverte (premier commit seul poussé), à mettre à jour par un push.
- Branches de mission créées depuis `b0a905ea` : `feat/vit-29a-composants` (Codex au travail), `feat/vit-29b-captures` (agent de Cursor au travail), `etude/mot-16-benchmark-public` (attend Claude n° 2).
- `G:\usenos\` : site de nOS (Codex) et `archives-planner\`.

## Reste à faire, dans l'ordre

1. Relever les sorties de Codex (VIT-29a étape 1) ; dès son hachage, envoyer l'étape 2 à l'agent de Cursor (VIT-29b), en faisant fusionner la branche 29a dans 29b.
2. Relire les deux branches (skill `relecture-branche`) ; choisir avec le chef les pages des illustrations (question 1 de la fiche 29a).
3. Solveur (coordinateur) : recette d'E2 (CX-25, livraison de Codex du 5 déc. 2 h 27 dans `boites\codex\sortie\`), puis la suite du plan d'intégration du noyau (validé le 4 déc.).
4. Relire le plan MOT-16a de Claude n° 2.
5. Après le lancement du script : vérifier les issues et répondre aux questions de Whissy et d'Alexis.

## Commandes pour le chef de projet

```powershell
cd "C:\Users\clusa\Desktop\Github Project\travaux-planner\etude-planificateurs"
git push origin doc/etude-planificateurs
winget install --id GitHub.cli
gh auth login
& "C:\Users\clusa\Desktop\Github Project\travaux-planner\taches-github\creer-issues.ps1"
```

Le brief de Claude n° 2 est à donner à la session du second abonnement : « lis ..\travaux-planner\boites\claude-2\2026-12-05-1359-mission-mot-16a-benchmark.md ». Le prompt de RLufwa est dans `docs/plan/missions/rlufwa.md` (bloc « Prompt »).

## Suite, 14 h 15 à 14 h 55 (coordinateur, nouvelle session)

- **VIT-29a** : livraison de Codex relevée (bundle vérifié, SHA-256 conforme) ; `feat/vit-29a-composants` placée sur `44e9ec34` sans toucher aux fichiers (arbre propre). Relecture : **prête pour la PR** ; construction (43 pages), 176 unitaires, 97 rendus, EP-19 et neutralité relancés ; les 11 vérifications Chromium crues sur parole.
- **Chef (outil de questions)** : les trois illustrations aux placements proposés ; `LICENSE` au nom d'**une société**, raison sociale **non encore donnée** (fichier inchangé).
- Placements réels : Comparer (« Pourquoi Planner ») et la section Contact de l'accueil ; pas de page À propos, la troisième illustration attend.
- **VIT-29b** : étape 1 relue (`5712f3b6`, `56fc8f59`, 24 captures fictives) ; captures arabes retirées (écran qui n'existe pas) ; **étape 2 lancée à 14 h 40** chez l'agent de Cursor (pid 24320). Le message déposé avait ses accents abîmés par Windows PowerShell 5 : réparé aussitôt ; lancer `envoyer.ps1` depuis PowerShell 7.
- **Solveur** : la recette d'E2 était déjà faite (#339 fusionnée la nuit). **E3 (CX-26)** écrite (`d9d81502` sur `etude/mot-14-banc-solveur`, local) et **lancée chez Codex à 14 h 35** (pid 33472, `feat/mot-14-traduction` depuis `0d06663a`). **E3b** : 18 problèmes de `probleme.js` recueillis sans modifier le dépôt, dans `..\travaux-planner\mot-14-e3b-problemes\` ; complément déposé dans la boîte de Codex (sans lancement).
- Hors dépôt : base `planner_mysql_e3b` (port 3361) et dossier détaché `e3b-produit` dans le dossier temporaire de la session, jetables.

### Questions au chef

| N° | Question | Proposition | État |
|---|---|---|---|
| 5 | Raison sociale exacte de la société titulaire de `LICENSE` | — (le chef la donne) | au chef |
| 6 | Deux régimes, contraintes déclarées et marge active aussi depuis `probleme.js` (donnée de test de plus) ? | non pour E3 : les instances générées et `concordance-declarees.json` les couvrent | au chef, non bloquante |

### Reste à faire, dans l'ordre

1. Rapport de Codex sur CX-26 (`boites\codex\sortie\`) : relever le bundle vers `refs/codex/cx-26`, recette (concordance, empreintes, mutants, `mvn test` et image par Docker), puis lui faire traiter le complément E3b s'il ne l'a pas lu.
2. Rapport de l'agent de Cursor sur l'étape 2 de VIT-29b : relecture (fusion de 29a, `FaqRole` supprimé, captures `ar-*` retirées, EP-19 avant et après), question du quiz au chef.
3. `LICENSE` dès la raison sociale reçue.
4. Relire le plan MOT-16a de Claude n° 2 ; issues GitHub après le lancement du script.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, fin-de-session).
Lis AGENTS.md, docs/plan/README.md, puis docs/sessions/2026-12-05-doc-etude-planificateurs.md
(branche doc/etude-planificateurs, PR #345, dossier ..\travaux-planner\etude-planificateurs),
section « Suite, 14 h 15 à 14 h 55 » d'abord. Décisions du 5 déc. : dernières lignes de docs/plan/decisions.md.
En cours : Codex sur E3 (CX-26, feat/mot-14-traduction, tâche bench/tasks/TASK-CX-26-traduction.md du banc) ;
agent de Cursor sur l'étape 2 de VIT-29b (feat/vit-29b-captures). VIT-29a est prête pour la PR (44e9ec34).
D'abord : boites\envoyer.ps1 -Etat (depuis PowerShell 7), puis relève boites\codex\sortie et boites\cursor\sortie,
et fais la recette de CX-26 (bundle, concordance, empreintes, mvn test et image par Docker) et la relecture de 29b.
Questions au chef : raison sociale de la société titulaire de LICENSE ; traits de E3b non couverts (non bloquant).
Règles : pas de code hors d'un plan validé ; jamais de push ; décisions simples tranchées par toi
et écrites dans decisions.md (« (coordinateur) ») ; le reste au chef par l'outil de questions.
```
