# TASK-CX-03 — Adaptateurs de référence (oracles)

| | |
|---|---|
| Objectif | Exprimer le même modèle pour OR-Tools CP-SAT, HiGHS et CBC, avec des bornes **valides** |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-adaptateurs`, `..\travaux-planner\mot-14-adaptateurs` (déjà créés depuis R0) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.0, § 3, § 4, § 5, § 7 |
| Dépend de | CX-01 et CX-02 : **fusionner** `etude/mot-14-generateur` et `etude/mot-14-verificateur` dans la branche avant de commencer (`git merge`, pas de rebase) |
| Fichiers permis | `bench/adapters/**` sauf `bench/adapters/timefold/`, `docs/sessions/<fiche>` |
| Fichiers interdits | tout le reste, surtout `bench/generator/` et `bench/verifier/` (une erreur trouvée là se signale) |

## Ce qu'il faut construire

1. `bench/adapters/common.py` : sous-processus avec **tué externe** (le solveur ne gère pas seul sa limite), mesure du temps réel, du temps
   CPU et du pic mémoire (`psutil`, arbre de processus compris), construction du `run_record.v1` validé au schéma, gap unifié (§ 4) et gap
   natif, statut décidé par le vérificateur (§ 5), profil de complexité (§ 6).
2. `bench/adapters/milp_model.py` : modèle MILP `core` écrit **une fois**, en matrice creuse neutre, partagé par HiGHS (`highspy`) et
   CBC (`pulp`). Variables x[leçon, créneau, salle] limitées aux couples recevables (régime, suivant, indisponibilités, type, capacité,
   équipements) ; un pré-contrôle déclare l'infaisabilité d'une leçon sans valeur recevable.
3. `bench/adapters/cpsat/` : modèle CP-SAT `core` **et** `full` (s09), intervalles optionnels ou clauses au choix, justifié en une ligne.
4. `bench/adapters/highs/`, `bench/adapters/cbc/`.
5. Interface du § 7, `threads` et `seed` respectés, `warm_start` (solution.v1) passé en indice ou en solution initiale quand le solveur le permet.
6. Trajectoire `[[t, objective, bound], ...]` quand le solveur la donne (rappel de solution CP-SAT).
7. Contraintes déclarées : non exigées ; un problème qui en porte est refusé clairement (`status = error`), jamais résolu à moitié.

Points délicats à traiter et à tester :

- la borne inférieure porte sur **C** (§ 3.5), constante `P` comprise ; une borne arrondie à l'entier supérieur est permise (C entier) ;
- `s04` (trous) est compté au-dessus de 0 seulement ; sans chevauchement dur, ce cas coïncide avec la formule ;
- `optimal` n'est écrit que si le solveur le prouve **et** si l'objectif recalculé par le vérificateur est égal à celui du solveur ;
- si la limite tombe pendant la construction du modèle, le run est `timeout`, jamais une erreur masquée.

## Acceptation

```powershell
..\bench-venv\Scripts\python -m pytest bench/adapters -q
..\bench-venv\Scripts\python -m bench.adapters.cpsat <instance S1-easy> --time-limit 60 --threads 1 --seed 1 --profile core
```

- Sur au moins 5 instances à la main (moins de 12 leçons, optimum calculé par énumération exhaustive dans le test) et sur S1 réduit, les
  trois adaptateurs donnent **le même optimum prouvé**, égal à l'énumération quand elle existe.
- Les instances `infeasible` de CX-01 à la taille S1 sont prouvées infaisables par CP-SAT.
- Tous les `run_record` valident le schéma ; `threads=1` et `threads=8` sont tenus (test sur le paramètre passé au solveur).
- Un test prouve que le tué externe agit : un solveur bloqué volontairement rend la main à `time_limit + 5 s` au plus.
- Le rapport donne les temps de S1 à S3 (une graine, 60 s, 1 fil), qui diront quels oracles suivent en grande taille. **Aucune campagne** au-delà.

## Rapport

Boîte `sortie\` : commits, chiffres, tableau des temps, limites de chaque modèle, questions.
