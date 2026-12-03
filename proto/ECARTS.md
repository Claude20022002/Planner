# Écarts du prototype : désaccords entre solveurs, énumération et vérificateur

Chaque désaccord est un bug à expliquer (modèle, données ou solveur). Données brutes : `resultats.jsonl`.

| N° | Où | Constat | Cause | Correction | Preuve après |
|---|---|---|---|---|---|
| E1 | `h_personnes.mzn`, micro-cas à deux séances, CP-SAT | « unknown » en 0,4 ms, sans erreur affichée ; Chuffed, Gecode et HiGHS prouvent 20 | modèle : la durée s'écrivait `en − st` ; MiniZinc lui donne pour bornes la différence des bornes (−30 à 210), donc une taille d'intervalle **négative**, que CP-SAT rejette comme modèle invalide. *Cause déduite du FlatZinc et confirmée par la correction seule ; le message du solveur n'a pas été vu* | durée lue dans une table (`duree[l, c[l]]`), toujours positive | 40 exécutions, 4 solveurs, 0 désaccord |
| E2 | première écriture (tables `element`, `disjunctive`), S1-easy | CP-SAT 430 borne 0, Chuffed 388, HiGHS rien (60 s, un fil, poste chargé), quand le noyau rend 79 : pas un désaccord, une **relaxation vide** | coûts lus par `element`, salles par paires réifiées, trous par min et max : aucune relaxation linéaire utile | binaires $y, z, x$ liées par sommes, cases élémentaires, trous par « avant » et « après » | S1-easy graine 1 : CP-SAT, 4 fils, **optimum prouvé 72** en 62 s (poste chargé, temps indicatif) |
| E3 | Chuffed, solution non optimale | coût annoncé 466 937, vérifié 502 | variables auxiliaires (≥) lâches tant que l'optimum n'est pas atteint ; normal | l'écart n'est compté que si le coût **vérifié dépasse** l'annoncé, ou si l'optimum est annoncé et diffère | `valider.py`, adaptateur |
| E4 | modèle changé pendant une validation en cours | « symbol error : cases » | erreur de méthode du coordinateur : deux versions mêlées | tâches arrêtées, sorties jetées, validations relancées en entier | `resultats-v1.jsonl` : les 40 exécutions de la première écriture ; 160 tirages de cette version (0 désaccord) **non conservés** |
