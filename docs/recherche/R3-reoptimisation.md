# R3 · Réoptimisation incrémentale : glisser une séance sans tout recalculer

3 décembre 2026. Première version par le coordinateur ; § 1, § 3 et § 4 repris par le chercheur (Claude n° 2), d'après les textes de [1], [4] et [31] lus en entier. Degrés : **lu** (texte, section citée), *résumé*, **à vérifier**, *hypothèse*. Références : [BIBLIO.md](BIBLIO.md).

**Question.** À partir d'un planning $x_0$ et d'un geste de l'utilisateur (épingle $P$), rendre vite un planning valide $x$ qui minimise $f(x)+\lambda\,d(x,x_0)$. Quel délai, quelle garantie ?

## 1. Ce qui est établi

| Fait | Source | Degré |
|---|---|---|
| Le problème de perturbation minimale se résout par la **même** recherche itérative avant (IFS) que le problème initial. La perturbation est le **nombre de variables** dont le créneau ou la salle diffère, **sans poids** (§ 3.1). Deux leviers : choisir la valeur initiale avec une probabilité $P$ (« 50-90 % », 70 % dans les essais, § 5.2), et plafonner le nombre de perturbations ajoutées, ce plafond baissant comme en séparation et évaluation (§ 3.1). Critères de valeur en trois niveaux lexicographiques ; la distance à l'initial est au niveau 2, avec les préférences (§ 5.2). Purdue 2001 : 747 classes, 41 salles ; **30 min** par essai ; jusqu'à environ 13,4 % de variables perturbées en entrée (§ 6) | Müller, Rudová, PATAT 2004 [1] | lu |
| Mode interactif d'UniTime : l'utilisateur choisit une valeur pour une classe ; une **séparation et évaluation** à profondeur limitée (« typiquement deux ou trois » variables changées) rend les $n$ meilleures suggestions selon les contraintes pondérées. Une branche est coupée dès qu'elle est pire que la $n$-ième suggestion ; valeurs ordonnées par leur contribution à l'objectif ; limite de **5 s** (§ 2). L'utilisateur valide, explore, ou abandonne ; les **affectations en conflit** sont affichées (§ 2, fig. 2). La distance n'est pas dans le classement : seule la profondeur la borne | Müller, Rudová, Murray, MISTA 2009 [31] | lu |
| Essais [31], tab. 1, au plus 2 classes changées en plus de celle du geste. pu-fal07 : 891 classes, 31 % fixées. pu-spr07 : 803 classes, 33,8 %. Suggestion optimale trouvée : 98,4 % et 99,2 % sans limite (128,6 s et 39,9 s en moyenne) ; **51,5 % et 67,0 % en 5 s**. Objectif amélioré de 0,7 à 1,1 % par rapport aux plannings réels | [31] § 3 | lu |
| Perturbation minimale en nombres entiers (Auckland) : chaque défaut devient une **séance non placée** (§ 2). On choisit une période en défaut, on bâtit un **voisinage** (séances, périodes, salles), on maximise les séances placées (PLNE (1)-(7)). S'il n'y en a pas plus, on **élargit** ; sinon, on minimise la perturbation à nombre placé égal ((8)-(9)) (Algorithme 1, § 3). L'élargissement n'a lieu que si le PLNE **prouve** le voisinage trop petit (§ 3) | Phillips et al., AOR 2017 [4] | lu (manuscrit accepté) |
| [4] § 6.1 : perturbation de **1 par heure** déplacée, **2 par jour** déplacé, et une petite pénalité $\epsilon$ pour un changement de salle sur la même période. Le symbole n'est pas lisible dans l'extraction : sa valeur n'est pas lue. Stabilité horaire d'un cours : **5** par heure distincte en plus (§ 5, éq. (10)). Les périodes entrent dans le voisinage par ordre de pénalité. Les pénalités se calculent **toujours par rapport au planning de départ** (§ 6.1). Salles : hiérarchie (taille, attributs) ; 50 % des salles voisines dans la période en défaut, 20 % dans la plus lointaine (§ 6.2) | [4] | lu |
| [4] § 7-8, Gurobi 5.6, 4 cœurs : 2 300 séances, 72 salles, 50 périodes, 23 à 26 séances replacées en **0,5 à 0,9 s** (modèle par séance), 5 à 7 s avec la stabilité. Sur 5 000 séances et 250 salles : 33 et 110 séances en 5,2 et 33,2 s. Plus grand PLNE : 64 000 variables en 0,9 s. Sur-inscription, 5 séances : 6 déplacements d'une heure, moins d'1 s. Deux salles retirées, 52 séances : 5,9 s. Le PLNE est « presque entier » : structure d'affectation (§ 7.1.1) | [4] | lu |
| Minimiser les seuls changements **dégrade** la qualité : médiane de **7 à 232 %**. Quelques changements de plus en récupèrent **2 à 88 %** (front par contrainte ε sur la distance de Hamming). 77 % des itérations en moins de 10 s, jusqu'à 6 h. 21 instances ITC-2007 | Lindahl, thèse, ch. 7 [5] | lu (thèse, par le coordinateur) |
| Affectation seule (13+9 enseignants, 9 350 variables) : optimum en 2 s | Kotas, Pham [6] | lu (passages) |
| Robustesse : choisir **d'avance** un planning dont la réparation coûte peu | Akkan et al. 2022 [7] | lu (passages) |
| Timefold : épingler et **taxer** chaque changement (exemple : 1 000 points souples par séance). `ProblemChange` repart de la meilleure solution | documentation [8] | lu |
| CP-SAT : un indice n'est pas une contrainte. Le sous-ensemble d'hypothèses n'est réduit qu'en monofil et sans objectif. Aucune résolution incrémentale documentée. **OR-Tools est hors du produit** (décision du chef, `PARAMETER_CATALOG.md` § C) : utilisable au banc seulement | [9] | lu |
| Gecode : `relax_and_reconstruct` ; `warm_start` de MiniZinc réservé aux moteurs linéaires | [10] | lu |

## 2. Ce que nos instances disent (*fait*, `bench/analysis/structure.py`)

| Instance | Séances | Voisines à 1 saut, médiane (max) | À 2 sauts, médiane (max) | Positions créneau × salle par séance, médiane (max) |
|---|---:|---:|---:|---:|
| S3-tight 201 | 340 | 43 (75) | 318 (339) | 304 (304) |
| S4-tight 201 | 558 | 44 (79) | 441 (534) | 456 (456) |
| S5-tight 201 | 1 076 | 45 (78) | 566 (790) | 912 (912) |
| privé 300 serré | 145 | 35 (72) | 141 (145) | 56 (90) |
| privé 800 moyen | 381 | 33 (86) | 238 (329) | 180 (405) |
| privé 2 000 serré | 930 | 42 (89) | 448 (747) | 448 (720) |

1. **Retour instantané** : à 105 000 coups par seconde (`improve`, un fil), juger les 912 positions d'une séance prend environ 10 ms. C'est un *calcul*, pas une mesure.
2. **La boule de deux sauts n'est pas locale** : elle couvre 48 à 97 % des séances (médiane).
3. **Profondeur 1 : exacte seulement pour une séance chassée** (*calcul*, corrigé après l'objection Q8).
   *Combien de chassées.* On ne chasse que pour h01 à h03 (les autres fautes ne se règlent pas en délogeant). Dans $x_0$ valide, les occupantes d'une même ressource ne se chevauchent pas. Si chacune dure au moins $\delta$, celles qui croisent $[a_\ell,b_\ell[$ sont au plus $\lfloor(b_\ell-a_\ell)/\delta\rfloor+2$ : toutes sauf la première et la dernière tiennent dedans. Donc **$k\le(\lvert U_\ell\rvert+1)\big(\lfloor(b_\ell-a_\ell)/\delta\rfloor+2\big)$** en général, et **$k\le d_\ell(\lvert U_\ell\rvert+1)$** si toutes les séances suivent la même grille (une occupante par créneau). Exemples : grille unique, environ 4 pour $d_\ell=1$ et 8 pour $d_\ell=2$ ; séance de 2 h sur des grilles de 1 h et 1 h 30 ($\delta=60$), au plus 4 par ressource. Avec un calendrier, seules comptent les occupantes qui rencontrent $\ell$.
   *Coût* (à 105 000 évaluations par seconde ; 912 positions au plus par séance sur nos instances). Une chassée : 912 évaluations, **10 ms** : exhaustif, donc exact. $k$ chassées une à une : $k\times912$, soit **35 ms** pour $k=4$, **70 ms** pour $k=8$. C'est un passage **glouton**, qui peut échouer à tort : A de domaine $\{p,q\}$, B de domaine $\{p\}$ ; A posée en $p$ bloque B, alors que A en $q$ et B en $p$ convient. Exact : l'énumération **conjointe**, jusqu'à $912^k$ ($k=2$ : environ 8 s sans coupe), donc une séparation et évaluation, exacte seulement si elle **finit**. Ordre proposé (*hypothèse*) : le glouton d'abord (70 ms au plus ; s'il réussit, sa solution est valide) ; s'il échoue, la séparation conjointe, la chassée au plus petit domaine libre en tête, avec sa limite de temps.
   À la profondeur 2, chaque séance chassée peut en chasser une autre : $912^2\approx 830\,000$ coups, environ **8 s** par séance chassée sans coupe. C'est l'ordre de grandeur de [31], 40 à 129 s sans limite à la profondeur 2. Il faut la coupe par la $n$-ième suggestion et une limite de temps.

## 3. Formulation et critique

**Distance proposée.** $\hat\pi_\ell=\pi_\ell/\bar\pi$, où $\pi_\ell$ compte les personnes touchées (effectif et enseignants) et $\bar\pi$ sa moyenne sur $L$ : une séance moyenne pèse 1.
$$d(x,x_0)=\sum_{\ell\notin P}\hat\pi_\ell\big(\omega^r[r_\ell\ne r^0_\ell]+\omega^t[s_\ell\ne s^0_\ell]+\omega^j[j(s_\ell)\ne j(s^0_\ell)]\big),\qquad \omega^r=1,\ \omega^t=4,\ \omega^j=4,\ \lambda=5$$

| Valeur | Justification | Degré |
|---|---|---|
| $\omega^j=\omega^t$ | Changer de jour coûte alors $2\omega^t$, deux fois un changement d'heure dans la journée : c'est le rapport de [4] § 6.1 (1 par heure, 2 par jour) pour les plus petits déplacements | lu ([4]), transposé |
| $\omega^r=\omega^t/4$ | [4] : $\epsilon$ « petit » pour la salle, moins grave que l'heure (§ 2), mais pas nul après la publication (§ 2, phase d'inscription). Le facteur 4 est une *hypothèse*. $\omega^r=1$ avant **et** après publication jusqu'au questionnaire D5 (*décision* du chef, 3 déc., Q2) | *hypothèse* ; *décision* d'attente |
| $\lambda\,\omega^t=20$, donc $\lambda=5$ | Un changement ajouté par le système (séance moyenne, même jour) doit rapporter au moins le plus gros poids par défaut (s02 = 20, `PreferencesEmploiDuTemps.java:48-56`), soit 4 trous ou 7 vœux « à éviter ». Les 1 000 points de Timefold sont dans son échelle : non transposables. Lindahl [5] interdit $\lambda=\infty$ : quelques changements de plus récupèrent 2 à 88 % | *hypothèse*, à calibrer |
| Variante 0 : $\omega^r=\omega^t=1$, $\omega^j=0$, $\hat\pi=1$ | Distance de [1] et de `assignments_changed` (`bench/adapters/records.py:62`) : référence de comparaison | lu |
| Variante B : 1 par rang déplacé, 2 par jour, $\omega^r=1$ | Distance de [4]. L'indicatrice $[s\ne s^0]$ traite pareil 1 h et 4 h ; [4] § 7.2.1 juge un déplacement de 4 h peut-être trop grand | lu ([4]) |

Calibrage : grille $\lambda\in\{1,5,25,\infty\}$ sur le banc. Pour chaque geste, on trace le front (gain de $f$, changements ajoutés) et on retient $\lambda$ au coude médian. Comme l'utilisateur voit un **front** ([31], [5]), $\lambda$ ne sert qu'à deux choses : l'ordre par défaut des suggestions et le seuil de la proposition de fond.

```text
DEPLACER(x0, l, position, P) :          # d toujours mesurée par rapport à x0 ([4] § 6.1)
  1. VERIFIER : deltas des règles touchant l                         -> vert / orange / rouge + règles en cause
  2. si rouge : une chassée -> profondeur 1 EXHAUSTIVE ; k ≥ 2 chassées -> glouton une à une, puis
     s'il échoue séparation et évaluation CONJOINTE (plus petit domaine d'abord, § 2.3) ; garder les n meilleures (f + λd)
     profondeur 2, 3 : séparation et évaluation [31] (coupe par la n-ième, valeurs triées par delta, limite 1 s)
  3. sinon fenêtres F(k), k = 1, 2, … : créneaux à distance ≤ k (ordre ω, puis même rang les autres jours)
        × salles compatibles par classes (capacité, type, équipements ; les plus proches d'abord, [4] § 6.2)
        séances libérées = celles de ces cases + celles des ressources de l sur ces créneaux, hors P
        noyau à chaud, budget 0,3 / 1 / 5 s ; arrêt au premier valide ; puis « tout »
  4. échec : AFFICHER les affectations en conflit et les règles en cause ([31]) ; dire « non prouvé » sauf énumération finie
     (profondeur 1 à une chassée, ou séparation et évaluation conjointe allée au bout)
  5. en fond : recuit sur f + λd depuis x ; PROPOSER seulement (jamais appliquer), si le gain dépasse λ par changement
```

**Critique de la première version.**
1. *Élargir sans preuve.* [4] n'élargit que si le PLNE prouve le voisinage insuffisant. Notre IFS à budget ne prouve rien : un échec à 0,3 s ne dit pas que la fenêtre est trop petite. Correction : la profondeur 1 est exhaustive quand le geste chasse une seule séance ; au-delà, la séparation et évaluation conjointe est exacte quand elle finit, et l'enregistrement dit si elle a fini ; pour les fenêtres, on n'annonce jamais « impossible ».
2. *Fenêtre « ressources × jour ».* Elle oublie les salles. Un conflit de salle (h01) ou de capacité (h04) se répare en libérant les **occupants de salles compatibles** aux créneaux voisins, non les séances des ressources. D'où des fenêtres en cases (créneaux × salles), comme [4] § 6.
3. *Élargir dans le temps.* « Ressource × semaine » saute trop loin. [4] ajoute les périodes par ordre de pénalité. Pour une règle par jour (s02), il faut aussi le **même rang les autres jours** (analogue à la stabilité horaire de [4] § 6.1).
4. *Explication.* La version précédente passait par les hypothèses de CP-SAT, qui est hors du produit. On montre les affectations en conflit, comme UniTime [31] ; la vérification par retrait (H-inc4) se fait au banc avec l'oracle.
5. *Référence.* Dans une suite de gestes, $x_0$ est le planning **publié** s'il existe, sinon le dernier état validé (*décision* du chef, 3 déc., Q1).
6. *Garantie.* Toute solution d'un sous-problème à reste fixé est valide pour le tout, si le noyau compte les règles qui lient fixes et libres (h11, h12, s04). Aucune garantie d'optimalité.

## 4. Hypothèses falsifiables (seuils **proposés**)

| N° | Énoncé | Seuil proposé | D'où vient le seuil |
|---|---|---|---|
| H-inc0 | juger toutes les positions d'une séance | < 100 ms au 95ᵉ centile, S3 à S5 | § 2.1 |
| H-inc1 | planning valide en moins de 1 s | ≥ 95 % des gestes, S4 | demande du chef ; [4] : 0,5 à 0,9 s sur 2 300 séances |
| H-inc2 | écart d'objectif à une résolution à froid **sous la même épingle**, 60 s | 5 % en médiane, 15 % au 95ᵉ centile | bruit du noyau 4,6 à 16,1 % |
| H-inc3 | séances déplacées en plus de celle du geste | 2 en moyenne, 5 au 95ᵉ centile | profondeur 2 de [31] |
| H-inc4 | infaisable : affectations en conflit justes (vérifiées par retrait à l'oracle) | ≥ 90 % en moins de 5 s | à confirmer |

## 5. Ce qui manque au banc de déplacements (lecture du code, rien d'exécuté)

Existe : départ à chaud (`warm_start`, `bench/adapters/common.py:69`), décompte non pondéré `assignments_changed` (`records.py:62`), séances fixes et départ du noyau (`Donnees.java:38-41`, `Construction.java:48`, `:88`), graphe des conflits (`structure.py`).
Manque : (1) un **générateur de gestes** (au hasard, vers un créneau préféré, vers une case prise), en suites de 20, sur graines neuves de calibration (1 à 99, contrat § 8), hors 301 à 303 ; (2) la distance **pondérée** $d$ et ses variantes 0 et B ; (3) une **latence par geste** dans un processus déjà chaud, en ms : les temps actuels sont par processus ; (4) la référence **à froid sous la même épingle**, pour H-inc2 ; (5) un enregistrement de **front** (plusieurs solutions par geste) ; (6) la vérité de terrain de H-inc4 (oracle CP-SAT sur la fenêtre, au banc seulement) ; (7) un schéma `move_record`, qui est un changement de contrat : demande au coordinateur.

## 6. Retenu / Écarté / À tester

- **Retenu** : vérification par delta ; profondeur 1 exhaustive à une chassée, conjointe au-delà ; séparation et évaluation de profondeur 2 bornée [31] ; fenêtres en cases [4] ; distance pondérée par rapport à $x_0$ ; front de suggestions ; rien d'appliqué sans l'utilisateur.
- **Écarté** : boule de 2 sauts ; CP-SAT dans le produit ; perturbation minimale seule ([5]) ; « impossible » annoncé sans preuve.
- **À tester** : $\lambda$, $\omega$ et les variantes 0 et B ; robustesse *a priori* [7].
