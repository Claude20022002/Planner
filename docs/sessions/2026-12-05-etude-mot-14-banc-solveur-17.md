# Session du 2026-12-05 (2 h 10 à 4 h 15) · preuve de QUA-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 1 |
| Chantier | QUA-14 (correctif hors chantier), relais au coordinateur de nuit (Claude n° 2) |
| Dossiers de travail | `..\travaux-planner\qua-14-parcours-minuit` (Cursor, lu et lancé, rendu propre) ; `..\travaux-planner\qua-14-preuve-rouge-c1` (le mien, détaché sur `73540f2f` avec les 4 fichiers de test de `main`, pour le rouge ; rangé) |
| Suite de | `2026-12-05-etude-mot-14-banc-solveur-16.md` |

## Fait

La session précédente a été coupée à 02 h 09 : sa suite complète s'est arrêtée à 30/124, la preuve verte n'a pas tourné, et le conteneur `hestim-solveur-parcours` est resté sur 8091 (un nouveau lancement échoue alors en 11 s, « 8091/health is already used »). Conteneur retiré, puis tout relancé en **processus détachés** (`Start-Process`), qui survivent à une coupure de session.

## Preuve de QUA-14 : résultats

Branche `fix/qua-14-parcours-minuit`, tête `73540f2f` (non poussée ; 90 commits derrière `origin/main`, fusion sans conflit d'après `git merge-tree`).

| Épreuve | Résultat |
|---|---|
| **Suite complète** sur le correctif (02:12 à 02:57 UTC, 45,1 min) | **120 réussis, 3 échoués, 1 non lancé**. `appelApresCoup` et `appelHorsLigne` **verts** (au premier passage, ils échouaient par « fetch failed », dû au port 5061). Détail des échecs ci-dessous |
| Le « did not run » | `iiia.spec.cjs:30` : le projet `iiia` dépend du projet `chromium` (`playwright.parcours.config.cjs`) et ne part pas si un test de `chromium` échoue. Même cause au premier passage. Pas un défaut |
| `appel.spec.cjs:15` (faux rappel « se termine à 24:00 et l'appel n'a pas été fait ») | rouge dans la suite, **vert relancé seul** sur le correctif (02:58 à 03:02) et vert avec les tests de `main` (03:02 à 03:06). Non reproductible ; le correctif ne touche ni ce test ni ce qu'il lit (`outils.cjs` : ajouts seulement ; la séance de l'enseignante est inchangée dans `donnees.mjs`) |
| `personnes.spec.cjs:7` (bouton « Ajouter un … » jamais stable, délai de 30 s) | rouge dans la suite (dark 390 et dark 1280), rouge seul sur le correctif (light 390, dark 1280), **rouge aussi avec les tests de `main`** (dark 390). Instabilité antérieure au correctif, variante différente à chaque passage ; poste chargé (Codex sur CX-25) |
| **Vert en décalage négatif** (`America/Sao_Paulo`, 02:57:30) | **sauté** : la suite a fini à 02:57:27, trop tard pour le départ. Remplacé par les deux lignes suivantes |
| **Vert en décalage positif** (`+20:30`, minuit local à 03:30 UTC, départ 03:27:30), correctif | **vert** : 2 réussis (3,0 min), après le passage de minuit local (`attenteMinuit.mjs` échoue si minuit n'est pas franchi) |
| **Rouge en décalage positif** (`+20:00`, minuit local à 04:00 UTC, départ 03:57:30), tests de `main` (4 fichiers) dans mon dossier détaché | **rouge** : `appelApresCoup.spec.cjs:11` « Expected: 1, Received: 2 » et `appelHorsLigne.spec.cjs:15` « Expected: 200, Received: **409** », les deux échecs de la CI du 4 déc. au soir, reproduits en local |

Le fuseau à décalage fixe : `config/fuseau.js` accepte tout nom qu'`Intl.DateTimeFormat` accepte, et Node 22 accepte `+HH:MM` (`timeZoneName: "longOffset"` rend `GMT+20:30`, que `services/etablissement/horloge.js` lit). Aucun fuseau IANA à décalage ≥ 0 n'a son minuit avant 10 h UTC (Kiritimati) ; le décalage fixe donne un minuit à l'heure voulue, avec le même calcul que le serveur.

**Verdict : preuve complète.** Rouge sur les tests de `main` et vert sur le correctif, dans le même décalage positif, le 409 compris (le rouge en décalage négatif de la fiche 16 ne couvrait que `appelApresCoup`). Suite complète : aucun échec imputable au correctif ; deux instabilités antérieures notées (`personnes.spec.cjs`, toujours ; `appel.spec.cjs:15`, une fois). En CI, le run de `main` `47469215289` (`a1f745cb`, 02:43) a ses parcours verts.

Pour le coordinateur, hors QUA-14 : dans ce même run, le job **« Publier solver » a échoué** (Maven ne résout pas `spring-boot-starter-parent` pendant `dependency:go-offline`, 03:10 UTC) ; erreur réseau probable, à relancer.

## Commandes

Scripts hors dépôt, dans `C:\Users\clusa\AppData\Local\Temp\claude\s\197635970573\scratchpad\` : `parcours-qua14.ps1` (celui de la fiche 16, plus `-Json` et `-Dossier`), `pilote.ps1` (suite puis preuves aux heures fixées), `pilote-rouge.ps1`, `sous-ensemble.ps1` (quelques fichiers, projet `chromium`). Avant chaque lancement : `docker rm -f hestim-solveur-parcours`. Journaux dans le même dossier : `suite-qua14-3.log`, `suite.json`, `sous-ensemble-correctif.log`, `sous-ensemble-main.log`, `preuve-verte-positive.log`, `preuve-rouge-positive.log`.

## En cours, chez qui

| Qui | Quoi |
|---|---|
| Claude n° 2, coordinateur de nuit | QUA-14 est à lui : relecture, mise à jour sur `main`, PR, fusion. CX-25 (Codex), R14 |
| Claude n° 1 | R14, révision après contestation (mission du coordinateur, 03:07) |

Le dossier `..\travaux-planner\qua-14-preuve-rouge-c1` est rangé (jonctions `node_modules` retirées par `rmdir`, sans suivre le lien, puis `git worktree remove`). Le dossier de Cursor est propre (`git status` vide), sur `73540f2f`.

## Prompt de reprise (remplace les précédents)

> Tu es **Claude n° 1** sur Planner, session de nuit du 5 déc. 2026. **Le coordinateur est Claude n° 2** (autre abonnement, invisible à `ListAgents`) : il gère Codex et Cursor, et lui seul fusionne. Lis `AGENTS.md`, `..\travaux-planner\coordination-2026-12-05\docs\sessions\PROMPT-REPRISE-2026-12-05-nuit.md`, puis cette fiche (`docs/sessions/2026-12-05-etude-mot-14-banc-solveur-17.md` dans `..\travaux-planner\mot-14-banc-solveur`).
> 1. La preuve de QUA-14 est rendue (rapport `boites\claude-1\sortie\2026-12-05-0415-preuve-qua14.md`) ; QUA-14 est au coordinateur.
> 2. Mission en cours : **R14, révision après contestation** (`boites\claude-1\entree\2026-12-05-0307-r14-revision.md` ; objections dans `boites\claude-2\2026-12-05-0211-r14-corrections.md`), sur `etude/mot-14-recherche` (dossier `mot-14-recherche`) : recherche, prototype mesuré hors dépôt, sans code du noyau dans le dépôt, sans serveur, commits locaux **non poussés** (le coordinateur relit et pousse). Sa fiche de session est sur cette branche-là.
> 3. Ensuite, lire `..\travaux-planner\boites\claude-1\entree\` et prendre les tâches du coordinateur, une à la fois, avec plan validé, branche, périmètre d'écriture et fiche de session. Ne touche ni à la page de connexion (Whissy), ni à `suivi.md`, ni à `decisions.md`. Ne fusionne rien, ne relance ni Codex ni Cursor.
>
> Aucune ligne de co-auteur Claude. Rien de réel dans le dépôt. Fiche de session après chaque étape (45 minutes au plus).
