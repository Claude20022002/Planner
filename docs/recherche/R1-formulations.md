# R1 · Formulations de l'emploi du temps

3 décembre 2026, première version (coordinateur). **Question** : quelle formulation, de quelle taille, pour un supérieur privé à durées variables et calendriers par groupe ?

| Formulation | Principe, taille | Référence | Degré |
|---|---|---|---|
| $x_{csr}$ à trois indices | compacte, relaxation molle sur les trous, croît comme séances × créneaux × salles | Bettinelli et al. 2015 (revue) [19] | *résumé* |
| **Deux étapes** : créneaux, puis salles, avec la condition de Hall pour garantir les salles | « easier integer programs », instances plus grandes | Lach, Lübbecke 2012 [20] | *résumé* (texte non obtenu) |
| **Supernœuds** : regrouper les sommets indiscernables d'une coloration (ici : les séances d'un même cours) et passer à la multicoloration : supprime les symétries, partition polynomiale | Burke, Mareček, Parkes, Rudová 2010 [21] | lu (passages) |
| Motifs de journée, Dantzig-Wolfe | une variable par motif de cours dans un jour ; bornes meilleures | Bagger et al. 2019 [22] | *résumé* |
| Horaires énumérés par classe (semaines, jours, début, durée) ; conflits sur paires d'horaires | ITC-2019 [15] | lu |
| Intervalles CP, `NoOverlap` | CP-SAT du banc | — | fait |
| Flot (trous, changements) | Bagger et al., référence à retrouver | — | **à vérifier** |

**Mesures à nous** (*fait*) : intervalles et tables (`element`) en MiniZinc : S1-easy 430, borne 0 en 60 s ; **binaires $y,z,x$ reliées par sommes, conflits par cases, trous par « avant / après » : optimum 72 prouvé** en 62 s, 4 fils (`proto/ECARTS.md` E2). Second modèle, intervalles optionnels (`bench/adapters/cpsat`) : mêmes quatre optimums (72, 86, 55, 49).
Symétries : 29 % de séances distinctes en ITC-2007, 76 % dans le privé, presque 100 % sur S3 à S5 : les **supernœuds** aideraient sur ITC-2007, peu sur le privé (*lecture*, non mesurée).

**Retenu** : pour l'oracle, binaires $y,z,x$ et cases ; pour le noyau, formulation compacte $(s_\ell, r_\ell)$ à deltas. **À tester** : deux étapes avec Hall complet (le nôtre ne couvre que les unions deux à deux) ; supernœuds pour les séances jumelles. **Écarté en première intention** : motifs de journée (coût de mise en place), sauf comme borne (R4).
**Expérience** : S1 à S3 × trois formulations, temps de preuve, borne à 300 s, 4 fils, serveur libre.
