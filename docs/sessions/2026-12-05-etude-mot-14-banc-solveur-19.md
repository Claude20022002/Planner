# Session du 2026-12-05 (10 h 50 à 11 h 05) · documents vivants : le noyau est dans `solver/` · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 1 |
| Chantier | MOT-14 (suite de la bascule, fiche 18) |
| Demande | coordinateur de nuit, `boites/claude-1/entree/2026-12-05-0525-doc-noyau.md` (S, documentation seule, validée par le coordinateur) ; le chef a dit « vas-y » à 10 h 50 |
| Périmètre | `docs/MODELE_MATHEMATIQUE.md`, `docs/MATRICE_ECARTS.md`, `docs/PARAMETER_CATALOG.md`, cette fiche ; aucune fiche, tâche passée ni note de recherche datée |
| Suite de | `2026-12-05-etude-mot-14-banc-solveur-18.md` |

## Fait

| Commit | Détail |
|---|---|
| `c940c719` | **K** = `solver/src/main/java/ma/hestim/solver/noyau/` dans les trois documents (et **T** = `solver/…/solver/` hors `noyau/`) ; les 40 citations de lignes K remises sur le code actuel ; deux constats mis à jour |

Seuls ces trois documents vivants citaient `bench/kernel/java/` (recherche dans tous les `.md`). `REFERENCE_SOLVERS_STUDY.md` cite `bench/kernel/mesure_calendrier.py`, qui reste au banc.

## Les numéros de ligne n'étaient pas restés vrais

Le déplacement ajoute la ligne `package` en ligne 2 de chaque fichier : tout est décalé d'une ligne (et `Noyau.java`, réduit, n'est pas cité). De plus, le code a changé depuis le 3 décembre, quand les documents ont été écrits. Méthode :
- pour chaque citation, prendre les lignes citées dans le code du commit qui a écrit la ligne du document (`git blame`) ;
- retrouver ces mêmes lignes dans `solver/…/noyau/` (20 retrouvées telles quelles, les autres à la main) ;
- relire chaque citation contre le code actuel.

Les citations abrégées (`:144` après `Etat.java:75`) sont traitées aussi.

Deux constats n'étaient plus vrais ; je les ai corrigés en citant le lot qui les a changés :
- `MODELE_MATHEMATIQUE.md`, point 1 : une séance sans créneau ne fait plus « rendre la main » au noyau. Depuis CX-22, il ne la pose pas et garde le meilleur témoin partiel (`Construction.java:39`).
- `MODELE_MATHEMATIQUE.md`, point 5 : le recuit ne remonte le niveau moyen qu'avec la stratégie `OSCILLE` (CX-13 ; d'abord attribuée par erreur à CX-17, corrigé dans le second commit), dans un seuil (`Recuit.java:96-99`).

## Ligne du catalogue, à la demande du chef

- `PARAMETER_CATALOG.md`, ligne « Blocage possible au niveau moyen » : mise à jour à la demande du chef (vers 11 h). `OSCILLE` existe en option depuis CX-13 et n'est pas la stratégie par défaut ; la mesure des micro-cas est citée (`test_niveau_moyen.py:108`) ; la fréquence réelle du blocage reste non mesurée.

## État en fin de session

| Quoi | Où | Chez qui |
|---|---|---|
| Bascule du banc sur `solver/` | `etude/mot-14-banc-solveur`, `98e38a53`, poussée | coordinateur |
| Documents vivants du noyau | même branche, commits locaux après `98e38a53` | le coordinateur relit et pousse |
| R14 (plan `mot-14-r14-construction-paquets.md`) | `etude/mot-14-recherche`, poussée, PR #331 | **visa du chef** (Q52, Q53) ; le lot `fix/mot-14-r14-paquets-durs` vient après |
| QUA-14 | `fix/qua-14-parcours-minuit` | coordinateur |

## Prompt de reprise (remplace les précédents)

> Tu es **Claude n° 1** sur Planner. Le coordinateur est Claude n° 2 (autre abonnement, invisible à `ListAgents`) : il gère Codex et Cursor, relit, pousse et fusionne. Lis `AGENTS.md`, puis cette fiche (`docs/sessions/2026-12-05-etude-mot-14-banc-solveur-19.md` dans `..\travaux-planner\mot-14-banc-solveur`, branche `etude/mot-14-banc-solveur`).
> 1. Vérifie avec `git log origin/etude/mot-14-banc-solveur` que le coordinateur a poussé les commits de documentation ; sinon, ne pousse pas toi-même, il les relit.
> 2. Lis `..\travaux-planner\boites\claude-1\entree\` et prends la tâche suivante du coordinateur, une à la fois : plan validé (par le chef, ou par le coordinateur pour une fonction S ou M sans migration ni enjeu de sécurité), une branche, un périmètre d'écriture, une fiche de session après chaque étape (45 minutes au plus), un rapport dans `boites\claude-1\sortie\`. Range chaque message traité dans `entree\traites\`.
> 3. Si la boîte est vide : ne commence rien seul ; demande au chef ou écris une ligne au coordinateur. Le lot R14 (`fix/mot-14-r14-paquets-durs`) attend le visa du chef sur #331 (Q52, Q53) : n'y touche pas avant.
>
> Garde-fous : ne touche ni à la page de connexion (Whissy), ni à `suivi.md`, ni à `decisions.md` ; ne relance ni Codex ni Cursor ; ne lis pas les fichiers scellés (graines 301 à 303, `comp*.json`), même pour compter ; pas de serveur pour R14 ; pas de mesure lourde pendant une suite de parcours ou le banc ; `planner_mysql_nuit` (3341) est au coordinateur, le tien est `planner_mysql_marge` (3331). Aucune ligne de co-auteur Claude, rien de réel dans le dépôt, `git add` de fichiers nommés, jamais `git push`.
