# Session du 2026-12-03 (matinée, clôture) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-2.md` (détail de la matinée) |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |

## État laissé

| Objet | État |
|---|---|
| Campagne `starts` | serveur, lancée à 6 h 33, 205 calculs sur 340 à 10 h 16. `design` complet et analysé ; `noise` complet et analysé, commités (`starts-design-noise.serveur-1.jsonl`) ; `confirm` en cours (fin vers 13 h), **jamais lu** |
| Règle de choix | **noyau seul**, écrite et commitée (`767e5db1`, `docs/REFERENCE_SOLVERS_STUDY.md` § 1 ter) avec ses quatre critères d'échec |
| Codex | libre. CX-08 à CX-12 vérifiées et fusionnées dans le banc |
| Marge de capacité | banc, noyau (fusionnés), Timefold (`etude/mot-14-marge-timefold`, sans fusion, image locale `planner-solver:mot-14-marge`) ; trois écritures d'accord ; aperçu 11 → 16 sur 27 (avant l'ajustement des amphis) |
| Comptages | `feat/mot-14-comptages` (`bfec1ef7`) puis `feat/mot-14-comptages-fins` (`9964990b`), phrases visées : **à pousser et fusionner par le chef, dans cet ordre** |
| Essai OR-Tools | `etude/mot-14-ortools-java`, fini, jamais fusionné |
| Serveur | dépôt du serveur à `e05a2e5d` : **ne pas le mettre à jour avant la fin de `starts`** ; n8n et voisins inchangés |

## Décisions du chef (3 déc.)

OR-Tools hors du produit ; comptages portés, avertir sans bloquer, phrases visées ; marge de capacité (cours +10 % et 5 places, amphi +10 % sans plafond en places, labo, info et atelier 0 % ; coûts 2, 6, 18 ; passe finale), banc et
moteurs d'abord, **déploiement et saisie par un plan à part** ; calendrier : dates **par groupe et par cours et groupe, la seconde l'emportant**, plan de conception **maintenant**, avant la LNS et l'arrêt. Réponse d'Icons8 : `decisions.md`.

## Questions ouvertes

| N° | Question | État |
|---|---|---|
| 1 | Suite du message du chef sur le calendrier (« chaque groupe ne commence pas forcément à la même date et certaine… ») | **à demander**, puis à inscrire dans `docs/PARAMETER_CATALOG.md` § E |
| 2 | Telegram : `@ClaudeCode2002_bot` sans message (vérifié à 5 h 53 et à 7 h 04, non revérifié depuis) | le chef écrit au bot, puis poser `notify.env` |
| 3 | Collaborateur et modélisation (« Whissy ») : modélisation des personnages supposée ; à confirmer | voir `decisions.md` et `..\travaux-planner\atelier-personnages\LISEZMOI.md` |

## Reste à faire, dans l'ordre

1. Fin de `starts` (`noise` est fait) : `confirm` contre les critères du § 1 ter ; rapatrier et commiter `starts.serveur-1.jsonl`.
2. **Plan de conception du calendrier du supérieur** (L, migration ; `docs/conception/moteur-planification/`, branche à part) : questions numérotées, modèle des semaines actives et des segments, volume → nombre de séances, dates par groupe et par
   cours et groupe, saisie, déploiement, comptages par segment, coût mesuré sur le noyau, étapes. **Aucun code avant « validé ».**
3. Mesure avant/après de la marge et de CX-10 sur le serveur (étalonnage, descente), machine libre ; puis plan du déploiement et de la saisie de la marge (huit contrôles au moins, migration, numéro à demander).
4. Niveau moyen : vérifier le blocage possible du recuit ; règle des trous en minutes ; pas de temps.
5. Ensuite : LNS, arrêt selon le progrès, protocole étendu puis gel.
6. Hors solveur : PR à relever (`gh` absent de la session), `fix/mot-14-score-stable` non fusionnée, ADM-11 (0098), J1, COU-12 et COU-02, CU-02.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-comptages" push -u origin feat/mot-14-comptages
git -C "..\travaux-planner\mot-14-comptages-fins" push -u origin feat/mot-14-comptages-fins
git -C "..\travaux-planner\mot-14-banc-solveur" push
git -C "..\travaux-planner\coordination-2026-12-02" push
git -C "..\travaux-planner\mot-14-marge-timefold" push -u origin etude/mot-14-marge-timefold
git -C "..\travaux-planner\mot-14-ortools" push -u origin etude/mot-14-ortools-java
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner et l'agent principal de MOT-14 (désigné par le chef). Lis AGENTS.md, les skills coordination et
optimisation-emploi-du-temps (branche etude/mot-14-banc-solveur), puis, dans ..\travaux-planner\mot-14-banc-solveur :
docs/sessions/2026-12-03-etude-mot-14-banc-solveur-3.md (état et ordre du travail), docs/REFERENCE_SOLVERS_STUDY.md (§ 1 bis et 1 ter),
docs/PARAMETER_CATALOG.md (§ D et E), bench/BENCHMARK_CONTRACT.md v1.2, bench/tasks/STATUS.md. Décisions : docs/plan/decisions.md (3 déc.)
dans ..\travaux-planner\coordination-2026-12-02. Priorité du chef : LE SOLVEUR, supérieur privé d'abord.
Le chef t'autorise à lancer les commandes du serveur partagé (ssh depuis PowerShell, voir ta mémoire ; jamais de sudo, ne jamais toucher n8n,
aucune adresse dans le dépôt) ; attendre par boucles courtes, la liaison se coupe.
D'abord : 1) campagne starts (~/planner-bench/etat/starts.log ; resultats-starts.tar.gz à la fin) : noise est fait ; lire confirm une fois la campagne finie,
contre les quatre critères d'échec écrits au § 1 ter ; commiter les résultats, voisins inchangés ; 2) demander au chef la suite de son message
sur le calendrier, puis écrire le PLAN DE CONCEPTION du calendrier du supérieur (heures par cours, début et fin, dates par groupe et par cours et
groupe, la seconde l'emportant) : questions numérotées avec proposition, aucune ligne de code avant « validé » ; 3) marge et CX-10 mesurées
sur le serveur après la campagne (ne pas mettre à jour son dépôt avant la fin) ; plan à part du déploiement et de la saisie de la marge ;
4) blocage du niveau moyen, trous en minutes, puis LNS, arrêt, protocole étendu et gel. Codex est libre : missions par sa boîte (envoyer.ps1,
« ne range que CE message »), bundles importés par git fetch vers refs/codex/…, tests et mutants rejoués avant fusion.
Les instances paires d'ITC-2007 restent scellées. Rien n'est un verdict tant que le protocole n'est pas gelé. Jamais de git push ni de fusion
sur main ; machine libre pour mesurer ; fiche de session à la fin.
```
