# Session du 2 décembre 2026 · MOT-14 · etude/mot-14-verificateur

Codex · CX-02 · demande directe du chef, hors chantier · dossier `..\travaux-planner\mot-14-verificateur`.

## Plan et livraison

[Mission d'équipe](../plan/missions/mot-14-equipe.md), [contrat](../../bench/BENCHMARK_CONTRACT.md) et [tâche CX-02](../../bench/tasks/TASK-CX-02-verifier.md). Le commit `803cf196` contient les compteurs, les détails bornés, la CLI et les tests. Les commits sont dans `boites\codex\sortie\2026-12-02-mot-14-verificateur.bundle`, car le dépôt partagé refuse le verrou d’index. Prérequis R0 `aaf8f58b`.

## Vérifié

- 11 tests réussis, un sauté avec `..\bench-venv\Scripts\python -B -m unittest discover -s bench/verifier/tests -t . -v`. Le refus d’accès aux modules pytest et Hypothesis dans le venv bloque les commandes correspondantes.
- 14 violations injectées et détectées sur 14. Chacune des 14 règles neutralisées fait échouer l’assertion correspondante. Second calcul de six codes sur 300 solutions aléatoires, soit 1 800 comparaisons concordantes. Quarante cas de propriétés en bibliothèque standard.
- 2 500 leçons à vérifier en 0,354 s avec 124 377 violations sur le jeu synthétique du test. Les codes de sortie 0, 1 et 2 sont couverts.

## Écarts et questions pour R1

1. En cas de chevauchement invalide et de créneaux commençant à la même minute, l’extrémité puis l’identifiant départagent les leçons voisines de h12 et s09. Le contrat ne définit pas le départage. Un renommage peut changer ces deux compteurs sur un tel cas invalide. Proposition : fixer une règle indépendante des identifiants ou limiter l’invariant à ces codes sur les solutions sans conflit.
2. Confirmer le traitement des camps sans identifiant pour s01 et la multiplicité des côtés A et B quand ils se recouvrent pour d_ensemble. Le code compte les valeurs de campus distinctes des leçons avec salle (y compris null), et les couples orientés A-B dont les leçons sont différentes.
3. Si une affectation hors régime touche davantage de préférences qu’une affectation recevable, C peut être négatif selon la formule brute. Le rapport publie `objective=null` pour une solution non faisable. La confrontation au score natif est confiée à l’intégrateur.

## Prompt de reprise

Reprends la recette CX-02 de MOT-14. Lis AGENTS.md, la mission d'équipe, le contrat, la tâche CX-02 et cette fiche. Importe le bundle, relance pytest avec Hypothesis, confronte les témoins de CX-01 et le score natif, et tranche les cas ambigus avant le gel du protocole. La mission prévoit une PR unique depuis la branche d’intégration.
