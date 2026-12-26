# Session du 2026-12-03 (nuit, suite) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-6.md` |

## Objectif de la session

Appliquer les réponses du chef (21 h 48, puis 23 h 00 et 23 h 30, confirmées par l'outil de questions) : confirmer CX-17, intégrer CX-18, coder E1 à E3 de la LNS, préparer le protocole, lancer la marge.

## Plan

Pas de code du coordinateur ; critères écrits avant chaque mesure (`docs/REFERENCE_SOLVERS_STUDY.md` § 1 septies, commité `1e607339` avant le lancement).

## Fait

| Objet | Où |
|---|---|
| **CX-17 confirmée** (3 000 000 coups, 15 blocs, serveur libre) : tous les critères tiennent ; échec à 600 000 coups affiché | § 1 septies, `f28cd709` |
| CX-18, CX-18b **intégrées** au banc | `57d70ed9` |
| CX-20 (E1 à E3) : une mission mal écrite (h12) corrigée sur objection de Codex ; recette, CX-20b (tests), **intégrées** | `2b67bee3`, `bench/tasks/TASK-CX-20*.md` |
| CX-17 et CX-17b **intégrées** (chef) | `cb030a4d` |
| Protocole étendu, **proposition** : H7, contextes, note sur 10 par contexte ; § 7 encore ouvert | `docs/PROTOCOL-EXTENSION.md` |
| Décisions du chef inscrites | `decisions.md`, branche `doc/coordination-2026-12-02` (`958ee37b`) |
| Marge, étape 3 : fiche de mission, branche mise à jour depuis main (`ece7910f`), Codex lancé à 23 h 44 | `docs/plan/missions/mot-14-marge.md` (branche de coordination) |

## Vérifié

- Suite complète du banc après CX-18 : 513 réussis. `bench/kernel` et `bench/moves` après CX-20 et CX-17 : **300 réussis**. Suite complète sur la réunion : **670 réussis**, 1 916 sous-tests.
- Réunion CX-17 + CX-20 : 63 empreintes sans calendrier identiques à l'avant-CX-17 sur 63 (sept stratégies, S1 à S3) ; 42 fenêtres **datées** (1, 2 et 8 dates) : 0 gelée déplacée, 0 infaisable.
- CX-20 : 224 fenêtres à part (12 000 et 60 000 coups), 0 gelée déplacée ; mutants du coordinateur : 8 tués sur 11 après CX-20b, 3 restants expliqués dans `STATUS.md`.
- Non vérifié : les latences de CX-18 (mesurées par Codex seul) ; le clavier de CU-03 dans un navigateur.

## Questions

Reste ouvert : § 7 de `PROTOCOL-EXTENSION.md` (X de H7, formule de l'adaptation, calendrier dans le protocole, mention des paramètres supposés) ; R8 de Claude n° 2 (six systèmes, un synchroniseur), **choix d'architecture du chef**, pas relu ; questions de R9 § 5 à lui présenter avec la maquette ; trois fichiers de `bench/` dans `mot-14-tableau`, laissés.

## Reste à faire

1. **Plan d'intégration du noyau au produit** (chef : « Oui, écris le plan »), conception sans code, à valider ; préalable à la note. Question Q12 : `n_unplaced` accepté, non codé.
2. **Marge suspendue par Codex avant tout code** (23 h 50) : questions 2 et 3 de la fiche de mission au chef ; question 1 (chemins, `deploiement.js`) réglée par le coordinateur ; 200 cas de concordance dans `boites\codex\sortie`. CU-04 chez Cursor, lancée par une autre session, à relire. Puis recette de la marge (étape 3) : rapport dans `boites\codex\sortie\` ; suite complète du serveur à relancer par le coordinateur (base MySQL locale), migration 0100.
3. Relire R7 à R9 (Claude n° 2, `b5aae8fc`) et, quand ils viendront, R10 puis R11 ; présenter R8 et R9 § 5 au chef.
4. Protocole étendu : § 7, puis report dans `PROTOCOL.md`, **gel par le chef** dans un commit à part.
5. Étude du coût à 1 date (hypothèse du chemin rapide, § 1 septies), sans code.

## Commandes pour le chef de projet

```powershell
cd "C:\Users\clusa\Desktop\Github Project\travaux-planner"
git -C mot-14-banc-solveur push
git -C mot-14-recherche push
git -C mot-14-fenetres push -u origin etude/mot-14-fenetres
git -C coordination-2026-12-02 push
git -C mot-14-marge-deploiement push
```

## Prompt de reprise

```text
Tu reprends MOT-14 (coordinateur et agent principal) sur etude/mot-14-banc-solveur, dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\mot-14-banc-solveur.
Lis AGENTS.md, docs/sessions/PROMPT-REPRISE-2026-12-04.md (garde-fous), puis la fiche docs/sessions/2026-12-03-etude-mot-14-banc-solveur-7.md, bench/tasks/STATUS.md et docs/plan/decisions.md (branche doc/coordination-2026-12-02).
Vérifie l'état avant de relancer quoi que ce soit (envoyer.ps1 -Etat ; git log de chaque branche ; serveur libre).
Suite : « Reste à faire », dans l'ordre : plan d'intégration du noyau (sans code), recette de la marge de Codex, relecture de R7 à R9, protocole § 7 avec le chef.
Règles : jamais de git push, aucune ligne de co-auteur Claude, une campagne à la fois sur le serveur, rien de lourd ailleurs pendant une mesure.
```
