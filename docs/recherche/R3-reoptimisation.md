# R3 · Réoptimisation incrémentale : glisser une séance sans tout recalculer

3 décembre 2026, première version (coordinateur). Degrés : **lu** (texte ou passages cités), *résumé*, **à vérifier**. Références : [BIBLIO.md](BIBLIO.md).

**Question.** À partir d'un planning $x_0$ et d'un geste de l'utilisateur (épingle $P$), rendre vite un planning valide $x$ qui minimise $f(x)+\lambda\,d(x,x_0)$ ; pour quel délai, avec quelle garantie ?
**Protocole.** Mots : *minimal perturbation*, *timetable recovery*, *interactive timetabling*, *real-time planning* ; PATAT, EJOR, AOR, Journal of Scheduling, arXiv, documentation d'UniTime, Timefold, OR-Tools, MiniZinc. Recherche du 3 déc. 2026.

## 1. Ce qui est établi

| Fait | Source | Degré |
|---|---|---|
| Le problème de perturbation minimale se résout par la **même** recherche itérative avant (IFS) que l'initial, en préférant la valeur initiale et en limitant le nombre de perturbations ; statistiques de conflits réutilisables pour expliquer. Essais : environ 750 cours de Purdue, **30 minutes** par essai, perturbations d'entrée jusqu'à 13,4 % des variables | Müller, Rudová, PATAT 2004 [1] | lu |
| L'interactif d'UniTime : lister **toutes les solutions faisables atteignables par retour arrière de profondeur limitée**, avec leur coût ; l'utilisateur choisit. **Deux changements par défaut**, « Search Deeper » +1, **5 s** par défaut, « Search Longer » ×2 ; certaines règles dures relâchables dans ce mode | ICAPS 2007 (démonstration) [2] ; aide d'UniTime [3] | lu |
| Perturbation minimale en nombres entiers : réparer dans le **plus petit voisinage possible**, l'élargir si infaisable (Auckland) | Phillips et al. 2017 [4] | *résumé* |
| Minimiser les seuls changements **dégrade** la qualité : médiane de **7 à 232 %** selon la perturbation ; quelques changements de plus en récupèrent **2 à 88 %**. Front de Pareto par contrainte ε sur $d$ (distance de Hamming sur les affectations) ; **77 % des itérations résolues en moins de 10 s**, mais jusqu'à 6 h quand on permet beaucoup de changements. 21 instances ITC-2007 | Lindahl, thèse, ch. 7 ; EJOR 2019 [5] | lu (thèse) |
| Affectation seule (13+9 enseignants, 9 350 variables) : optimum en 2 s | Kotas, Pham [6] | lu (passages) |
| Robustesse : choisir **d'avance** un planning dont la réparation coûte peu (deux critères, recuit) | Akkan et al. 2022 [7] | lu (passages) |
| Timefold : épingler (`@PlanningPin`) et **taxer** chaque changement (exemple : 1 000 points souples par séance déplacée) ; `ProblemChange` en mode démon repart de la meilleure solution (départ à chaud) | documentation [8] | lu |
| CP-SAT : un **indice** (hint) n'est pas une contrainte, peut être partiel ou infaisable. **Hypothèses** : sous-ensemble suffisant d'infaisabilité, **réduit seulement en monofil et sans objectif**, sinon il contient toutes les hypothèses ; jamais garanti minimal. Aucune résolution incrémentale documentée dans les pages lues | `cp_model.proto`, `model.md` [9] | lu |
| Gecode : redémarrage en gardant une part de la solution (`relax_and_reconstruct`) ; `warm_start` de MiniZinc : réservé aux moteurs linéaires listés | documentation [10] | lu |

## 2. Ce que nos instances disent (*fait*, graphe des conflits, `bench/analysis/structure.py`, aucun code nouveau)

| Instance | Séances | Voisines à 1 saut, médiane (max) | À 2 sauts, médiane (max) | Positions créneau × salle par séance, médiane (max) |
|---|---:|---:|---:|---:|
| S3-tight 201 | 340 | 43 (75) | 318 (339) | 304 (304) |
| S4-tight 201 | 558 | 44 (79) | 441 (534) | 456 (456) |
| S5-tight 201 | 1 076 | 45 (78) | 566 (790) | 912 (912) |
| privé 300 serré | 145 | 35 (72) | 141 (145) | 56 (90) |
| privé 800 moyen | 381 | 33 (86) | 238 (329) | 180 (405) |
| privé 2 000 serré | 930 | 42 (89) | 448 (747) | 448 (720) |

Trois conséquences :

1. **Retour instantané.** Le noyau évalue environ 105 000 coups par seconde (médiane d'`improve`, serveur, un fil) : juger **toutes** les cases d'une séance (912 au plus) prendrait de l'ordre de **10 ms**. *Calcul, pas mesure* ; à mesurer.
2. **L'élargissement par sauts n'est pas local.** À deux sauts, le voisinage couvre 48 à 97 % des séances (médiane) : libérer « 2 sauts » revient presque à tout recalculer. Il faut élargir **autrement** : par chaînes d'éjection bornées (profondeur 1, 2, 3 comme UniTime), ou par **fenêtre** (ressource × jour, puis ressource × semaine, puis jour entier), jamais par boule du graphe.
3. **Réparation locale plausible** : une quarantaine de séances à 1 saut, quelques centaines de positions chacune.

## 3. Formulation retenue pour la suite

Épinglage $P$ : $x_\ell=p_\ell\ \forall\ell\in P$. Distance pondérée :
$$d(x,x_0)=\sum_{\ell\notin P}\Big(\omega^t_\ell[s_\ell\ne s^0_\ell]+\omega^j_\ell[j(s_\ell)\ne j(s^0_\ell)]+\omega^r_\ell[r_\ell\ne r^0_\ell]\Big),\qquad \omega^r<\omega^t<\omega^j\ \text{(hypothèse)},\ \ \omega_\ell\propto\text{personnes touchées}$$
Ordre lexicographique : dur, moyen, puis $f+\lambda d$. **Deux réponses à l'utilisateur**, d'après [2] et [5] : (a) la réparation qui change le moins ; (b) un petit **front** (1, 2, 3 … changements de plus) avec le gain de qualité de chacun.

```text
DEPLACER(x0, l, position, P) :
  1. VERIFIER : contraintes touchant l seulement (deltas du noyau)     -> vert / orange (souple) / rouge (dur) + règles en cause
  2. si rouge : E1 <- séances en conflit direct
     pour profondeur k = 1, 2, 3 :                                      # chaînes d'éjection bornées, n meilleures gardées
         replacer E_k hors P par IFS à delta ; valide ? -> proposer les n moins coûteuses (f + λ d) ; sortir
  3. sinon fenêtres : F <- (ressources de l, jour) ; puis (ressources, semaine) ; puis (jour entier) ; puis tout
         libérer F \ P, fixer le reste, noyau à départ chaud, budget 0,3 / 1 / 5 s ; arrêt au premier valide
  4. échec : EXPLIQUER (noyau de contraintes : littéraux d'hypothèse, monofil, sans objectif, sous-problème de la fenêtre)
  5. en fond : recuit à coût f + λ d depuis x ; ne proposer que si le gain dépasse λ par changement (règle de Timefold)
```

Garantie : toute solution d'un sous-problème à reste fixé est valide pour le problème entier (toutes les règles sont évaluées par le noyau, fixes comprises). Aucune garantie d'optimalité ni, avant « tout », d'infaisabilité.

## 4. Hypothèses falsifiables (seuils **proposés**, à fixer au protocole)

| N° | Énoncé | Seuil proposé | D'où vient le seuil |
|---|---|---|---|
| H-inc0 | vérifier toutes les positions d'une séance | < 100 ms au 95ᵉ centile, S3 à S5 | § 2.1 |
| H-inc1 | planning valide en moins de 1 s | ≥ 95 % des déplacements, S4 | demande du chef |
| H-inc2 | écart d'objectif à une résolution à froid de 60 s | X = 5 % en médiane, 15 % au 95ᵉ centile | bruit du noyau 4,6 à 16,1 % : en dessous, rien de mesurable |
| H-inc3 | séances déplacées en plus de celle du geste | Y = 2 en moyenne, 5 au 95ᵉ centile | deux changements par défaut d'UniTime [3] |
| H-inc4 | quand c'est infaisable, une explication juste (vérifiée par retrait) | ≥ 90 % en moins de 5 s | à confirmer |

**Expérience** : banc de déplacements (graines neuves), gestes tirés de trois façons : au hasard, vers un créneau préféré, vers une case déjà prise ; séquences de 20 gestes ; S3 à S5 et privé 300, 800, 2 000. Contre : noyau à froid 60 s ; Timefold avec taxe.

## 5. Retenu / Écarté / À tester

- **Retenu** : vérification par delta du noyau ; chaînes d'éjection bornées (IFS existante, `Construction.java:158`) ; fenêtres ressource × jour ; pénalité de changement ; épinglage ; front de quelques solutions.
- **Écarté** : boule de 2 sauts (§ 2) ; résolution SAT incrémentale en CP-SAT (non documentée) ; perturbation minimale seule (dégrade de 7 à 232 % [5]).
- **À tester** : valeurs de $\lambda$ et $\omega$ ; robustesse *a priori* [7] ; expliquer par hypothèses sur la fenêtre seule.

Effort : vérification S, éjection M, fenêtres M, explication M, banc S. Risque : le calcul de fond qui bouscule l'écran (d'où la règle « gain > λ par changement »).
