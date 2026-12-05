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

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, fin-de-session).
Lis AGENTS.md, docs/plan/README.md, puis cette fiche :
docs/sessions/2026-12-05-doc-etude-planificateurs.md (branche doc/etude-planificateurs, PR #345,
dossier ..\travaux-planner\etude-planificateurs).
Décisions du chef du 5 déc. dans docs/plan/decisions.md (dernières lignes) : Timefold 1.35 en repli
et fin du noyau ; solveur vendu seul en API hébergée avec benchmark public (plan mot-15-solveur-vendu.md,
validé) ; style du site comme nOS (plan vit-29-style-captures.md, validé) ; répartition : site à Codex
(VIT-29a) et à l'agent de Cursor (VIT-29b), solveur au coordinateur et à Claude n° 2 (MOT-16a),
tâches de l'équipe dans les issues GitHub, prompt de RLufwa dans docs/plan/missions/rlufwa.md.
D'abord : relève boites\codex\sortie et boites\cursor\sortie ; à l'étape 1 de VIT-29a, envoie l'étape 2
de VIT-29b (envoyer.ps1). Puis le solveur : recette d'E2 (CX-25) et la suite de l'intégration du noyau.
Question au chef en attente : relecture du fichier LICENSE. Tranché le 5 déc. : MOB-11 à Whissy après
la connexion ; rôle Planificateur (ADM-01) et compte client du solveur (MOT-15).
Règles : pas de code hors d'un plan validé ; jamais de push ; décisions simples tranchées par toi
et écrites dans decisions.md (« (coordinateur) ») ; le reste au chef par l'outil de questions.
```
