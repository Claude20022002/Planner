# TASK-CX-14 · Borne inférieure de « CM avant TD » par décomposition (et CX-13b)

Confiée à Codex par le coordinateur le 3 décembre 2026. Branche `etude/mot-14-borne-cm`, dossier `..\travaux-planner\mot-14-borne-cm` (déjà créé).

## CX-13b, d'abord (court)

Un mutant du coordinateur survit : `if (strategie == OSCILLE && moyen - execution.moyen > seuil)` remplacé par `if (false)` dans `Recuit.java`. Ajoute un test qui le tue (un cas où, sans reprise, la recherche reste au-dessus du seuil et n'atteint pas
le moyen nul, ou où l'état courant dépasse le seuil ; `--stats` peut servir), ou démontre qu'il est équivalent. Fichiers : `bench/kernel/java/Execution.java` et `Noyau.java` (statistiques seulement), `bench/kernel/test_niveau_moyen.py`.

## CX-14

`bench/analysis/structure.py` minore C par deux blocs (salles ; temps par enseignant : s02, s05, s06) et laisse s03 à 0. Or s03 fait 22 à 59 % du coût du supérieur privé (`docs/MODELE_MATHEMATIQUE.md` § 6).

**Objectif** : une borne `bound_times` au moins aussi grande, qui compte aussi `w_s03 × n_s03`. Principe : partition des séances en **grappes** (une grappe contient des cours entiers, car s02 et s03 sont internes à un cours) ; dans chaque grappe, un MILP exact
à l'entier (HiGHS, un fil, limite de temps par grappe, **borne duale** retenue) : une séance un créneau, pas de chevauchement par enseignant ni par feuille, coût s02 + s03 + vœux. La somme des bornes duales minore la part de C ; les salles restent le second bloc.
Fusionner des cours qui partagent enseignants ou feuilles tant que la grappe reste sous un plafond de séances (paramètre écrit, justifié). Ajouter s04 (trous) **seulement** si la validité se démontre (attention : un trou dépend des séances de **toutes** les grappes d'une feuille ; mettre s04 dans une grappe qui ne contient pas toutes les séances de la feuille serait faux).

**Validité, la seule chose qui compte** : jamais supérieure au coût d'une solution vérifiée. Écris la démonstration en dix lignes au plus dans l'en-tête du module.

## Fichiers

Autorisés : `bench/analysis/structure.py` (300 lignes au plus), `bench/analysis/structure_cm.py` (créé), `bench/analysis/tests/test_structure.py`, et ceux de CX-13b. Interdits : tout le reste ; **jamais** les instances ITC-2007 paires ni les graines 301 à 303 (`confirm`).
Aucune ligne de co-auteur, aucun push, `git add <fichiers>`.

## Acceptation (commandes exactes)

```powershell
..\bench-venv\Scripts\python -m pytest -q bench/analysis bench/kernel/test_niveau_moyen.py --basetemp .local\pt
$env:BENCH_INSTANCES = "..\instances-mot14"; ..\bench-venv\Scripts\python -m bench.analysis.structure results\raw\starts-design-noise.serveur-1.jsonl > .local\structure.jsonl
```

- Sur 43 instances `design`, la borne ne dépasse jamais `best`, n'est jamais plus petite que l'ancienne (`results/audit/2026-12-03-structure-design.jsonl`), et l'écart médian est donné avant / après, par famille.
- Oracle énuméré : sur au moins 30 micro-cas (6 séances au plus), borne ≤ optimum énuméré, et égalité quand les blocs ne sont pas couplés.
- Mutants : un chevauchement oublié ne rend pas la borne invalide (borne plus faible) ; **un coût compté deux fois la rend invalide et un test le voit** ; le sens de s03 inversé est vu.

Rapport et bundle dans `sortie\`. Ne range que CE message.
