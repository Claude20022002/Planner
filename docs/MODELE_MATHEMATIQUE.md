# MOT-14 · Modèle mathématique de la planification

3 décembre 2026, par le coordinateur, en réponse au chef : « As-tu fait une modélisation mathématique de la planification avec le solveur ? »
Lu dans le code de `etude/mot-14-banc-solveur`. Renvois **T** et **K** revérifiés ligne à ligne le 4 déc. par le chercheur, à `7b8fe23d` (§ 2 à § 4, § 7, § 8) ; renvois **P** et **D** revérifiés le même jour (fichiers inchangés depuis `a2dc9657`). Chemins courts : **T** = `solver/src/main/java/ma/hestim/solver/`, **K** = `bench/kernel/java/`, **A** = `bench/adapters/`,
**F** = `bench/proto/feasible_first.py`, **P** = `backend/services/generation/timefold/probleme.js`, **D** = `deploiement.js` (même dossier que P).
Étiquettes : *fait* (code ou mesure), *décision* (chef), *hypothèse*, **non vérifié**.
Relu de bout en bout le 3 déc. par le chercheur (Claude n° 2) contre le contrat v1.3. But : qu'un tiers puisse réimplanter le modèle **sans lire le code**. Les décomptes viennent du contrat ; les chemins de code ne servent plus que de preuve.

## 1. Réponse : partiel

| Morceau | Existe avant ce document | Preuve |
|---|---|---|
| Sémantique de chaque règle (décompte, ordre lexicographique) | oui | `bench/BENCHMARK_CONTRACT.md` § 3 |
| Variables et contraintes en équations | **non**, seulement en code : un MILP, un CP-SAT, une relaxation CP-SAT | `A/milp_model.py:156`, `A/cpsat/model.py:171`, `F:94` |
| Esquisse de méthode (coloration, couplage, Hall) | en une page | `.claude/skills/optimisation-emploi-du-temps/SKILL.md` § 1 |
| Calendrier, marge mise en équations, bornes | **non** (marge : contrat § 3.6, sans modèle) | ce document, § 5 et § 6 |

Le service en production n'est **pas** un modèle d'optimisation résolu exactement : c'est une fonction de score et une recherche locale (`docs/SOLVER_AUDIT.md` § 1). Le modèle ci-dessous est celui que ce score décrit.

## 2. Ensembles, données, variables

| Symbole | Sens | Code |
|---|---|---|
| $L$ | séances de la semaine type (leçons) : libres, une par séance hebdomadaire saisie ; épinglées, une par motif qui revient (au moins deux dates, créneau de la grille envoyée, longueur 1, distanciel si sans salle) | libres P:124-146 ; épinglées P:171-200 |
| $S$, $J$, $R$, $K$ | créneaux, jours, salles, campus | P:150-160 ; suivant : même jour, régime et demi-journée, rang suivant, pause d'au plus 30 min (P:42-57) |
| $E$, $G$ | enseignants ; feuilles (groupes les plus fins) ; $U = E \cup G$ | $E$ : P:114 (principal et co-enseignants acceptés) ; $G$ : P:119-120 ; `T domain/Lecon.java:183` |
| $U_\ell \subseteq U$ | ressources de $\ell$ : ses enseignants et ses feuilles, ou ses groupes directs si elle n'a pas de feuille (contrat § 3) | idem |
| $G_\ell$, $\Gamma_\ell$ | groupes directs (qui suivent $\ell$) ; groupes occupés, ancêtres et descendants compris (contrat § 2) | P:115, P:118 |
| $c_\ell$, $e_\ell$, $\mathrm{type}_\ell$ | cours, enseignement, type CM, TD ou TP | P:128-130 |
| $d_\ell \in \{1,2\}$, $n_\ell$ | longueur en créneaux, effectif | P:132, P:137 |
| $[a_s, b_s^{d}[$, $j_s$, $\rho_s$ | intervalle occupé par le créneau $s$ pour la longueur $d$ (avec son suivant si $d=2$), jour, rang dans la demi-journée | `K Grille.java:31-33` |
| $S_\ell$ | créneaux recevables : régime, suivant si $d_\ell = 2$, épinglage. Le noyau retire aussi les créneaux où un enseignant de $\ell$ est INDISPONIBLE ; le contrat les compte en h10. Les deux donnent le même optimum si l'instance est faisable (lemme F, `R2-proprietes.md` § 3) | `K Donnees.java:50-68`, `:98-99` |
| $R_\ell$ | salles recevables : type, équipements, $n_\ell \le \bar q_r$ ; en distanciel, $R_\ell\cup\{\varnothing\}$ (une salle reste permise et coûte $n_7$) | `K Donnees.java:71-95` ; Timefold : aucune salle en distanciel non épinglé, capacité nominale (`T domain/Lecon.java:145-149`), § 7 point 7 bis |
| $q_r$, $\bar q_r$, $k_r$ | capacité nominale, limite avec marge (§ 5.1), campus (peut être nul) | `bench/margin.py` |
| $M_u$ | plafond de minutes par jour : `maxMinutesJourGroupe` pour une feuille, `maxMinutesJourEnseignant` pour un enseignant | contrat § 2 |
| $\tau_{kk'}$ | trajet : 0 si un campus est nul ou si $k=k'$ ; sinon `trajets["min-max"]`, à défaut `trajetDefautMinutes` | contrat § 3.2 |
| $V^{\text{ind}}, V^{\text{év}}, V^{\text{pré}}$ | vœux (enseignant, créneau) INDISPONIBLE, ÉVITER, PRÉFÉRÉ | contrat § 2 |

**Variables.** Forme compacte : $s_\ell \in S_\ell$ et $r_\ell \in R_\ell$ (Timefold : `T domain/Lecon.java:52-56` ; noyau : `K Etat.java:6`). Formes binaires équivalentes :

- **affectation** (MILP, `A/milp_model.py:145`) : $x_{\ell s r} \in \{0,1\}$ ;
- **séparée** (CP-SAT, `A/cpsat/model.py:88-117`) : $y_{\ell s}, z_{\ell r} \in \{0,1\}$, plus un intervalle $I_\ell = [a, b[$ par leçon et un intervalle optionnel par couple (leçon, salle) (`A/cpsat/agenda.py:8-24`) ;
- **créneaux et campus** (relaxation, `F:97`) : $y_{\ell s k}$.

$\mathrm{ov}(\ell,\ell')=1$ si les deux intervalles se croisent : même jour, $a_\ell < b_{\ell'}$ et $a_{\ell'} < b_\ell$. $\mathrm{occ}_s(\ell)=\{s\}$, ou $\{s,\text{suivant}(s)\}$ si $d_\ell=2$ : créneaux occupés ; $\mathrm{occ}(\ell)=\mathrm{occ}_{s_\ell}(\ell)$.

## 3. Contraintes dures

$$\sum_{s\in S_\ell}\sum_{r\in R_\ell} x_{\ell s r}=1 \quad \forall \ell\in L$$

| Code | Contrainte | Timefold (pénalité) | Noyau | Oracle |
|---|---|---|---|---|
| c01 | chaque séance a un créneau | **absent** (constat C2) ; `T domain/Lecon.java:52` | `K Score.java:3` `ABSENTE`, `K Etat.java:58`, hors de `dur()` (`K Score.java:14`) : construction complète exigée | `A/milp_model.py:152` |
| c02 | références connues, aucune séance en double, séance épinglée non déplacée ($S_\ell=\{p_\ell\}$, $R_\ell=\{r_\ell^p\}$) | entrée | `K Donnees.java:38-40` (`fixe`), domaines `:66`, `:83`, `:89` ; `K Etat.java:59` | vérificateur |
| h01 | $\forall r$ : les intervalles des séances de $r$ ne se croisent pas (`NoOverlap`) | `T contraintes/ContraintesEmploiDuTemps.java:113` | `K Etat.java:65`, `:147-152` | `A/cpsat/agenda.py:24` |
| h02, h03 | $\forall u\in U$ : `NoOverlap` des $I_\ell$, $u \in U_\ell$ | `:117`, `:121` | `K Etat.java:156` | `A/cpsat/agenda.py:65` |
| h04 | $n_\ell \le \bar q_{r_\ell}$ | `:125` (capacité **stricte**) | domaine `K Donnees.java:83` (limite avec marge) ; épinglée `K Etat.java:93-94` | `A/milp_model.py:104` |
| h05, h06, h07 | type, équipements, salle en présentiel | `:132`, `:139`, `:146` | domaine `K Donnees.java:75-83`, `:89` ; épinglée `K Etat.java:89`, `:97-98` | `A/milp_model.py:100` |
| h08, h09, h10 | régime, deux créneaux, indisponibilité | `:154`, `:161`, `:168` | domaine `K Donnees.java:64-66`, `:98-99` ; épinglée `K Etat.java:83-85` | `A/milp_model.py:126-136` |
| h11 | $\forall u, j$ : $\sum_{\ell \ni u,\ j_\ell=j} (b_\ell - a_\ell) \le M_u$ | `:185` | `K Etat.java:161-164`, `K Score.java:31-33` | `A/model_rules.py:79` |
| h12 | $\forall u,j$ : séances de $u$ **ayant une salle** (**décidé**, Q40 : en présentiel seulement, contrat à aligner), triées par $(a, b, \text{id})$ ; pour deux voisines $\ell \to \ell'$ sans chevauchement, de campus $k \ne k'$ : $a_{\ell'} - b_\ell \ge \tau_{kk'}$ | `:201` | `K Etat.java:166`, `:169-189` | `A/model_rules.py:49` |
| d_* | contraintes déclarées (plage, plafond, répartition, ensemble), dures, moyennes ou souples ; décomptes : contrat § 3.4 ; **refusées avec un calendrier** (v1.3) | `T contraintes/ContraintesDeclarees.java:49-165` | `K PaquetActif.java`, `K DeltaDeclare.java` | **refusées** (`A/milp_model.py:159`) |

**Décomptes** $h_k$ (contrat § 3.2 ; ce sont eux que l'objectif somme, pas des indicatrices). h01 à h03 : paires qui se chevauchent, par salle, par enseignant, par feuille. h04 : $1+\lfloor(n_\ell-\bar q_r)/10\rfloor$ si $n_\ell>\bar q_r$. h05 à h09 : 1 par séance fautive. h10 : 1 par (créneau occupé, vœu INDISPONIBLE d'un enseignant de $\ell$). h11 : $1+\lfloor(\text{total}-M_u)/60\rfloor$ par ressource et jour en dépassement. h12 : 1 par paire voisine fautive. Une séance de longueur 2 occupe deux créneaux : h10, $n_5$ et $n_6$ comptent chacun d'eux. **Faisable** : $c_{01}=c_{02}=0$ et $\sum_k h_k=0$ (contrat § 5).

**Lecture en graphe.** $\mathcal G=(L, A)$ avec $\{\ell,\ell'\}\in A \iff U_\ell\cap U_{\ell'}\ne\emptyset$ (`K Donnees.java:188-196`). Sans salle ni trajet, h02 et h03 sont une **coloration par listes** de $\mathcal G$ (listes $S_\ell$,
multi-coloration par intervalles si $d_\ell=2$). À créneaux fixés, h01, h04 à h07 sont un **couplage biparti** si chaque séance occupe un créneau, une **affectation d'intervalles fixes** sinon
(NP-complète en général dès que les séances durent plusieurs périodes : Carter et Tovey 1992, lu en résumé).

## 4. Objectif

$$\operatorname{lex\,min}\ \Big(\ \underbrace{\textstyle\sum_k h_k}_{\text{dur}},\ \ \underbrace{\textstyle\sum_{c\ \text{moyen}} v_c}_{\text{moyen}},\ \ C\Big),\qquad
C = w_6 P + \sum_{k\in\{1..5,7,8,9\}} w_k n_k - w_6 n_6 + s_{10} + \sum_{c\ \text{souple}} w_c v_c$$

Lexicographique entre les trois niveaux (`HardMediumSoftScore` ; noyau : meilleur gardé par (moyen, $C$) à dur nul, `K Execution.java:44-50` ; acceptation `K Recuit.java:95-98`), **somme pondérée** à l'intérieur de $C$ (`K Score.java:23`). Poids par défaut $w_1..w_9$ = 10, 20, 5, 5, 3, 1, 5, 1, 2 (contrat § 3.3 ; `T contraintes/PreferencesEmploiDuTemps.java:48-56`), modifiables de 0 à 1 000 par `poidsDesRegles`. Profil `core` : $w_9=0$ ; profil `full` : les neuf. Le niveau moyen vaut 0 sans contrainte déclarée ni volume (§ 5.2, $m_{01}$).

| Terme | Écriture (contrat § 3.3) | Timefold | Noyau |
|---|---|---|---|
| $n_1$ campus | $\sum_{g,j} (\lvert\{k_{r_\ell} : \ell\ni g,\ j_\ell=j,\ r_\ell\ne\varnothing\}\rvert - 1)^+$ | `Preferences…:82` | `K Journee.java:56-61` |
| $n_2$ jours distincts | $\sum_{e,j}\binom{m_{ej}}{2}$, $m_{ej}$ séances de l'enseignement $e$ le jour $j$ | `:93` | `K Etat.java:66-69` |
| $n_3$ CM d'abord | $\lvert\{(\ell,\ell') : \mathrm{type}_\ell=\text{CM}\ne\mathrm{type}_{\ell'},\ c_\ell=c_{\ell'},\ (G_\ell\cap\Gamma_{\ell'})\cup(G_{\ell'}\cap\Gamma_\ell)\ne\varnothing,\ (j,a)_{\ell'} <_{\text{lex}} (j,a)_\ell\}\rvert$ | `:101` | `K Etat.java:70-75` |
| $n_4$ trous | $\sum_{g,j} (\max \rho - \min \rho + 1 - \text{rangs occupés})^+$ ; une séance occupe les rangs $\rho_s$ à $\rho_s+d_\ell-1$ | `:112` | `K Journee.java:20-23`, `:50-55` |
| $n_5$, $n_6$ vœux | $\lvert\{(s',v) : s'\in\mathrm{occ}(\ell),\ v=(t,s')\in V^{\text{év}}\ (\text{resp. } V^{\text{pré}}),\ t\in U_\ell\cap E\}\rvert$, sommé sur $\ell$ | `:127`, `:133` | `K Etat.java:86-87` |
| $n_7$, $n_8$ salle | séance à distance ayant une salle ; $\lfloor (q_r-n_\ell-1)/10\rfloor^+$ par séance ayant une salle | `:139`, `:148` | `K Etat.java:99-100` |
| $n_9$ changement | par feuille et jour, séances ayant une salle triées par $(a,b,\text{id})$ : voisines sans chevauchement, pause $\le 30$ min, salles différentes, aucune des deux avec un type de salle requis | `:155` (profil `full`) | `K Etat.java:190-192` |
| $s_{10}$ marge | § 5.1 | **absent** (branche `etude/mot-14-marge-timefold`) | `K Donnees.java:10-13`, `K Etat.java:96` |

**Constante** $P=\sum_\ell \max_{s}\lvert\{(s',v) : s'\in\mathrm{occ}_s(\ell),\ v\in V^{\text{pré}}\text{ d'un enseignant de }\ell\}\rvert$, le maximum portant sur les créneaux de bon régime et ayant un suivant si $d_\ell=2$ (indisponibilités **non** retirées, § 7 point 2). Ainsi $C\ge0$.

**Linéarisations des oracles** : $\binom m2 = \max_{1\le k<n}\{k m - k(k+1)/2\}$ (`A/model_rules.py:134-145`, enveloppe exacte sur les entiers) ; trous par $\mathit{first},\mathit{last}$ et grand M
(`:100-113`) ; $s_{10}$ : fonction affine par morceaux et convexe, coût par colonne (`A/capacity.py:22`).

### Taille des modèles

| Modèle | Variables | Contraintes |
|---|---|---|
| Timefold | $2\lvert L\rvert$ variables à domaine | 12 dures, 9 souples, 12 déclarées, évaluées par delta |
| MILP | $\sum_\ell \lvert S_\ell\rvert\lvert R_\ell\rvert$ + auxiliaires (trous, campus, jours, CM) | $\lvert L\rvert + O((\lvert R\rvert+\lvert U\rvert)\lvert S\rvert) + O(\sum_\ell \lvert G_\ell\rvert\lvert S_\ell\rvert\lvert R_\ell\rvert)$ (trous) |
| CP-SAT complet | $\sum_\ell (\lvert S_\ell\rvert + \lvert R_\ell\rvert)$ + auxiliaires | $\lvert U\rvert+\lvert R\rvert$ `NoOverlap` + liens |
| Relaxation créneaux | $\sum_\ell \lvert S_\ell\rvert\lvert K_\ell\rvert$ | $\lvert L\rvert + O(\lvert U\rvert\lvert S\rvert)$ + Hall |
| Noyau | $2\lvert L\rvert$ entiers ; $2\lvert S\rvert(\lvert U\rvert+\lvert R\rvert)$ compteurs | delta $O(\lvert U_\ell\rvert \times \text{créneaux chevauchés})$ |

| Mesuré (*fait*, jeu `design`) | Séances | MILP variables / contraintes | CP-SAT | Relaxation | Compteurs du noyau |
|---|---:|---:|---:|---:|---:|
| S3-easy 201 | 159 | 42 921 / 160 666 | 9 647 / 6 865 | 5 762 / 2 625 | 5 920 |
| private-300-easy 201 | 125 | 15 067 / 49 596 | 6 934 / 6 055 | 3 599 / 1 932 | 4 320 |
| private-300-tight 201 | 145 | 19 957 / 47 591 | 8 677 / 6 278 | 5 042 / 1 634 | 3 240 |
| private-800-easy 201 | 322 | non construit | 20 197 / 17 313 | 9 617 / 4 588 | 11 250 |

## 5. Décisions du chef mises en équations

### 5.1 Marge de capacité (*décision* du 3 déc. ; contrat § 3.6)

$\delta_r = \min(\lfloor q_r\rho_r/100\rfloor, p_r)$ (le seul donné s'il n'y en a qu'un, 0 sinon), $\bar q_r=\min(q_r+\delta_r, \kappa_r)$, $\alpha_r=\lceil\delta_r/3\rceil$, $\beta_r=\lceil 2\delta_r/3\rceil$, $e=(n_\ell-q_r)^+$ :

$$\text{dur : } n_\ell\le \bar q_{r}\qquad \phi_r(e)=2\min(e,\alpha_r)+6\,(\min(e,\beta_r)-\alpha_r)^+ +18\,(e-\beta_r)^+\qquad s_{10}=\sum_{\ell:\ r_\ell\ne\varnothing,\ n_\ell\le\bar q_{r_\ell}}\phi_{r_\ell}(e_\ell)$$

$\phi_r$ est convexe (pentes 2, 6, 18) et nulle en 0. Cours : $\rho=10$, $p=5$. Amphi : $\rho=10$, $p=\infty$. Labo, informatique, atelier : $\rho=0$. $\kappa=\infty$ par défaut.

**Évitables** : après l'optimisation, à créneaux figés, aucune séance non épinglée ne reste en dépassement si une salle du même campus, du type et des équipements demandés, avec $q_r\ge n_\ell$ et $\bar q_r\ge n_\ell$, est libre sur tous ses intervalles : $o_{01}=0$ (`K Marge.java:17`). C'est une **post-condition**, pas un terme de $C$ :
l'optimum de $C$ peut la violer. Propriété *démontrée* : agrandir $\rho$, $p$ ou $\kappa$ agrandit $R_\ell$ et n'augmente $\phi_r(e)$ en aucun point ($\alpha$ et $\beta$ croissent avec $\delta$), donc **l'optimum de $C$ ne monte pas** et la faisabilité ne se perd pas.
Elle ne vaut ni pour un heuristique, ni pour $C$ après la passe finale.

### 5.2 Calendrier du supérieur (*décision* du 3 déc. : la date la plus fine l'emporte)

Semaines $W=\{1..w\}$ de la période. Dates éventuelles : $D_{cg}$ (cours et groupe), $D_g$ (groupe), $D_\pi$ (période, toujours donnée).

$$I(c,g)=\begin{cases}D_{cg}&\text{si elle existe}\\ D_g&\text{sinon, si elle existe}\\ D_\pi&\text{sinon}\end{cases}
\qquad A_u(\ell)=\{w : w\cap I(c_\ell,u)\ne\emptyset\}\ (u\in G_\ell),\quad A(\ell)=\bigoplus_{g\in G_\ell}A_g(\ell),\quad A_u(\ell)=A(\ell)\ (u\in E\cup R)$$

$\bigoplus$ (union ou intersection, quand une séance commune réunit des groupes aux dates différentes) est **une question au chef** (plan `mot-14-calendrier-superieur.md`, branche `feat/mot-14-calendrier`, question 5).
Conflit d'une ressource $u$ : $\mathrm{ov}(\ell,\ell')=1$ **et** les deux séances se rencontrent (ci-dessous). Si aucun jour n'est fermé, cela revient à $A_u(\ell)\cap A_u(\ell')\ne\emptyset$, qui ne dépend pas des variables : c'est alors un filtre fixe du graphe $\mathcal G$ (avec des jours fermés, un sur-ensemble fixe) : $A' = \{\{\ell,\ell'\}\in A : \exists u\in U_\ell\cap U_{\ell'},\ A_u(\ell)\cap A_u(\ell')\neq\emptyset\}$.
Salles : le même filtre s'applique à tout couple de séances. Un masque de 62 semaines tient dans un entier de 64 bits.

Le moteur reçoit les masques comme **données** (`lecons[].semaines` $=A(\ell)$, `semainesParFeuille` $=A_g(\ell)$, contrat § 3.7) : le calcul de $I$ ci-dessus se fait en amont. Jours fermés $F_j$ (semaines où le jour $j$ est fermé). Semaines de réunion : $\mathrm{meet}(\ell)=A(\ell)\setminus F_{j_\ell}$, et $\mathrm{meet}(\ell,u)=\mathrm{meet}(\ell)\cap A_u(\ell)$. Deux séances **se rencontrent** pour $u$ si $\mathrm{meet}(\ell,u)\cap\mathrm{meet}(\ell',u)\ne\varnothing$ : c'est ce test, et non $A_u$ seul, qui filtre les conflits (le jour fermé dépend de $s_\ell$, donc des variables, mais seulement par $j_\ell$).

**Volume** (niveau **moyen**, contrat § 3.7). Pour chaque enseignement $e$ de volume $V_e$ minutes :
$$m_{01}(e)=\Big\lceil \tfrac{1}{60}\Big(V_e-\sum_{\ell\in L_e}\lvert\mathrm{meet}(\ell)\rvert\,(b_\ell-a_\ell)\Big)^+\Big\rceil ;\qquad\text{un dépassement ne coûte rien.}$$
Aujourd'hui le nombre de séances par semaine est saisi (1 à 6, P:123) et le manque n'est connu qu'au déploiement (D:102-148).

**Multiplicateurs de semaines** (contrat § 3.7). h01 à h03 : 1 par paire qui se chevauche **et** se rencontre. h04 à h09 : inchangés. h10 : 1 si $\mathrm{meet}(\ell)$ croise les semaines du vœu. h11 : maximum sur les semaines. h12 : une fois par ressource si la paire est fautive dans au moins une semaine. $n_1$, $n_4$, $n_9$ : somme sur les semaines. $n_2$ : × nombre de semaines où la paire se rencontre. $n_3$ : × semaines communes ; avec `cmParRang`, comparaison du $i$-ième CM et de la $i$-ième autre séance, réunions triées par (semaine, jour, début). $n_5$, $n_6$ : × semaines de $\mathrm{meet}(\ell)$ où le vœu vaut. $n_7$, $n_8$, $s_{10}$ : × $\lvert\mathrm{meet}(\ell)\rvert$. $P$ : couples (vœu, semaine). Sans calendrier, tout vaut v1.2 ; avec $W$ semaines pleines et sans fermeture, $C=W\cdot C_{\text{v1.2}}$.

**Règles journalières et semaines** (h11, h12, s01, s04, s09 ; contrat § 3.7). Le profil de présence de $u$ en semaine $w$ est $v_u(w)=([w\in A_u(\ell)])_{\ell\in L_u}$ ; ses **classes** sont les ensembles de semaines de même profil non nul. La règle journalière de $u$ au jour $j$ se calcule exactement par classe, avec le poids $\lvert K\setminus F_j\rvert$ : somme pondérée pour s01, s04 et s09, maximum sur les classes ouvertes pour h11, union pour h12. Hypothèse : une journée vide ne coûte rien (démonstration : `docs/recherche/R6-marge-calendriers.md`, théorème 5). Avec des masques en intervalles, $K_u\le 2m_u-1$, où $m_u$ est le nombre de masques distincts des séances de $u$. Les vœux datés et les conflits n'ont besoin d'aucun segment.

## 6. Bornes et graphes : ce que ces outils donnent (*fait*, 43 instances `design`, `bench/analysis/structure.py`, 6 tests)

**Borne par décomposition.** $C$ est une somme de termes portant sur des parties disjointes du coût ; la somme des minimums séparés minore donc l'optimum. Retenu : (i) salles, $n_7,n_8,s_{10}$ : **problème de transport** relâché (séances vers classes de salles,
capacité en minutes de la semaine) ; (ii) temps, $n_2,n_5,n_6$ : une **affectation entière par enseignant**, jours distincts compris ; (iii) les autres termes minorés par 0.
Validité testée contre la solution plantée, et sous le meilleur coût connu sur les 43 instances. Depuis CX-14, le bloc (ii) porte sur $n_2,n_3,n_5,n_6$, par grappes de 16 séances au plus (`bench/analysis/structure_cm.py`).
**Borne par feuille** (proposée, démontrée, non mesurée : `docs/recherche/R4-bornes-decomposition.md`). On prend un sous-problème par feuille $g$, sur les séances $L_g$ : $n_4$ y est exact. Les termes vus par plusieurs feuilles y sont partagés par des poids $\alpha_{t,g}\ge0$, nuls hors des feuilles qui voient tout le terme, et de somme au plus 1. $\sum_g$(borne prouvée du sous-problème $g$) minore $C$ sur les placements valides (théorème 1). La meilleure combinaison de poids se cherche par sous-gradient, car la borne est concave en $\alpha$. Condition à ne pas oublier : h12 entre dans le sous-problème sous forme « toutes paires », donc seulement si les trajets sont plus courts qu'un créneau.

| Famille (instances) | Écart médian (meilleur − borne) / meilleur | Étendue | Écart < 25 % (borne « informative », protocole § 5) |
|---|---:|---:|---:|
| ITC-2007 impaires (10) | 20,0 % | 1,3 à 69,4 % | 8 |
| Synthétiques S3 à S5 (6) | 25,7 % | 23,3 à 30,7 % | 2 |
| Supérieur privé (27) | 55,2 % ; **45,0 %** avec CX-14 | 12,7 à 81,0 % | 5 ; 6 avec CX-14 |
| Toutes (43) | 30,7 % ; **29,8 %** avec CX-14 | | 15 ; 16 avec CX-14 |

`comp11` : meilleur 744, borne 734, donc à 1,3 % au plus de l'optimum ; `comp13` : 6,7 %. Pour mémoire, les bornes natives de CX-08 étaient 18, 54, 426 et 734 (catalogue § C ; instances non recroisées).

**Pourquoi le privé est loin.** Coût du noyau, 15 s, poste chargé (ordres de grandeur) : CM d'abord ($n_3$) 185 sur 314, 325 sur 567, 780 sur 2 145, 2 990 sur 13 471 ; salles 104, 132, 885, 8 561. CX-14 borne $n_3$ par grappes de cours (17 bornes relevées sur 27 dans le privé, jamais au-dessus du meilleur coût, `results/audit/2026-12-03-structure-design-cx14.jsonl`, rejoué par le coordinateur) : l'écart reste large, la borne du privé n'est **pas** informative.
Question de fond liée au calendrier : dans une semaine type **répétée**, « CM avant TD » n'a de sens que la première semaine ; avec des dates, c'est le $i$-ième TD après le $i$-ième CM (plan, question 9).

| Outil | Résultat mesuré |
|---|---|
| Graphe des conflits | densité 0,03 à 0,33 ; **une seule composante** dans 25 instances sur 43, au plus 8 : découper par composantes ne suffit pas |
| **DSatur** avec salles (solution initiale) | complet sur 15 sur 16 hors privé ; incomplet sur **26 sur 27** du privé (1 à 24 séances). Le noyau (IFS) : 0 séance non placée, 43 sur 43. DSatur peut **amorcer**, pas remplacer |
| Symétries | séances jumelles : 29 % de classes distinctes sur ITC-2007, 76 % dans le privé, presque aucune sur S3 à S5 ; salles : 59 pour 40 classes (privé, 2 000 étudiants), 60 pour 12 classes (S5) |
| Décomposition temps puis salles | $x$ contre $y+z$ : 1,5 à 13 fois moins de variables |
| Couplage / transport | borne des salles exacte à la relaxation près ; domine la borne dans le privé |

## 7. Écarts entre le code et le modèle

**Le code fait, le modèle ne le dit pas**

1. Séance sans créneau : aucune pénalité dans Timefold, la solution incomplète vaut 0 (C2). Séance sans aucun créneau de son régime : Timefold lui ouvre **toute** la grille (`T domain/Lecon.java:141-144`), le noyau rend la main (`K Construction.java:47`).
2. $P$ se calcule sur le régime et la longueur **sans retirer les indisponibilités** (`bench/verifier/soft.py`, `preferred_max` ; `K Donnees.java:64-65`) : la constante dépasse parfois l'atteignable, $C^\ast>0$ même pour un planning parfait, et le gap est surestimé. Sans effet sur l'ordre des solutions.
3. $n_8$ a une marge de 10 places en dur, $n_9$ et « à la suite » une pause de 30 min en dur (`UsageDesSalles.java:20`, `:23` ; `K Etat.java:190`).
4. h12 et $n_9$ ne regardent que des voisines ; sans départage, le score dépendait de l'ordre (C1, corrigé, fusionné par #328).
5. Le recuit du noyau reste **dans le faisable** et ne remonte jamais le niveau moyen dans sa stratégie par défaut (`FILTRE`, `K Noyau.java:19` ; `K Recuit.java:95-98`) ; la variante d'ablation `OSCILLE` accepte un moyen au plus 4 au-dessus du meilleur (`:43-44`, `:75-80`) : le modèle n'impose ni l'un ni l'autre, c'est un choix de recherche.
6. Par défaut, la chaîne de Kempe ne suit que les séances **au même créneau de départ** (`K Voisinages.java:153-165`, test `:156`) : avec deux créneaux ou des grilles qui se chevauchent, elle n'est pas close ; le coup invalide est rejeté, donc perdu (qualité, pas justesse). La variante d'ablation `KEMPE` suit les chevauchements (`:149-151`, `:168-182`).
7. Corrigé aujourd'hui : le départ CP-SAT ignorait la marge et pouvait **« prouver » l'infaisable à tort** (`F:45` avant `c90e03b5`) ; trois tests, qui échouent sur l'ancienne règle. Sans effet sur `starts` (aucune marge dans ces instances).
7 bis. Timefold : une séance en distanciel non épinglée n'a **aucune** salle possible, et les salles se filtrent à la capacité nominale (`T domain/Lecon.java:145-149`) ; le contrat (§ 3) et le noyau lui en permettent une (`K Donnees.java:89-95`). Conséquence (*démontré*, contre-exemple A, M, B de R10 § 2, Q38) : sans inégalité triangulaire (Q24), une salle donnée à une séance à distance peut satisfaire h12 ; Timefold manque alors un planning que le contrat dit faisable, le noyau peut le trouver. **Décidé** (chef, 4 déc., Q40) : une séance en distanciel ne situe personne ; h12, $n_1$ et $n_9$ l'ignorent même avec une salle, qui reste permise et coûte $n_7$. Contrat, vérificateur et noyau à aligner par le coordinateur ; Timefold est déjà conforme pour les séances non épinglées.

**Le modèle dit (ou devrait), le code ne le fait pas**

8. Marge dans Timefold, déploiement et saisie (catalogue § D.1). 9. Semaines, dates et volume dans le calcul (F-1 ; § 5.2). 10. Plafond hebdomadaire $\sum_\ell (b-a)\le H_u$ : seulement averti (catalogue § A). 11. Indisponibilités : filtre du domaine dans le noyau, pénalité seule dans Timefold (m2).
12. Conflits par élève (F-5) : $U_\ell$ porte des feuilles, pas des inscrits. 13. Hall : la relaxation ne pose la condition que pour les familles et leurs unions deux à deux (`F:126-132`), donc **nécessaire mais pas toujours suffisante**. 14. Contraintes déclarées : aucun oracle exact.

## 8. Méthodes de la littérature face aux difficultés du banc

| Difficulté | Méthode connue | Référence | Appliquée ? |
|---|---|---|---|
| **Lenteur** | évaluation par delta, voisinage composite | Bellio et al., arXiv 1409.7186, § 4.2 (texte lu en partie) | oui, noyau (105 000 à 304 000 évaluations/s, catalogue § C) |
| | temps d'abord, salles ensuite | Lach et Lübbecke 2012 (lu, R1 § 2) : exact si une séance occupe une seule période ; **pas** chez nous avec les séances doubles (contre-exemple, R1 § 3) | oui, relaxation `F`, Hall partiel ; l'étape 1 reste une borne valide |
| **Solution initiale** | DSatur (Brélaz 1979 : **référence citée de mémoire, non relue**) | — | essayé ici : insuffisant seul dans le privé (§ 6) |
| | recherche itérative avant, statistiques de conflits | Müller, thèse 2005 (notice) | oui, noyau |
| | échange récursif (« recursive swapping ») | FET, [description de l'algorithme](https://lalescu.ro/liviu/fet/doc/en/generation-algorithm-description.html) (lue) | même famille que l'expulsion du noyau (`K Construction.java:158`) ; non comparé |
| **Salles** | couplage à chemins augmentants | classique | oui (`K Couplage.java`) ; **flot à coût minimum : non**, le couplage du noyau est faisable mais ne minimise pas le coût |
| | affectation d'intervalles : NP-complet | [Carter, Tovey 1992](https://pubsonline.informs.org/doi/abs/10.1287/opre.40.1.S28) (résumé) | repli CP-SAT (`F:172`) |
| **Contraintes globales** | intervalles, `NoOverlap` | CP-SAT | oui (`A/cpsat/agenda.py:24`, `:65`) |
| **Symétries** | ordre lexicographique des jumelles, classes de salles ; supernœuds et multicoloration | supernœuds : Burke et al. 2010 (lu, R1 § 2), temps de CPLEX divisé par environ 4 sur Udine | jumelles : oui (`A/cpsat/model.py:133`) ; salles : non (§ 6 dit combien) |
| **Infaisabilité** | comptages, cliques, Hall, relaxation ; noyau minimal (QuickXplain, Junker 2004) | catalogue [6] (notice) | comptages codés (branches à pousser) ; noyau minimal : essayé, hors du produit (*décision*) |
| **Qualité** | recuit à un seul niveau, poids élevé sur le dur, réglé entre 10 et 1 000 | Bellio et al., § 4.1 et tableau des paramètres (lu) : l'espace **contient** les conflits | **non** : le noyau reste dans le faisable ; essai à faire à l'étape 4 |
| | oscillation stratégique entre faisable et infaisable | Glover et Hao (résumé) | non ; candidate pour le blocage du niveau moyen |
| | LNS, fix-and-optimize | [Ceschia et al.](https://arxiv.org/pdf/2201.07525), § 4.6 : ITC-2019 gagnée par fix-and-optimize (lu ; une phrase, sans détail) | non ; **une** LNS à fenêtres retenue pour l'essai, reconstruction par le noyau, arrêt défini (`docs/recherche/R5-metaheuristiques.md`) |
| **Bornes** | objectif coupé en deux, somme des bornes | Cacchiani et al. 2013 (résumé) | **oui, § 6** |
| | motifs de journée, génération de colonnes | Bagger et al. 2019 (résumé) | non |
| **Semaines différentes** | horaire = ensemble de semaines, jours, début, durée ; conflit si les quatre se croisent | [Holm et al., MIP d'ITC-2019](https://backend.orbit.dtu.dk/ws/files/221992887/A_MIP_Formulation_of_the_International_Timetabling_Competition_2019_Problem.pdf), § 4.2.7 à 4.2.9 (lu) | non : § 5.2 |
| | une séance par semaine, semaines libres | langage UTP, [Barichard et al. 2022](https://leria-info.univ-angers.fr/~marc.legeay/publi/2022_constraint_language_for_university_timetabling_problems.pdf), § 2.5 (lu en partie) | écartée en première version (plan, § 4) |

## 9. Ce que ce modèle change pour la suite

1. **Borne** : $n_3$ par grappes est fait (CX-14, § 6) ; reste la borne par feuille ($n_4$ exact, R4) et l'étape 1 des deux étapes (R1 § 3), pour que le gap du supérieur privé soit publiable avant le gel (protocole § 5 demande moins de 25 %).
2. **Couplage à coût minimum** dans la réaffectation des salles et la passe finale de la marge : les salles font jusqu'à 64 % du coût à 2 000 étudiants.
3. **Kempe close sur les intervalles** et **seuil oscillant** du niveau moyen : étape 4, avec ablation.
4. **Symétries des salles** : inutile au noyau (recherche locale), utile à l'oracle.

## 10. Compilateur de modèle (version de travail, **à valider par le chef**, aucun code)

Sources et choix : `docs/recherche/R2-modeles-adaptatifs.md`. Fiches des règles : `MODELE_FICHES.md`.

Un **gabarit** est $g=(\text{id},\ \text{portée},\ \text{paramètres},\ \text{niveau},\ \text{poids},\ \text{décompte})$ : la portée est un filtre d'entités (séances, feuilles, enseignants, salles), le décompte une fonction $n_g(x)\in\mathbb N$ vérifiée par le vérificateur.
Un **profil** $\theta$ donne, pour chaque gabarit, $\mathrm{niv}_\theta(g)\in\{\text{dur},\text{moyen},\text{souple},\text{coupé}\}$, ses paramètres et son poids $w_\theta(g)\in\{1,\dots,1000\}$ au niveau souple (un poids nul s'écrit « coupé » : forme canonique, `R2-proprietes.md` § 2). Le vœu préféré (s06) est une récompense : son terme est $P-n_{06}\ge 0$.
Schéma du profil : `docs/recherche/R2-profil.schema.json` ; profils : `docs/recherche/profils/`.

$$\mathrm{Compiler}(I,\theta)=M(I,\theta):\quad \operatorname{lex\,min}\Big(\sum_{g\,\text{dur}} n_g(x),\ \sum_{g\,\text{moyen}} n_g(x),\ \sum_{g\,\text{souple}} w_\theta(g)\,n_g(x)+c_\theta\Big)\quad\text{s.c. } x_\ell\in D_\theta(\ell)$$

où $D_\theta(\ell)$ filtre les gabarits durs **unaires** (type, capacité, régime, indisponibilité) et $c_\theta$ est la constante qui rend le coût positif. **Composition** : un ensemble de relations $\text{requiert}(g,g')$, $\text{exclut}(g,g')$, $\text{borne}(g,\text{paramètre},[a,b])$ ; $\mathrm{Compiler}$ n'est défini que si elles tiennent, sinon il rend la liste des violations (en phrases).

Propriétés, pour chaque moteur (preuves et contre-exemples : `docs/recherche/R2-proprietes.md`) :

- (P1) $M_e(I,\theta_0)$ égale le modèle du **contrat**, terme à terme, par construction. Il n'existe pas un seul « modèle actuel » : Timefold et le noyau s'écartent du contrat de façons différentes (§ 7). Filtrer une règle dure unaire ou la compter en dur donne le même optimum **si l'instance est faisable** (lemme F), pas sinon.
- (P2) **Théorème** : abaisser le niveau d'une règle, baisser son poids ou la couper laisse inchangés les niveaux au-dessus du sien et n'augmente pas l'optimum de son niveau. Hypothèses : profils valides ; terme $\ge 0$ sur $D_\theta$ ; $D_\theta(\ell)$ = intersection des filtres durs unaires, **sans repli** si elle est vide ; aucun autre paramètre changé. Faux avec un repli comme celui de `T domain/Lecon.java:141-144`, et faux pour les **modules** qui relâchent (marge, calendrier), qui ne sont pas des règles.
- (P3) $\mathrm{Compiler}$ est **totale ou refuse**, par construction, si la table (moteur, gabarit, niveau) → {tient, refuse} n'a pas de branche par défaut. Contre-exemples dans le code : Timefold ignore les champs inconnus (M5) et ne compile pas c01 (C2).
- (P4) Le vérificateur, paramétré par le même $\theta$, est d'accord sur $D_\theta$. Cela se teste ; ça ne se démontre pas. Par linéarité (lemme L), il suffit que chaque gabarit soit d'accord.

Profils types : `superieur_prive` (calendrier, marge, stabilité ; *décision* pour le calendrier et la marge, *hypothèse* pour le reste), `lycee` (semaines A/B, alignement, élèves) et `formation_pro` (dates, heures à la suite, choix de l'enseignant). Les deux derniers sont des hypothèses tirées du catalogue (`profils.md`), et tous les moteurs actuels les refusent (P3).

## 11. Réoptimisation après un geste (version de travail, **à valider par le chef**, aucun code)

Sources, pseudo-code, hypothèses H-inc0 à H-inc4 : `docs/recherche/R3-reoptimisation.md`.

Donné $x_0$ valide, une épingle $P$ (séances imposées par l'utilisateur, positions $p_\ell$) :

$$\operatorname{lex\,min}\big(h(x),\ m(x),\ f(x)+\lambda\, d(x,x_0)\big)\quad\text{s.c.}\quad x_\ell=p_\ell\ (\ell\in P),\qquad d(x,x_0)=\sum_{\ell\notin P}\hat\pi_\ell\big(\omega^t[s_\ell\ne s^0_\ell]+\omega^j[j(s_\ell)\ne j(s^0_\ell)]+\omega^r[r_\ell\ne r^0_\ell]\big)$$

$\hat\pi_\ell=\pi_\ell/\bar\pi$ : nombre de personnes touchées par $\ell$ (étudiants de ses feuilles, enseignants), divisé par sa moyenne sur $L$. Valeurs proposées (R3 § 3, *hypothèse*, à calibrer au banc) : $\omega^r=1$, $\omega^t=\omega^j=4$, $\lambda=5$. Un changement de jour coûte ainsi deux fois un changement d'heure, comme chez Phillips et al. 2017 (§ 6.1). $d$ se mesure toujours par rapport à $x_0$ : le planning **publié** s'il existe, sinon le dernier état validé (*décision* du chef, 3 déc.). $\omega^r$ reste 1 après publication jusqu'au questionnaire D5 (*décision* d'attente). Pour $\lambda\to\infty$ : perturbation minimale ; $\lambda=0$ : optimisation à froid. L'épingle change le problème : **$f^\ast$ sous $P$ peut être plus grand que $f(x_0)$** même sans conflit.

Voisinage de réparation $F$ (séances libres), les autres fixées : $\mathrm{Sol}(F)\subseteq\mathrm{Sol}(\text{tout})$, ensembles de solutions valides : toute solution du sous-problème est valide pour le tout, puisque les règles comptent les séances fixes. L'inclusion ne vaut pas pour l'optimalité.
Élargissement : profondeur 1 **exhaustive** si le geste chasse **une** séance ; s'il en chasse $k\ge2$ (au plus $d_\ell(\lvert U_\ell\rvert+1)$ sur une grille unique ; borne générale avec des grilles qui se chevauchent : R3 § 2.3), séparation et évaluation **conjointe**, car les replacer une à une peut échouer à tort (R3 § 2.3) ; puis séparation et évaluation bornée de profondeur 2 et 3 (UniTime, MISTA 2009), puis **fenêtres en cases** (créneaux proches × salles compatibles, Phillips et al. § 6), puis tout. Seules la profondeur 1 à une chassée et une séparation et évaluation **finie** prouvent qu'il faut élargir. **Pas** de boule de 2 sauts : sur nos instances elle contient 48 à 97 % des séances (médiane, R3 § 2).
Vérification instantanée : deltas du noyau, 912 positions au plus par séance sur nos instances, environ 10 ms **calculés** à 105 000 évaluations par seconde.

