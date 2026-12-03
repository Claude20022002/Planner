# R4 · Bornes, relaxations, décomposition

3 décembre 2026, première version (coordinateur). **Question** : un écart publiable quand l'oracle ne prouve pas l'optimum ; le protocole (§ 5) veut moins de 25 %.

| Piste | Référence | Degré | Chez nous |
|---|---|---|---|
| Objectif coupé en parties, somme des bornes ; une partie par génération de colonnes | Cacchiani et al. 2013 [23] | *résumé* | **fait** (somme : salles + temps) |
| Partition des cours, somme des bornes des sous-problèmes ; partition choisie par recherche tabou ; 12 bornes sur 21 améliorées, 6 optimalités | Hao, Benlic 2011 [24] | lu (passages) | **fait en plus simple** (CX-14 : grappes de 16 séances) |
| Motifs de journée | Bagger et al. 2019 [22] | *résumé* | non |
| Affectation des salles : facile par période seule, NP-dure dès que les périodes se lient | Carter, Tovey 1992 [25] | *résumé* | couplage, transport relâché |
| Benders logique (créneaux maître, salles sous-problème, coupes de Hall) | — | **à vérifier** | esquisse : `feasible_first.py` |
| Relaxation lagrangienne | rien trouvé sur ce problème le 3 déc. | — | non |

**Mesures** : écart médian meilleur − borne : ITC-2007 19,9 %, S3-S5 25,6 %, **privé 45,0 %** (55,2 % avant CX-14), 43 instances. La borne du privé n'est **pas** informative. Optimums prouvés : S1-easy (72, 86), S2-easy (55, 49).
**Où est le manque** : s04 (trous) minoré par 0 alors qu'il dépend de toutes les séances d'une feuille ; s03 par grappes de 16.
**À tester, dans l'ordre** : (1) grappes = **toutes les séances d'une feuille** (trous exacts, une feuille par grappe, les autres coûts partagés entre feuilles par un poids qui somme à 1 : lagrangien simple, validité à démontrer) ; (2) partition optimisée comme [24] ; (3) borne duale de l'oracle à 300 s sur privé 300.
**Retenu** : décomposition additive avec preuve de validité écrite et mutants. **Écarté** : relaxation linéaire de tout le MILP (trop molle, CX-08).
