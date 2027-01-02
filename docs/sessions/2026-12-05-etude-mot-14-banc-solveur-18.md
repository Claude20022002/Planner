# Session du 2026-12-05 (5 h à 5 h 30) · bascule du banc sur `solver/` · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 1 |
| Chantier | MOT-14 (E2, suite de CX-25) |
| Demande | coordinateur de nuit, `boites/claude-1/entree/2026-12-05-0450-point.md` (proposition acceptée, réponse `sortie/2026-12-05-0505-reponse-point.md`), puis mission `2026-12-05-0510-bascule-banc.md` |
| Périmètre | `bench/` et cette fiche ; rien dans `solver/`, `backend/`, `frontend/`, ni `suivi.md` |
| Plan | `docs/conception/moteur-planification/mot-14-integration-noyau.md` § 8 (E2), validé par le chef le 4 déc. ; tâche `bench/tasks/TASK-CX-25-noyau-dans-solver.md` |
| Suite de | `2026-12-05-etude-mot-14-banc-solveur-17.md` |

## Fait

| Étape | Commit | Détail |
|---|---|---|
| `origin/main` fusionnée dans la branche | `ad52cf28` | 161 commits, dont #339 (E2 : le noyau dans `solver/src/main/java/ma/hestim/solver/noyau/`, 34 fichiers) ; aucun conflit (`main` n'a pas de `bench/`) |
| Correctif de Codex appliqué | `e017061b` | `bascule-banc-cx25.patch` de `boites/codex/sortie/2026-12-05-cx-25-e2-recette.zip` (SHA-256 de l'archive vérifié : `6af7e705…a1e361`), `git apply --check` puis `git apply`. `bench/kernel/java/` ne garde que les outils du banc (`NoyauBanc`, `EssaiFenetre`, `EssaiPartiel`, dans le paquet `ma.hestim.solver.noyau`) ; le banc compile les sources de `solver/` (`SOURCES`, ou `CX25_NOYAU`). `bench/kernel` n'avait pas changé depuis `723961c7`. **Les 34 doublons de `bench/kernel/java/` sont retirés dans ce même lot** : le correctif les supprime déjà, et ils sont tous dans `solver/` (question du coordinateur, « ce lot ou un second ») |

## Vérifié

| Épreuve | Résultat |
|---|---|
| Empreintes contre `723961c7` (`empreintes-cx25.py` de Codex, référence `git archive 723961c7 bench proto`) | **identiques** : calcul hebdomadaire 63/63 `7eccf517…cd06c`, daté 63/63 `bc3aa90b…6fc`, fenêtres hebdomadaires 63/63 `c2509c41…a6a30e0acf`, datées 63/63 `abe241ec…846e` ; `--audit` et `--audit-heritage` : 3 traces identiques octet pour octet. Mêmes valeurs que le rapport de Codex (sa ligne « fenêtres hebdomadaires » y a perdu deux caractères) |
| Suite complète du banc (`pytest -q bench`) | **verte** : 852 réussis sur 852, 1 916 sous-tests, 7 min 56 s (5 h 01 à 5 h 09), sans relance ; les deux essais instables signalés par Codex ont passé du premier coup |

## À noter

- Des documents citent encore `bench/kernel/java/` comme source du noyau : `docs/MODELE_MATHEMATIQUE.md`, `docs/MATRICE_ECARTS.md`, `docs/PARAMETER_CATALOG.md`, et les tâches passées de `bench/tasks/`. Je ne les ai pas touchés : les deux premiers relèvent de la recherche ; les tâches sont des archives.
- R14 (prototype mesuré sur `bench/kernel/java` à `723961c7`) cite ces lignes ; son plan vise déjà `solver/` (`etude/mot-14-recherche`).
- `mvn test` de `solver/` n'est pas lancé ici (Maven absent du poste, comme pour Codex).

## En cours, chez qui

| Qui | Quoi |
|---|---|
| Coordinateur de nuit | R14 relue et poussée (`8f66fc48`, #331 attend le visa du chef) ; relit cette bascule et pousse la branche |
| Claude n° 1 | libre après cette fiche |

## Prompt de reprise (remplace les précédents)

> Tu es **Claude n° 1** sur Planner, session de nuit du 5 déc. 2026. Le coordinateur est Claude n° 2 (autre abonnement, invisible à `ListAgents`) ; lui seul fusionne. Lis `AGENTS.md`, `..\travaux-planner\coordination-2026-12-05\docs\sessions\PROMPT-REPRISE-2026-12-05-nuit.md`, puis cette fiche (`docs/sessions/2026-12-05-etude-mot-14-banc-solveur-18.md` dans `..\travaux-planner\mot-14-banc-solveur`).
> 1. Le banc compile désormais le noyau depuis `solver/` (bascule faite, commits locaux sur `etude/mot-14-banc-solveur`). Ne pas pousser : le coordinateur relit et pousse (mission de 5 h 10).
> 2. Lire `..\travaux-planner\boites\claude-1\entree\` et prendre la tâche suivante du coordinateur, une à la fois, avec plan validé, branche, périmètre d'écriture et fiche de session. Ne touche ni à la page de connexion (Whissy), ni à `suivi.md`, ni à `decisions.md`. Ne relance ni Codex ni Cursor.
>
> Aucune ligne de co-auteur Claude. Rien de réel dans le dépôt. Fiche de session après chaque étape (45 minutes au plus).
