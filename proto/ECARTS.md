# Écarts du prototype : désaccords entre solveurs, énumération et vérificateur

Chaque désaccord est un bug à expliquer (modèle, données ou solveur). Données brutes : `resultats.jsonl`.

| N° | Où | Constat | Cause | Correction | Preuve après |
|---|---|---|---|---|---|
| E1 | `h_personnes.mzn`, micro-cas à deux séances, CP-SAT | « unknown » en 0,4 ms, sans erreur affichée ; Chuffed, Gecode et HiGHS prouvent 20 | modèle : la durée s'écrivait `en − st` ; MiniZinc lui donne pour bornes la différence des bornes (−30 à 210), donc une taille d'intervalle **négative**, que CP-SAT rejette comme modèle invalide. *Cause déduite du FlatZinc et confirmée par la correction seule ; le message du solveur n'a pas été vu* | durée lue dans une table (`duree[l, c[l]]`), toujours positive | 40 exécutions, 4 solveurs, 0 désaccord |
