# CX-23 : un oracle pour le coût des leçons placées d'un planning partiel

Branche `etude/mot-14-epinglees`, dossier `mot-14-epinglees`, base `f19e2a84`. Livraison par bundle vers `refs/codex/cx-23`, comme pour CX-22.

## Pourquoi

La relecture de CX-22 par Claude n° 2 (`docs/recherche/relecture-CX-22.md`, `c26a30a3`, branche `etude/mot-14-recherche`, point 3) relève une faille d'épreuve. Deux partiels se comparent par D4, puis D3, puis le coût C des leçons placées (Q37). Le vérificateur rend `objective = None` pour un partiel : le troisième critère n'a donc **aucun oracle**. Le noyau limite la constante P aux leçons placées (R10b § 4) ; le contrat ne le dit pas.

Décision du coordinateur (4 déc.) : le contrat du banc reste interne à MOT-14 ; on le précise.

## À faire

1. `bench/BENCHMARK_CONTRACT.md` § 3.8 : écrire que, pour un partiel, C se calcule sur les seules leçons placées, constante P comprise.
2. Vérificateur : ajouter `objective_placed` au rapport d'un partiel (`None` pour un planning complet, ou égal à `objective` : choisis, dis pourquoi). Tests, dont un partiel construit à la main avec sa valeur attendue.
3. Noyau : un test qui compare son coût des placées à `objective_placed` sur des partiels du banc.
4. Mutant à la main, dans une copie à toi : `coutPlace = candidat.cout()`. Il doit être tué. Donne le test qui le tue.
5. Suite complète : `bench/kernel bench/moves bench/verifier bench/adapters bench/generator` (776 tests et 1 916 sous-tests à la base).

## Règles

- Fichiers permis : le contrat, `bench/verifier/`, `bench/kernel/` (tests et, si nécessaire, le calcul du coût des placées), ta fiche de session.
- ITC-2007 pairs et graines 301 à 303 scellées : ne pas les toucher.
- `git add <fichiers>`, aucune ligne de co-auteur Claude, pas de push. Rapport dans `sortie\`.
