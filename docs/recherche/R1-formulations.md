# R1 · Formulations de l'emploi du temps

3 décembre 2026. Première version par le coordinateur ; § 2 à § 4 par le chercheur (Claude n° 2), d'après les textes de [20] et [21] lus en entier. **Question** : quelle formulation, de quelle taille, pour un supérieur privé à durées variables et calendriers par groupe ?

## 1. Panorama (coordinateur)

| Formulation | Principe, taille | Référence | Degré |
|---|---|---|---|
| $x_{csr}$ à trois indices | compacte, relaxation molle sur les trous, croît comme séances × créneaux × salles | Bettinelli et al. 2015 (revue) [19] | *résumé* |
| **Deux étapes** | créneaux d'abord, salles ensuite ; condition de Hall pour garantir les salles | Lach, Lübbecke 2012 [20] | **lu** (§ 2 ci-dessous) |
| **Supernœuds** | séances interchangeables regroupées, multicoloration | Burke, Mareček, Parkes, Rudová 2010 [21] | **lu** (§ 2) |
| Motifs de journée, Dantzig-Wolfe | une variable par motif de cours dans un jour | Bagger et al. 2019 [22] | *résumé* |
| Horaires énumérés par classe (semaines, jours, début, durée) | conflits sur paires d'horaires | ITC-2019 [15] | lu |

**Nos deux modèles** (*fait*). (M1) prototype MiniZinc, binaires $y_{\ell s}$, $z_{\ell r}$, $x_{\ell sr}$ reliés par des sommes, conflits par cases : **optimum 72 prouvé** sur S1-easy en 62 s, 4 fils (`proto/ECARTS.md` E2). (M2) CP-SAT à intervalles optionnels (`bench/adapters/cpsat`) : mêmes quatre optimums (72, 86, 55, 49). Écarté : intervalles et tables (`element`) en MiniZinc, S1-easy 430 et borne 0 en 60 s. M2 ordonne déjà les séances strictement interchangeables d'un enseignement (`model.py:132-140`, `start` croissant). La relaxation `feasible_first.py` est déjà un premier pas « deux étapes » ($y_{\ell sk}$ et Hall sur des familles de salles, `:125`).

## 2. Ce que disent les deux textes

| Fait | Source | Degré |
|---|---|---|
| Étape 1 : $x_{c,p}$ seulement. Pour chaque période, conditions de **Hall** $\sum_{c\in U}x_{c,p}\le\lvert\Gamma(U)\rvert$ pour tout $U$, en nombre exponentiel, « en pratique pas très nombreuses » (détail renvoyé à leur rapport de 2008). Étape 2 : un **couplage biparti de coût minimum par période**. Approche **exacte** sans stabilité de salle (§ 2) | [20] § 2, (1)-(5) | lu |
| Capacité molle intégrée à l'étape 1 par **classes de capacité** : $\sum_c x_{c,p}\le\lvert R\rvert$, puis des variables $y_{s,c,p}$ par seuil $s$ et des contraintes (7)-(8). Peu de variables si beaucoup de salles ont la même capacité | [20] § 3.1 | lu |
| La stabilité de salle (RS) ne peut aller qu'à l'étape 2 : « we theoretically may miss a globally optimal solution » | [20] § 3 | lu |
| La compacité des curriculums (trous) « détruit le plus la structure » : test4 en 1 607 s avec, 0,17 s sans ; optimums prouvés sur test1 à test4 ; bornes d'étape 1 sur ITC-2007 (comp05 : 100,9 après 30 min) | [20] § 5.1, tab. 1 et 4 | lu |
| CPLEX 11 indispensable : SCIP et CBC « could not match » ; c'est la raison de leur absence d'ITC-2007 | [20] § 5.1.2 | lu |
| **Supernœud** : une clique dont tous les sommets ont les **mêmes voisins hors d'elle** ; la partition en supernœuds se calcule en temps polynomial. On remplace la coloration par une **multicoloration** du graphe quotient, ce qui supprime les permutations internes | [21] § 1, § 3, déf. 1 | lu |
| Udine complet : temps de CPLEX divisé par environ **4** quand les deux formulations atteignent l'optimum en une heure. Mieux que la formulation standard avec la casse de symétries de CPLEX activée (facteur 3). Aucun gain sur les graphes sans triangle ou aléatoires denses | [21] § 5, § 6 | lu |

## 3. Confrontation avec nos deux modèles

**Deux étapes : la condition de Hall par case n'est pas suffisante chez nous.** [20] suppose qu'une séance occupe **une** période. Chez nous, une séance de longueur 2, ou des grilles qui se chevauchent, occupent plusieurs cases, **dans la même salle**.
*Contre-exemple.* Deux salles $r_1, r_2$ ; A occupe les cases 1 et 2 (salles possibles $\{r_1,r_2\}$) ; B occupe la case 1 ($\{r_1\}$) ; C occupe la case 2 ($\{r_2\}$). Hall tient à chaque case (case 1 : $\{A,B\}\to\{r_1,r_2\}$ ; case 2 : $\{A,C\}\to\{r_1,r_2\}$). Mais A en $r_1$ heurte B, et A en $r_2$ heurte C : aucune salle n'existe. ∎
Conséquences : (a) l'étape 1 avec Hall par case est une **relaxation** : sa borne prouvée minore l'optimum, si les coûts liés aux salles y sont minorés (classes de capacité pour s08 et s10, s09 retiré). C'est une **source de borne de plus pour R4**. (b) L'étape 2 n'est plus un couplage mais une **affectation d'intervalles** (Carter, Tovey [25] : NP-complète), à résoudre par CP-SAT, avec retour à l'étape 1 (coupe « pas ce créneau pour cet ensemble ») si elle échoue : c'est le Benders logique de R4 § 1, toujours **à vérifier**. (c) Sans séance double ni grilles chevauchantes, l'approche redevient exacte, au terme s09 près, comme la stabilité de salle de [20].
Nos coûts liés aux salles : s01 et h12 (campus) restent à l'étape 1 grâce à $y_{\ell sk}$ (déjà dans `feasible_first.py`) ; s07, s08 et s10 passent par des classes de capacité ; s09 se traite comme RS. Les trous (s04) sont le point dur annoncé par [20].

**Supernœuds.** Pour nous, un supernœud est un ensemble de séances d'un même enseignement qui ont les mêmes ressources, la même longueur, le même domaine, les mêmes salles possibles et ne sont pas épinglées. Elles sont deux à deux en conflit (ressources communes) et ont les mêmes voisins : c'est la définition de [21].
Variables : $n_{q,s}\in\{0,\dots,\lvert q\rvert\}$, le nombre de séances de $q$ commençant en $s$, avec $\sum_s n_{q,s}=\lvert q\rvert$. s02 devient **naturel** : $m_{e,j}=\sum_{s\in j}n_{q,s}$ et $\binom{m}{2}$ se linéarise comme aujourd'hui. s03 devient un produit de comptes, $\sum_{s<s'}n_{\text{TD},s}\,n_{\text{CM},s'}$, plus coûteux à linéariser. M2 casse déjà la symétrie par l'ordre des débuts, M1 non. Gain attendu (*lecture*, non mesuré) : fort sur ITC-2007 (29 % de classes distinctes), modéré dans le privé (76 %), nul sur S3 à S5.

## 4. Protocole de mesure (rien d'exécuté)

| Élément | Choix |
|---|---|
| Formulations | M1 ; M2 ; M1 avec supernœuds ; M2 sans la casse de symétrie (témoin) ; étape 1 avec Hall par case et classes de capacité, puis étape 2 en CP-SAT |
| Instances | S1 à S3 (optimums connus pour S1 et S2) ; privé 300 et 800 ; ITC-2007 `comp01`, `comp11` ; graines de calibration 1 à 99 (contrat § 8), jamais 301 à 303 ni les paires scellées ; 5 graines par famille |
| Mesures | temps de preuve ; meilleure solution et borne à 300 s ; premier planning valide ; nombre de variables et de contraintes ; pour les deux étapes, écart entre la borne de l'étape 1 et le coût final, et nombre de retours |
| Conditions | serveur libre, 4 fils, un solveur à la fois ; comparaisons appariées par instance (test des rangs signés), IC bootstrap du contrat § 6 |
| Critère | une formulation est retenue si elle prouve plus d'optimums **ou** baisse la borne médiane de 5 points d'écart, sans perdre de faisabilité ; sinon, M1 reste l'oracle |

**Retenu** : M1 pour l'oracle, formulation compacte $(s_\ell, r_\ell)$ à deltas pour le noyau. **À tester** : étape 1 comme borne (R4), supernœuds sur M1. **Écarté** : motifs de journée en première intention (coût de mise en place), sauf comme borne.
