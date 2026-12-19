# Session du 18 décembre 2026 (jour) · Coordination

| | |
|---|---|
| Fait par | Coordinateur (Claude, Opus 5.5) |
| Branche | `doc/coordination-2026-12-14-soir` |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Derniers commits | `fc189123` (relecture de MOB-17), `suivi.md` et cette fiche |

## Fait

- **Mise en ligne de la démo sur `iplanner.fr`**, commandes serveur lancées par le coordinateur avec l'accord du chef, pour ce déploiement :
  - images GHCR du commit `bf70091` ;
  - pile Planner seule, derrière le Traefik de n8n (accord de son propriétaire ; aucun conteneur de n8n touché) ;
  - `DOCUMENTS_CLE_HMAC` ajoutée à `.env.docker` ;
  - fichier provisoire `/opt/hestim-essai/sans-studylib.yml`, le temps qu'EXP-02c soit fusionnée.
- **Comptes** : premier admin (le chef), `prof.essai` et `etudiant.essai` avec mot de passe provisoire (les mots de passe ont été donnés au chef ; ils ne sont pas dans le dépôt).
- **Jeu d'essai, puis référentiel de l'école** : le jeu fictif ESS est remplacé par les classes, groupes et salles envoyés par l'école (décision du chef, 14 h 44) :
  - 43 salles gardées sur 104 lignes, 3 campus, 3 classes ;
  - `etudiant.essai` dans le groupe A de la 1re année ;
  - 23 séances publiées en décembre, que l'étudiant et l'enseignant voient (vérifié par les services de l'application) ;
  - chargeur relu par Codex, qui a trouvé un vrai défaut (le groupe aurait été créé sans sa classe parente) ;
  - sauvegarde de la base avant écriture : `/opt/hestim-essai/avant-referentiel-ecole-20261218-1444.sql.gz` ;
  - fichiers de l'école et chargeur hors du dépôt, dans `travaux-planner\donnees-terrain\2026-12-18-demo-mobile\`.
- **DOC-03 lot B** (Codex) : réponses du chef aux quatre questions, code fait et commité à la place de Codex (`2f271468` à `23a61b30`). Ces 4 commits sont **encore locaux**. Recette en cours par une session Claude d'appoint.
- **EXP-02c** (Codex, #556) : clé HMAC générée par `generer-env.sh`, `/biblio/` qui ne fait plus tomber nginx sans StudyLib. Le test mord : prouvé sur le serveur.
- **mob-essai-01** (Cursor, #558) :
  - icône de Planner ;
  - barre d'onglets au-dessus de la barre du système (pastille flottante sur iPhone, pleine largeur sur Android) ;
  - un seul onglet actif ;
  - titres des applications sur une ligne ;
  - glissé de retour sur iPhone ; sur Android, le geste du système (chef, 15 h 03).
- **MOB-16** (#559) et **STA-05** (#560) : plans visés par le chef.
- **MOB-17** :
  - plan et 8 maquettes (#561), visé par le chef (piste A, la nuée, sur les deux écrans) ;
  - code (#562) relu, conforme.
- **APK** : `C:\pb\planner-iplanner-essai02-mob17-arm64.apk`, construit depuis #558 et #562 réunies dans un dossier provisoire, aujourd'hui supprimé. Un défaut de l'init script de construction est corrigé (mémoire `apk-local-windows`).
- **Crochets d'Impeccable** dans Cursor renommés en `hooks.json.desactive` (accord du chef) : ils bloquaient l'agent.

## Vérifié

- Le serveur répond à l'application. L'étudiant et l'enseignant voient chacun 23 séances.
- Les APK : `fr.iplanner.app`, libellé « Planner », `https://iplanner.fr`, code de MOB-17 présent.
- MOB-17 : Jest 1 204 tests verts, ESLint 0 erreur, 8,6 Ko ajoutés.

## Ce qui attend

1. **Le chef** :
   - pousse les 4 commits de DOC-03 lot B : `git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\doc-03-lot-b" push origin feat/doc-03-avenant-1-site` ;
   - pousse cette branche (`git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir`) ;
   - supprime `C:\opt` sur son PC (`Remove-Item -Recurse -Force C:\opt`). C'est un dépôt git vide sans secret, laissé par le collage du déploiement ; le garde-fou de Claude refuse cette suppression.
2. **Recettes** de DOC-03 lot B et de VSC-15b par la session d'appoint (`..\travaux-planner\recettes-18-dec`, mission `docs/plan/missions/recettes-18-dec.md`). Relire son rapport, puis rendre un verdict sur `feat/doc-03-avenant-1-site`.
3. **Ordre de fusion du mobile** : #552, puis #558 (commit de fusion, pas de squash) ; #553, #554 et #562 indépendantes ; ensuite `feat/mob-ab-c` vers `main` (#457).
4. **Après la fusion d'EXP-02c (#556)** : redéployer sans `sans-studylib.yml` (autorisation du chef à redemander pour les commandes serveur).
5. **STA-05** : code après la fusion de VSC-15b ; réserver le numéro de migration.
6. **MOB-16** : lots de code après l'accord d'Alexis sur les fichiers de navigation partagés. Demander au chef avant de lancer.
7. **Défaut déjà là** sur `feat/mob-ab-c` : à 320 px dans le rendu web, l'œil du mot de passe sort du champ (`TextInput` sans `minWidth: 0`). À corriger dans un lot du mobile, avec son test.
8. **Traefik** essaie des certificats pour des sous-domaines sans DNS (`fichiers.`, `quiz.`) : sans effet, mais un fichier de surcharge dédié est à prévoir (question de Codex).

## Prompt de reprise

```
Tu es le coordinateur de Planner (skills coordination et relecture-branche ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir, dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 18 décembre 2026, 16 h 44 »), puis la fiche docs/sessions/2026-12-18-doc-coordination-2026-12-14-soir-2.md. Fais le tour d'état : gh pr list (PR #552 à #562), branches distantes, boîtes de Codex et de Cursor (travaux-planner\boites\), dossier travaux-planner\recettes-18-dec.

Priorités :
(1) Le rapport de recette de DOC-03 lot B et de VSC-15b par la session d'appoint (mission docs/plan/missions/recettes-18-dec.md) : verdict sur feat/doc-03-avenant-1-site (4 commits à pousser par le chef) et sur VSC-15b.
(2) Ordre de fusion du mobile, à donner au chef : #552 puis #558 (commit de fusion, pas de squash), #553, #554 et #562 ; vérifier la CI avant chaque fusion.
(3) Après la fusion d'EXP-02c (#556), préparer le redéploiement de iplanner.fr sans /opt/hestim-essai/sans-studylib.yml (le chef autorise ou lance les commandes serveur ; SSH par C:\Windows\System32\OpenSSH\ssh.exe, le compte debian du serveur (adresse hors du dépôt) ; trois fichiers compose, voir docs/recette/mise-en-ligne-debian-demo.md).
(4) STA-05 : réserver le numéro de migration et confier le code quand VSC-15b est fusionnée. MOB-16 : demander au chef l'accord d'Alexis avant les lots.
(5) Correctif mobile à planifier : l'œil du mot de passe hors du champ à 320 px (rendu web).

Contraintes : aucun git push ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\) ; ne jamais filmer la frappe d'un mot de passe ; Codex et Cursor passent par leurs boîtes (envoyer.ps1), jamais de sous-agent Claude à leur place ; écrire au chef en français.
```
