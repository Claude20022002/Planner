# Session du 2026-12-03 (matin) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT, hors chantier (demande directe du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |

## Fait

- **Serveur** : pilote fini (48 calculs, 0 invalide), résultats rapatriés (`pilot.serveur-1.jsonl`), voisins inchangés. JDK 21 (Temurin, somme vérifiée, même version que l'image) dans
  `~/planner-bench/jdk`, instances simulées dans `~/planner-bench/instances` (générées sur le poste : **le profil de terrain ne l'a pas quitté**).
- **Codex** : CX-09 (noyau Java) et CX-08 (SCIP) relus, tests et mutants rejoués, fusionnés. CX-10 confiée à 6 h 56 (contraintes déclarées, `full`, recherche guidée).
- **Départ exact** (`bench/proto/feasible_first.py`) : plusieurs campus (trajet), salle épinglée, recherche par paliers ; 12 tests, la contrainte de trajet retirée en casse cinq.
- **Campagne des départs** (`bench/runner/starts.py`, `bench/analysis/starts.py`), 340 calculs, lancée à 6 h 33 sur le serveur : `design` et `noise` (208 cellules), puis `confirm`.
- **Essai OR-Tools Java** : branche `etude/mot-14-ortools-java` (fiche à part). Dépendance non justifiée à ce jour.

- **Suite (8 h)** : CX-10 reçue, vérifiée et fusionnée ; CX-11 confiée à 8 h 03 (infaisables que les comptages ne voient pas). Décision du chef : **OR-Tools hors du produit**, comptages portés
  (`feat/mot-14-comptages`, `2d3a334b`, dossier `..	ravaux-planner\mot-14-comptages` ; phrases au visa du chef). Ne pas mettre à jour le dépôt du serveur avant la fin de `starts`.

- **Point d'étape du chef (8 h 10)** : `docs/PARAMETER_CATALOG.md` (A à D), sondes (`results/audit/2026-12-03-parametres.json`), contrat v1.2 (marge de capacité) et schémas, CX-12 écrite et **non envoyée**.
  Attendus du chef : pentes et défauts de la marge, plan de l'implémentation (`docs/PARAMETER_CATALOG.md` § D). Comptages : phrases visées, avertir sans bloquer.

- **Marge de capacité validée (8 h 17)** et codée sur branches, sans fusion : noyau `etude/mot-14-marge-noyau` (`5c53a823`, dossier `..	ravaux-planner\mot-14-marge-noyau`, 69 tests de marge), Timefold
  `etude/mot-14-marge-timefold` (`f003c9a3`, 66 tests Java, image locale `planner-solver:mot-14-marge`). Sans marge, le noyau rend les mêmes plannings leçon par leçon. Les deux notent pareil 5 plannings.
  **Reste** : CX-12 (vérificateur) à envoyer après CX-11, sur `etude/mot-14-marge` à créer depuis le banc ; puis avant/après ; puis le plan du déploiement et de la saisie (migration).

- **9 h 30** : CX-11 fusionnée (0 sur 60 vu par les comptages). CX-12, étape vérificateur relue : noyau, vérificateur et `bench/margin.py` d'accord sur 200 affectations aléatoires et 5 plannings (0 évitable) ; trois
  précisions au contrat, réponse déposée à Codex. Aperçu de la marge (27 instances du supérieur privé, places −5 %, 8 s, poste chargé) : 11 → 16 résolues, 0 perdue ; 36 séances d'amphi bloquées par le plafond de 5 places.

## Vérifié

- Noyau : 21 tests (Windows), 33 tests noyau et prototype (Linux, Java 21) ; 17 solutions d'instances que Codex n'avait pas vues, coût égal au vérificateur ; `--check 1` en `core` et `full`.
- CX-08 : 22 tests. Essai OR-Tools : 68 tests Java.
- Premier aperçu du supérieur privé (7 instances, graine 201, **aperçu et non verdict**) : Timefold seul en résout 2, CP-SAT puis Timefold 5, le noyau 7, avec le meilleur coût à chaque fois.

## Limites

- 94 % des paramètres du supérieur privé sont supposés. Le noyau refuse encore les contraintes déclarées : il ne peut pas servir une vraie école avant CX-10.
- Bruit : les répétitions sont dans la campagne en cours ; le pilote n'en avait pas.
- Le pilote n'a été comparé au poste que pour Timefold ; les coûts du poste ne se comparent pas à ceux du serveur.

## Questions

| N° | Question | État |
|---|---|---|
| 1 | Telegram : `@ClaudeCode2002_bot` n'a reçu **aucun** message (vérifié à 5 h 53 et à 7 h 04) | le chef écrit un message au bot ; l'agent pose ensuite `notify.env` sur le poste et sur le serveur |
| 2 | OR-Tools dans le produit | **non** (chef, 3 déc.) ; comptages portés, phrases au visa |
| 3 | Bloquer la génération sur un manque certain ? | **non, avertir** (chef, 3 déc.) ; phrases visées |
| 4 | Marge de capacité : pentes 2/6/18, défauts +10 % et 5 places (cours, amphi), 0 (labo, info, atelier), passe finale contre les dépassements évitables | **oui aux quatre** (chef, 3 déc.) |

## Reste à faire, dans l'ordre

1. Fin de `design` et `noise` (vers 10 h 30) : `python -m bench.analysis.starts <fichier> design`, **écrire la règle dans l'étude et la commiter**, puis seulement lire `confirm` (vers 13 h).
2. Codex, CX-11 : même contrôle ; rejeu de CX-10 sur le serveur **après** `starts`. À regarder : le niveau moyen ne peut jamais remonter pendant le recuit (blocage possible).
3. Telegram (question 1).
4. Corpus d'infaisables que les comptages ne voient pas ; LNS de finition ; arrêt selon le progrès ; catalogue du supérieur privé ; protocole étendu puis gel.
5. Hors solveur : PR à relever (`gh` n'est pas sur ce poste dans cette session), ADM-11 (0098), J1, COU-12 et COU-02, CU-02.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-banc-solveur" push
git -C "..\travaux-planner\coordination-2026-12-02" push
git -C "..\travaux-planner\mot-14-ortools" push -u origin etude/mot-14-ortools-java
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner et l'agent principal de MOT-14 (désigné par le chef). Lis AGENTS.md, les skills coordination et optimisation-emploi-du-temps
(branche etude/mot-14-banc-solveur), puis, dans ..\travaux-planner\mot-14-banc-solveur : docs/sessions/2026-12-03-etude-mot-14-banc-solveur-2.md,
docs/REFERENCE_SOLVERS_STUDY.md (§ 1 bis et § 4), bench/tasks/STATUS.md, bench/runner/starts.py. Priorité du chef : LE SOLVEUR, supérieur privé d'abord.
Le chef t'autorise à lancer les commandes du serveur partagé (ssh depuis PowerShell, voir ta mémoire ; jamais de sudo, ne jamais toucher n8n, aucune adresse dans le dépôt).
D'abord : 1) campagne starts sur le serveur (~/planner-bench/etat/starts.log, resultats-starts.tar.gz à la fin) : analyser design et noise, écrire et commiter la règle de choix,
PUIS lire confirm ; 2) Codex CX-11 (envoyer.ps1 -Etat, boîte sortie) : bundle, tests, certificats, import ; rejouer CX-10 sur le serveur après la campagne ; 3) Telegram si le bot a
reçu un message du chef ; 4) infaisables que les comptages ne voient pas, LNS, arrêt selon le progrès, protocole étendu puis gel. Les instances paires d'ITC-2007 restent scellées.
Rien n'est un verdict tant que le protocole n'est pas gelé. Jamais de git push ; Codex par sa boîte (« ne range que CE message ») ; fiche de session à la fin.
```
