# TASK-CX-10 — Noyau : contraintes déclarées, profil `full`, recherche guidée

| | |
|---|---|
| Objectif | Que le noyau accepte **tout** problème que Planner envoie (contraintes déclarées comprises), puis qu'il descende plus vite sur les grandes tailles |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-noyau`, `..\travaux-planner\mot-14-noyau` (à jour : `git merge etude/mot-14-banc-solveur` d'abord) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.1, § 3.3 à 3.5 |
| Fichiers permis | `bench/kernel/**`, `docs/sessions/<fiche>` |
| Interdits | tout le reste ; aucun code tiers |

## A. D'abord : contraintes déclarées (un bundle d'étape dès que c'est vert)

1. Les quatre familles (`d_plage`, `d_plafond`, `d_repartition`, `d_ensemble`) et les trois niveaux, par delta. Ordre lexicographique **dur, puis moyen, puis C** : jamais un grand poids à la place.
   Les contraintes `DUR` entrent dans la faisabilité (construction, IFS, expulsions).
2. Contrôle : `--check 1` sur S1 et S2, `n_declared` de 10 et 40, deux campus, profils `core` et `full`, 20 000 coups ; 300 affectations aléatoires **avec** contraintes déclarées, égales au vérificateur
   règle par règle, chaque décompte exercé au moins une fois.
3. Trou trouvé à la relecture de CX-09 : aucun test ne fait tourner `--check` en `full`. Le mutant `modifierLien(cle, droite, groupe, Math.abs(sens))` doit mourir dans la suite ;
   donner dans le rapport **cinq mutants** du delta (un par famille de règles) et le test qui tue chacun.
4. Adaptateur : `solve(..., stop_first=False)` ; à `True`, rend le premier planning valide. Sur un problème que la construction ne résout pas, le rapport dit combien de leçons restent.

## B. Ensuite : descendre plus vite

Mesurer **par ablation** (une idée à la fois, 101 et 102, 60 s, un fil), sur S5-tight, S6-tight, comp07 et `private-2000-tight-201` (`..\instances-mot14`), gain et perte :

- choix des leçons qui portent une pénalité (poids entretenus par delta), et des créneaux qui la baissent ;
- évaluation **avant** de poser (rejet d'un coup dur sans toucher aux compteurs) ;
- température de départ et longueur de cycle déduites des écarts observés, sans constante par instance ;
- fin de calcul : les 10 dernières secondes en descente depuis le meilleur.

Garder ce qui gagne sans perdre ailleurs ; écrire ce qui a été essayé et rejeté.

## Acceptation

`..\bench-venv\Scripts\python -m pytest bench/kernel -q`, sans `--check` les résultats d'une graine et d'un nombre de coups restent déterministes, un seul calcul à la fois. Bundle comme d'habitude, jamais de push.
