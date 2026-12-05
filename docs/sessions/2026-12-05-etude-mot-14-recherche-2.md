# Session du 5 décembre 2026 (4 h 10 à 5 h 05) · MOT-14 · R14 révisée · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 1 |
| Chantier | MOT-14, recherche (mission du coordinateur de nuit, `boites/claude-1/entree/2026-12-05-0307-r14-revision.md`) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Suite de | `2026-12-05-etude-mot-14-recherche.md` (Claude n° 2) |
| Périmètre | `docs/recherche/R14-construction-paquets.md`, `QUESTIONS.md`, `ETAT.md` ; le plan `docs/conception/moteur-planification/mot-14-r14-construction-paquets.md` ; cette fiche. Aucun code dans le dépôt |

## Objectif

Traiter les sept objections de la relecture contradictoire de R14 (`boites/claude-2/2026-12-05-0211-r14-corrections.md`) : O1 et O2 sur la règle exacte, mutants et petits cas, prototype mesuré hors dépôt, `QUESTIONS.md`, plan pour le chef.

## Fait

| Objection | Traitement |
|---|---|
| 1. O2 ne vaut que pour 1×1 | Règle commune R (R14 § 4) : simule `excesAttentes` (`PaquetActif.java:81-107`), retrait glouton hors de τ ; contre-exemple de la relecture vérifié (R rend {b2}) |
| 2. O1 bloque avec des épinglées | Une épinglée n'est jamais rendue ; un paquet qui en contient une garde le comportement actuel (Q57) |
| 3. O1 casserait les paires | Ablation mesurée : sans O1, échec (13 essais sur 15) ; O1 est la pièce décisive. Le brassage restant à 307 paires reste une hypothèse de ce type (Q58) |
| 4. Garde du débit | Trois conditions écrites (R14 § 4) ; empreintes identiques mesurées sans paquet et avec la variante vide |
| 5. O3 | Prototypée selon les conditions (par `poserSiDurNul`, `grille.temps`, sans tirage, hors de `poser()`), mesurée **sans gain** : écartée du lot |
| 6. Mutants | M1 à M4 du code nouveau, petits cas (a) à (f) (R14 § 6) |
| 7. Mesure | Prototype hors dépôt, 5 graines, 40 paquets, 115 paires, privé 2000 (307 paires), vérificateur indépendant (R14 § 5) ; [1] revérifié par `pdftotext` |

Résultats (R14 § 5, 5 graines, vérificateur indépendant) : à 40 paquets, 115 paires et 307 paires, `723961c7` échoue sur toutes les graines, et O1 + O2 réussit sur toutes (à 307 paires, 23,2 s en médiane sans charge). **Recommandation révisée : R avec O1 et O2, sans O3** (Q52). Plan pour le chef : `docs/conception/moteur-planification/mot-14-r14-construction-paquets.md`. Q53 révisée, Q57 et Q58 ajoutées.

Remarque : un `grep` qui comptait les leçons épinglées a parcouru aussi les fichiers `private-300-*-301` à `303` (scellés), pour ce seul comptage ; aucune mesure n'y a été faite.

## Vérifié

- Prototype : copie de `bench/` à `723961c7` dans le dossier temporaire de la session, copié avec le script et les 140 résultats dans `..\travaux-planner\hors-depot\r14-prototype-2026-12-05\` (hors dépôt, voir son `LISEZMOI.md`) ; rien d'écrit dans un dossier de travail du dépôt, aucun serveur.
- Empreintes : `723961c7` et prototype à variante vide, identiques avec et sans paquets ; variantes 23 et 123 identiques sans paquet.
- Chaque témoin `feasible` passe le vérificateur indépendant (`bench.verifier.verify`).
- **Non vérifié** : la minimalité de R (glouton) ; le débit sans paquet en paires alternées (épreuve 3, à faire sur le code du lot) ; les petits cas ne sont qu'écrits (tests du lot).

## Questions

Q52 à Q57 (`QUESTIONS.md`) ; Q57 est nouvelle (paquets avec épinglée).

## Reste à faire

1. Le coordinateur relit R14 révisée, le plan et `QUESTIONS.md`, puis pousse la branche ; le plan va au chef (Q52, Q53).
2. Après le visa du chef et la fusion de CX-25 : le lot `fix/mot-14-r14-paquets-durs` (agent désigné par le coordinateur).

## Prompt de reprise

> Tu reprends la recherche de MOT-14 sur `etude/mot-14-recherche` (dossier `..\travaux-planner\mot-14-recherche`). Lis `AGENTS.md`, `docs/recherche/ETAT.md`, `QUESTIONS.md`, `R14-construction-paquets.md`, le plan `docs/conception/moteur-planification/mot-14-r14-construction-paquets.md` et cette fiche. R14 est révisée et mesurée (prototype hors dépôt) ; le plan attend le visa du chef (Q52, Q53). Rien n'est codé dans le dépôt. Prochaine question : Q58. Commits locaux sans ligne de co-auteur Claude ; pas de `git push` (le coordinateur pousse).
