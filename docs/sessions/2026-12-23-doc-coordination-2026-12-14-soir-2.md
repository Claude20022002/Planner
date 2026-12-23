# Session du 23 décembre 2026 (nuit et matin), coordination, 10ᵉ fiche

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir.md](2026-12-23-doc-coordination-2026-12-14-soir.md) |

## Objectif de la session

Reprendre la liste « Reste à faire » de la fiche précédente : le blocage de MOB-22, l'avenant du CV, le lot 1 de MOB-23, les écrans de B1 à B3, le plan du lot 7 et l'étude #604. Consigne de nuit du chef (2 h 12) : pas de fusion. Relire, commiter, envoyer les missions, pousser les branches relues.

## Fait

- **Blocage de MOB-22** : il ne venait pas de MOB-22 mais de l'ancien conteneur. Sur une base neuve, `espaceCoursNatifDeuxEcoles` passe 3 fois sur 3 (92 s, 101 s, 154 s).
- **Avenant de MOB-22** (Codex) : plan commité seul (`df6eca4b`). Il couvre le CV dans 0128, le stockage MinIO de la bibliothèque, T-25, une photo de 40 Ko au plus et l'ordre de l'effacement. Fiche `d195f294`. Le code est en cours chez Codex depuis 6 h 42.
- **Écrans de MOB-22** (Cursor, `feat/mob-22-ecrans`, du `9be795e8` au `554c81bc`) :
  - une photo de 256 px et 40 Ko au plus côté site ;
  - la carte « Ma fiche pour mes étudiants » ;
  - les écrans Mes cours, À propos et Flux.

  Verdict de la relecture : **à corriger** sur un point. Dans `mobile/src/cours/ficheCours.js`, `lienCourriel` accepte une adresse qui contient `?` ou `&`, ce qui permet d'injecter des champs dans le lien `mailto:`. La correction est en cours chez Cursor depuis 6 h 45. Tests relancés : site 11 sur 11, téléphone 110 sur 110.
- **Lot 1 de MOB-23** : la zone de silence du QR a été ajoutée (`9f17b21d`, 15 tests sur 15). Verdict : **prêt**. PR #610.
- **#602 (B1)** : I-3 est fermé par B1, et le `test.failing` d'isolation devient un `test` (`ea208ea1`). 11 tests sur 11 sur MySQL.
- **Écrans de B1 à B3** (#602, #605, #606) : **prêts**.
- **Lot 7 de MOB-23** : plan relu. Le chef l'a coupé en 7a et 7b, puis a visé 7a avec la migration 0129 (`804b0450`, `3ad026f4`, PR #613).
- **#604** (options de nOS et banc de l'assistant) : relue et **visée par le chef** avec toutes ses propositions (`450be212`).
- **#599 (D1 du studio)** : **prête**. La caractérisation est figée avant la refonte, et trois mutations sur quatre font échouer les tests. 268 tests du studio verts.
- **Session d'E2** : réponses du coordinateur à 1 h 56, et décisions (a) à (d) du chef. La fiche d'équipe a reçu sa vague 3 (lots P, D2 et E).
- **CI rouge commune** : l'audit des dépendances de Build Frontend refusait axios et es-toolkit.
  - Correctif court fait par Cursor : `fix/exp-audit-axios-es-toolkit`, PR #614.
  - Le verrou corrigé a été repris dans les PR #602, #605, #606, #610, #611, #599, #604, #612 et #613.
- **PR ouvertes par le coordinateur** : #611 (A4), #612 (plan de MOB-23), #613 (plans 7a et 7b), #614 (audit).
- Décisions inscrites dans `decisions.md` à 1 h 33, 1 h 56, 2 h 02 et 2 h 12. Migration 0129 réservée dans `suivi.md`.

## Vérifié

- CI à 6 h 45 : #614, #602, #605 et #611 ont leurs sept contrôles verts. #599, #606 et #610 avaient encore Test Backend et Parcours en cours.
- Toutes les branches relues sont poussées. Aucune n'a de travail non commité.

## Leçons

- Un blocage dans un `beforeAll` sur ce poste se rejoue d'abord sur une base neuve, avant d'accuser le code.
- Sur ce poste chargé, la suite d'intégration complète dépasse ses délais : il faut jouer les fichiers un par un avec `--testTimeout=400000`, et laisser la CI juger le reste.
- Contourner la relecture de `main` pour fusionner a été refusé, à juste titre. Les fusions restent au chef, même avec une consigne de nuit.

## État laissé

| Agent | Où | État |
|---|---|---|
| Codex | `mob-22-serveur`, `feat/mob-22-fiche-enseignant` | code de l'avenant (CV, T-25, photo de 40 Ko) lancé à 6 h 42 |
| Cursor | `mob-22-ecrans`, `feat/mob-22-ecrans` | correction de l'adresse de contact lancée à 6 h 45 |

## Reste à faire, dans l'ordre

1. Relire la correction de Cursor : règle d'adresse commune avec B3, pas de bouton « Écrire » pour une adresse refusée, test qui mord. Pousser ensuite `feat/mob-22-ecrans` et ouvrir sa PR.
2. Relire le code de Codex :
   - jouer 0128 (down, up, double up) et l'intégration sur une base jetable avec `--testTimeout=400000` ;
   - commiter pour lui ;
   - lui demander de refuser côté serveur les adresses de contact qui contiennent `? & # % , ; < > " ' \ /` ;
   - envoyer le contrat du CV à Cursor.
3. File de Codex : le code de 7a (migration 0129), puis E9 d'EDT-09.
4. Lot P du studio (report de #604 dans l'avenant de nOS et le module EDT) : prompt à donner au chef pour une session Claude.
5. #609 (MOT-14 P2) : à relire quand elle sortira du brouillon. Restent aussi l'essai Android de #579, le plan de MOB-19, et les travaux d'Alexis (MOB-16, #372, #446, #269).

## Ordre des fusions proposé au chef

1. #614, l'audit : il débloque la CI de toutes les autres.
2. #599 (D1), puis #608 (E2). E2 contient D1. Après le squash de #599, mettre E2 à jour depuis `main` avant de la fusionner (voir la note sur les PR empilées).
3. #602, #605, #606 (B1 à B3 et leurs écrans).
4. #610 (lot 1 de MOB-23), #611 (A4).
5. #612, #613 (plans), #604 (études), #557 (coordination). Garder toutes les lignes de `decisions.md`.

Chaque PR se fusionne seulement si ses sept contrôles sont verts.

## Commandes pour le chef de projet

```powershell
$gh = "C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe"
& $gh pr checks 614 && & $gh pr merge 614 --squash
```

Puis, une PR à la fois, dans l'ordre ci-dessus : `& $gh pr checks <numéro>`, puis `& $gh pr merge <numéro> --squash`.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, puis docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-2.md (cette fiche) et la fin de docs/plan/decisions.md (23 déc.). Écris au chef en français. Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan ; Codex n'a ni git ni réseau : tu commites pour lui. Jamais de push sur main ni de fusion ; commandes au chef avec des chemins complets. Lis l'heure avant de l'écrire. Reprends « Reste à faire » dans l'ordre : relire la correction d'adresse de Cursor (mob-22-ecrans), relire et recetter le code de l'avenant de MOB-22 chez Codex (mob-22-serveur, 0128 sur base jetable), puis 7a et E9 chez Codex, et le lot P du studio.
```
