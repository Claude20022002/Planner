# R4 · Bornes, relaxations, décomposition

3 décembre 2026. Première version par le coordinateur ; § 2 à § 5 par le chercheur (Claude n° 2) : borne par feuille et sa preuve. **Question** : un écart publiable quand l'oracle ne prouve pas l'optimum ; le protocole (§ 5) veut moins de 25 %.

## 1. Littérature et mesures (coordinateur)

| Piste | Référence | Degré | Chez nous |
|---|---|---|---|
| Objectif coupé en parties, somme des bornes ; une partie par génération de colonnes | Cacchiani et al. 2013 [23] | *résumé* | **fait** (somme : salles + temps) |
| Partition des cours, somme des bornes des sous-problèmes ; partition choisie par recherche tabou ; 12 bornes sur 21 améliorées, 6 optimalités | Hao, Benlic 2011 [24] | lu (passages) | **fait en plus simple** (CX-14 : grappes de 16 séances) |
| Motifs de journée | Bagger et al. 2019 [22] | *résumé* | non |
| Affectation des salles : facile par période seule, NP-dure dès que les périodes se lient | Carter, Tovey 1992 [25] | *résumé* | couplage, transport relâché |
| Benders logique (créneaux maître, salles sous-problème, coupes de Hall) | — | **à vérifier** | esquisse : `feasible_first.py` |

**Mesures** : écart médian meilleur − borne : ITC-2007 19,9 %, S3-S5 25,6 %, **privé 45,0 %** (55,2 % avant CX-14), 43 instances. Optimums prouvés : S1-easy (72, 86), S2-easy (55, 49).
**Blocs actuels** (lecture de `bench/analysis/structure.py` et `structure_cm.py`) : salles {s07, s08, s10} par transport ; temps {s02, s03, s05, s06} par grappes de 16 séances au plus (bornes duales HiGHS, 0,5 s par grappe) ; **{s01, s04, s09} minorés par 0**.

## 2. Borne par feuille : énoncé

Notations. $X_0$ : placements sans violation dure (seuls ceux-là reçoivent un objectif, contrat § 3.5 ; l'optimum lexicographique est dans $X_0$ dès qu'il existe un planning valide). $G$ : feuilles ; $L_g$ : séances dont $g$ est une feuille. Une partie de $C$ s'écrit $C_T(x)=\sum_{t\in T}c_t(x)$. Chaque **terme** $t$ dépend des séances d'un support $S_t$, et $c_t\ge0$ sur $X_0$ : par feuille et jour pour s01, s04, s09 ; par enseignement pour s02 ; par couple pour s03 ; par séance pour s05 à s08 et s10, avec s06 écrit $w_6(P_\ell-n_{06,\ell})\ge0$.
$G_t=\{g : S_t\subseteq L_g\}$ : les feuilles qui « voient » tout le terme.

**Théorème 1.** Choisissons des poids $\alpha_{t,g}\ge0$, nuls hors de $G_t$, avec $\sum_g\alpha_{t,g}\le1$ pour chaque $t$. Pour chaque feuille, prenons un ensemble $X_g$ qui contient la projection $\{x|_{L_g} : x\in X_0\}$ et un nombre $\beta_g\le\min_{y\in X_g}\sum_t\alpha_{t,g}\,c_t(y)$. Alors $B=\sum_g\beta_g\le C_T(x)$ pour tout $x\in X_0$.
*Preuve.* Soit $x\in X_0$. Comme $c_t(x)\ge0$ et $\sum_g\alpha_{t,g}\le1$, $C_T(x)\ge\sum_t\sum_g\alpha_{t,g}c_t(x)$. Si $\alpha_{t,g}>0$, alors $S_t\subseteq L_g$, donc $c_t(x)=c_t(x|_{L_g})$. On échange les sommes : $C_T(x)\ge\sum_g\sum_t\alpha_{t,g}c_t(x|_{L_g})\ge\sum_g\min_{X_g}(\cdots)\ge\sum_g\beta_g$, car $x|_{L_g}\in X_g$. ∎
Avec $\sum_g\alpha_{t,g}=1$, la première inégalité est une égalité : c'est le cas « les poids somment à 1 », le plus serré. La condition $c_t\ge0$ n'est alors plus utile pour ce pas.

**Trous exacts.** Le terme s04 de $(g, j)$ ne dépend que des séances de $L_g$ ce jour-là. Donc $G_t\ni g$, et $\alpha_{t,g}=1$ le compte **entier** dans le sous-problème de $g$. Il en va de même pour s01 et s09 si $X_g$ garde le choix de la salle (campus), sinon $\alpha=0$ pour eux.

**Lemme 2 (relaxation admissible).** $X_g$ = domaines (h04 à h10) ; h01, h02, h03 entre séances de $L_g$ ; h11 restreint à $L_g$ ; h12 **sous forme « toutes paires »** entre séances de $L_g$. Alors $X_g$ contient la projection de $X_0$, si les trajets sont plus courts qu'un créneau.
*Preuve.* Une contrainte entre deux séances de $L_g$ ne lit qu'elles : elle tient dans la projection. h11 : la somme sur une partie des séances d'une ressource est au plus la somme totale, donc au plus le plafond. h12 : la forme « voisines » ne passe **pas** à une partie (retirer la séance du milieu rend voisines les deux autres : contre-exemple de CX-15, contrat § 3.7 (b)). Mais si les trajets sont plus courts qu'un créneau, elle équivaut à « toutes paires » (contrat § 3.2), qui passe à une partie. Contraintes déclarées : retirées, ce qui relâche encore. Calendrier : mêmes paires, avec « se rencontrent ». ∎

**Lemme 3 ($G_t$ non vide).** On suppose (*hypothèse* H-f, à tester sur les instances) que `feuilles(ℓ)` est l'union des feuilles de `groupesDirects(ℓ)`, et que chaque groupe a au moins une feuille. Alors, pour s03, $G_t\neq\emptyset$.
*Preuve.* Couple (a, b) : un groupe direct $D$ de a est dans `groupes(b)`, donc égal à un groupe direct $E$ de b, ou bien son ancêtre ou son descendant (contrat § 2) ; ou bien le symétrique. Si $D$ est ancêtre de $E$ : feuilles($E$) ⊆ feuilles($D$) ⊆ feuilles(a) ∩ feuilles(b). Si $D$ est descendant de $E$ : feuilles($D$) ⊆ feuilles(a) ∩ feuilles(b). Dans les deux cas l'intersection est non vide, et toute feuille de l'intersection voit a et b. ∎
Pour s02, $G_t$ = feuilles communes aux séances de l'enseignement. Si cet ensemble est vide (données atypiques), on pose $\alpha=0$ : le terme est minoré par 0, ce qui reste valide.

**Corollaire 4 (meilleurs poids).** $\Lambda(\alpha)=\sum_g\min_{X_g}\sum_t\alpha_{t,g}c_t$ est **concave** : chaque minimum est un minimum de fonctions affines de $\alpha$. On peut donc monter par sous-gradient projeté sur $\{\alpha\ge0,\ \sum_g\alpha_{t,g}=1\}$. Le sous-gradient en $\alpha_{t,g}$ est $c_t(y^\ast_g)$, où $y^\ast_g$ est l'optimum du sous-problème $g$. **Chaque** itéré donne une borne valide (théorème 1) ; on garde la meilleure.

## 3. Assemblage avec les blocs existants

Les blocs portent sur des termes disjoints ; la somme de bornes de parties disjointes minore $C$ (même preuve, avec un seul « sous-problème » par bloc). Deux assemblages valides, dont on prend le **maximum** :

- **A** : salles + grappes {s02, s03, s05, s06} + feuilles {s01, s04, s09} ;
- **B** : salles + feuilles {s01, s02, s03, s04, s05, s06, s09}.

B capte ce que les blocs séparés perdent : la tension entre journées compactes (s04) et séances étalées (s02), que le catalogue nomme (`dependances.md`, « Tensions » : `HOR.REGLE.TROUS` contre `MAT.REGLE.JOURS_DIFFERENTS`), et l'ordre CM puis TD dans une même journée de feuille.

## 4. Où la borne échoue

**Elle devient fausse** si : (a) on additionne la **meilleure solution trouvée** d'un sous-problème au lieu de sa **borne prouvée** ($\beta_g$ doit minorer le minimum) ; (b) on garde h12 « voisines » avec des trajets plus longs qu'un créneau (lemme 2) ; (c) on donne un terme à une feuille qui ne voit pas tout son support ; (d) $\sum_g\alpha_{t,g}>1$ ; (e) on minore par 0 ($\alpha=0$, ou $\sum_g\alpha<1$) un terme qui peut être négatif, comme s06 écrit $-w_6\,n_{06}$ sans sa constante $w_6P_\ell$ ; (f) on compte un terme dans deux blocs (s03 dans les grappes **et** dans les feuilles, dans le même assemblage).
**Elle reste faible** (prévision, *hypothèse*) : (1) un CM vu par plusieurs feuilles reçoit un créneau **différent dans chaque copie**. Ce désaccord est la principale perte ; les poids optimaux la réduisent sans l'annuler. (2) Les conflits d'enseignants et de salles entre feuilles sont relâchés. (3) s04 **seul** est probablement près de 0, car une feuille seule compacte facilement ses journées : le gain attendu vient de B, pas de A.

## 5. Expérience proposée (rien d'exécuté)

Jeu `design`, privé 300 et 800 : $\alpha$ uniforme, puis 20 pas de sous-gradient ; sous-problèmes à l'oracle CP-SAT (banc seulement), borne prouvée, 2 s par feuille. On mesure l'écart médian contre 45,0 %. **Mutants** : chaque faute (a) à (f) injectée doit faire passer la borne au-dessus d'un coût connu sur au moins une instance. Taille des $L_g$ : à compter d'abord (calcul léger).
**Retenu** : décomposition additive, avec preuve écrite et mutants. **Écarté** : relaxation linéaire de tout le MILP (trop molle, CX-08).
