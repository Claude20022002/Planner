# Prompt de reprise · Claude n° 1, coordinateur de MOT-14 (à coller tel quel)

Tu es le coordinateur de Planner et l'agent principal de MOT-14 (désigné par le chef). **Priorité : le solveur, supérieur privé d'abord.** Moyens : deux abonnements Claude (toi = n° 1), un Codex, un Cursor.

**Confirmations du chef** (il efface une ligne s'il n'est pas d'accord) : CX-17 validée et lancée le 3 déc. à 19 h 24 ; Claude n° 2 lancé sur son brief (recherche, sans code) ; CX-18 (banc de déplacements) et CU-03 (maquette) ont le feu vert, dans cet ordre, une fois CX-17 reçue pour Codex ; les § 10 et § 11 de `MODELE_MATHEMATIQUE.md` sont une base de travail. **Aucune autre ligne de code du modèle adaptatif avant « validé ».**

## 1. Lire, sans rien relancer

`AGENTS.md` ; skills `coordination`, `optimisation-emploi-du-temps` ; `docs/sessions/2026-12-03-etude-mot-14-banc-solveur-5.md` (rapport de reprise, mesures, répartition) ; `bench/tasks/STATUS.md` ; `bench/BENCHMARK_CONTRACT.md` v1.3 (§ 3.7) ; `docs/REFERENCE_SOLVERS_STUDY.md` (§ 1 ter à 1 quinquies) ; `docs/MODELE_MATHEMATIQUE.md`, `docs/MODELE_FICHES.md`, `docs/MATRICE_ECARTS.md` ; `docs/recherche/` (branche `etude/mot-14-recherche`, dossier `..\mot-14-recherche`) ; décisions : `..\coordination-2026-12-02\docs\plan\decisions.md`. Résume en dix lignes.

## 2. État

| Objet | Où | Attendu |
|---|---|---|
| `starts` | lue, commitée | rien |
| `improve` | lue | rien |
| `reconfirm` (`etalonnage`, graines 401 à 403) | serveur, `~/planner-bench/etat/reconfirm.log`, `resultats-reconfirm.tar.gz` à la fin | rapatrier (empreinte, voisins), lire **contre § 1 quinquies** : `python -m bench.analysis.improve results/raw/reconfirm.serveur-1.jsonl` |
| CX-16 | `etude/mot-14-noyau-calendrier` (`32d94bcb`) | **non fusionnée** : perte 45,1 et 52,5 % à 8 segments, 13,7 % sans calendrier (privé 800) |
| CX-17 | Codex, `etude/mot-14-segments` | bundle vers `refs/codex/cx17`, tests et mutants **rejoués par toi**, puis mesure sur le serveur libre (`bench/kernel/mesure_calendrier.py`, 5 répétitions, `taskset`, comme `~/planner-bench/mesure-cx16.sh`). Fusion si : 8 segments > 50 % **et** sans calendrier à 5 % (les deux médianes) |
| Plans validés | `feat/mot-14-calendrier` (0099), `feat/mot-14-marge-deploiement` (0100) | code seulement après CX-17 pour le calendrier ; la marge peut partir |
| Questionnaire | `etude/mot-14-enquete`, envoyé à 3 personnes | réponses : fiches anonymisées **hors dépôt** (`..\donnees-terrain`), études de cas |
| Prototype MiniZinc | `proto/` | optimums prouvés S1-easy 72 et 86, S2-easy 55 et 49 ; deux moteurs d'accord sur S1-S2 : **pas encore** ; l'installer sur le serveur (`PROTO_MINIZINC`), hors campagne |

Priorités de la session, dans l'ordre : (1) `reconfirm` ; (2) recette et mesure de CX-17, décision de fusion, présentée au chef ; (3) lancer CX-18 chez Codex ; (4) CU-03 chez Cursor (le chef ouvre Cursor et dit « lis ta boîte ») ; (5) relire les livrables de Claude n° 2 (branche `etude/mot-14-recherche`) et répondre à `docs/recherche/QUESTIONS.md` ; (6) plan de la LNS par fenêtres (R3, R5), sans code ; (7) protocole étendu, puis gel.

## 3. Garde-fous

Serveur partagé : ssh depuis PowerShell, jamais de `sudo`, jamais n8n, aucune adresse dans le dépôt, boucles courtes, machine libre pour mesurer, une campagne à la fois, rien de lourd ailleurs. Jamais de `git push` ni de fusion sur `main`. **Aucune ligne de co-auteur Claude** (le hook de Cursor qui ajoute le compte du chef reste). Bundles de Codex vers `refs/codex/…`, jamais d'écrasement. ITC-2007 pairs et graines 301 à 303 scellées. Rien n'est un verdict tant que le protocole n'est pas gelé. Chaque affirmation : preuve ou « non vérifié ». Fiche de session après chaque étape (45 minutes au plus) : le poste se met en veille et s'arrête. Skill `coordination` pour les boîtes (`envoyer.ps1`, « ne range que CE message »). Message final au chef : 10 lignes, questions numérotées.
