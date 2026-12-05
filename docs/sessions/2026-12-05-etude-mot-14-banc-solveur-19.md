# Session du 2026-12-05 (10 h 50 à 11 h 30) · documents vivants : le noyau est dans `solver/` · `etude/mot-14-banc-solveur`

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
- `MODELE_MATHEMATIQUE.md`, point 5 : le recuit ne remonte le niveau moyen qu'avec la stratégie `OSCILLE` (CX-17), dans un seuil (`Recuit.java:96-99`).

## À noter, sans correction

- `PARAMETER_CATALOG.md`, ligne « Blocage possible au niveau moyen » : elle dit encore « le recuit refuse toute hausse du moyen » et « seuil oscillant … **non** ». C'est une ligne de recherche datée du 3 décembre, et la stratégie `OSCILLE` existe depuis CX-17. Je ne l'ai pas réécrite : au coordinateur de dire s'il faut la remettre à jour.

## Prompt de reprise (remplace les précédents)

> Tu es **Claude n° 1** sur Planner. Lis `AGENTS.md`, puis cette fiche (`docs/sessions/2026-12-05-etude-mot-14-banc-solveur-19.md` dans `..\travaux-planner\mot-14-banc-solveur`). La bascule du banc (fiche 18) est poussée ; la passe de documentation est en commits locaux, que le coordinateur relit et pousse. Lis `..\travaux-planner\boites\claude-1\entree\` et prends la tâche suivante du coordinateur, une à la fois, avec plan validé, branche, périmètre d'écriture et fiche de session. Ne touche ni à la page de connexion (Whissy), ni à `suivi.md`, ni à `decisions.md`. Ne relance ni Codex ni Cursor. Aucune ligne de co-auteur Claude, rien de réel dans le dépôt.
