# R2 · Profil θ : composition, forme canonique, propriétés P1 à P4

3 décembre 2026, chercheur (Claude n° 2). Suite de [R2-modeles-adaptatifs.md](R2-modeles-adaptatifs.md). Schéma : [R2-profil.schema.json](R2-profil.schema.json). Profils : [profils/](profils/) (`theta0`, `superieur_prive`, `lycee`, `formation_pro`).
Modèle compilé : `MODELE_MATHEMATIQUE.md` § 10. Notations : niveaux dur ≻ moyen ≻ souple ≻ coupé ; $F_\theta=(F^d,F^m,F^s)$ ; valeurs lexicographiques $v^d=\min_{D_\theta}F^d$, $X^d=\arg\min$, $v^m=\min_{X^d}F^m$, $X^m$, $v^s=\min_{X^m}F^s$.

## 1. Composition : ordre de résolution d'un profil

| Pas | Règle | Source | Exemple |
|---|---|---|---|
| 1 | **Fusion** : défauts de la base, puis profil type (`herite_de`), puis réglages de l'école ; champ par champ, par identifiant de règle, le dernier gagne | *hypothèse* | l'école change `s04.poids` sans recopier le reste |
| 2 | **Activation** (« ne compte que si ») : condition fausse → règle **sans objet**, écrite au rapport, non compilée, jamais une erreur | catalogue, `dependances.md` « Activations » | `s01` avec un seul campus |
| 3 | **Requiert** : active($g$) ⇒ active($g'$) au niveau demandé | catalogue ; contrat | marge ⇒ h04 dur ; m01 ⇒ calendrier ; `cmParRang` ⇒ calendrier ; s10 ⇒ marge ; `ENS.REGLE.QUALIFIE` ⇒ `CHOIX_ENSEIGNANT` |
| 4 | **Exclut** : jamais les deux actives | contrat § 3.7 ; catalogue « Exclusions » | calendrier ⟂ déclarées (v1.3) ; `DEMI_JOURNEES` ⟂ `JOURNEE_CONTINUE` |
| 5 | **Bornes** entre paramètres | catalogue « Bornes » | plafond de h11 ≤ `REG.TRAVAIL.MAX_JOUR` |
| 6 | **Capacité du moteur** : table (moteur, gabarit, niveau) → tient / refuse. **Plancher** : c01, c02, h01, h02, h03 n'ont que le niveau « dur », jamais réglable (*décision* du chef, 3 déc., Q7) | contrat § 3.6 et § 3.7 (d) ; Q7 | Timefold refuse le calendrier ; tous refusent `GRP.REGLE.CONFLIT_ELEVES` ; h01 souple refusé partout |
| 7 | **Tensions** : avertissement, jamais refus | catalogue « Tensions » | s04 contre s02 |

Les pas 3 à 5 suivent les rangs du catalogue (graphe sans cycle). Sur un θ donné, c'est une **vérification** linéaire en nombre de relations, pas une recherche.
**Fait** : trois relations des pas 3 et 4, et le plancher du pas 6, sont codés dans le schéma (`allOf`). Les quatre profils passent. Dix profils fautifs sont refusés : marge sans h04 dur, calendrier avec déclarées, m01 sans calendrier, poids nul, poids hors souple, et c01, c02, h01, h02 ou h03 en souple. Validation `jsonschema` 4.26, script de travail hors dépôt.
**Constat sur les profils types** : `lycee` et `formation_pro` sont **refusés par tous les moteurs actuels** (pas 6). Ils contiennent des règles qu'aucun moteur ne tient : élèves, alignement, choix de l'enseignant. C'est le comportement voulu par P3. Le profil `lycee` est de plus **incompilable en v1.3** (barrettes par contrainte déclarée et semaines A/B) : question Q5, **reportée** par le chef le 3 déc., le supérieur privé passant d'abord.

## 2. Forme canonique et empreinte

Forme canonique : défauts écrits en entier, poids nul interdit (le schéma l'impose : on écrit « coupé »), clés triées, champs `source` et `ref` retirés. L'empreinte de θ est le SHA-256 de cette forme ; celle du modèle porte sur $(I,\theta)$.
**Proposition** : même forme canonique ⇒ même modèle compilé, car le compilateur est une fonction de la forme canonique. **La réciproque est fausse** : `s01` souple et `s01` coupé donnent le même modèle sur une instance à un seul campus (pas 2). L'invariant (iii) de R2 § 3 se lit donc « même forme canonique ⇒ même empreinte de modèle », jamais l'inverse.

## 3. P1 : $M(I,\theta_0)$ égale le modèle actuel au bit près

**Énoncé corrigé.** Pour chaque moteur $e$, $M_e(I,\theta_0)$ égale le modèle du **contrat** (v1.3 sans calendrier), terme à terme. *Par construction* : si $n^e_g=n^{\text{contrat}}_g$ pour chaque gabarit, les sommes pondérées par les mêmes poids sont égales (lemme L, § 6).
**Contre-exemple à l'énoncé initial** (« le » modèle actuel) : il n'y en a pas un seul. Timefold ne pénalise pas c01 (constat C2) et ouvre toute la grille quand le régime est vide (`T domain/Lecon.java:141-144`) ; le noyau filtre h10 dans le domaine, Timefold le pénalise (`MODELE_MATHEMATIQUE.md` § 7, points 1 et 11). Un θ0 unique ne reproduit pas les deux moteurs : leurs écarts au contrat se listent, ils ne se recopient pas.

**Lemme F (filtre et règle dure).** Soit $g$ un gabarit dur unaire. Si une solution $x\in D_{\theta\setminus g}$ a $F^d(x)=0$, filtrer $g$ dans le domaine ou le compter en dur donne les mêmes $v$ et les mêmes ensembles optimaux $X^d, X^m, X^s$.
*Preuve.* En comptant, $v^d=0$ et $X^d=\{x\in D_{\theta\setminus g}:F^d(x)=0\}$. Puisque $n_g\ge0$, ces $x$ ont $n_g(x)=0$, donc sont dans $D_\theta$ : $X^d=\{x\in D_\theta : F^d_{-g}(x)=0\}$, qui est l'ensemble obtenu en filtrant. Les niveaux suivants sont minimisés sur le même ensemble par les mêmes fonctions. ∎
*Si aucune solution n'a $F^d=0$, c'est faux.* Une séance, deux créneaux ; A : enseignant indisponible (h10 = 1) ; B : deux conflits avec des séances épinglées (h02 = h03 = 1). En comptant, $v^d=1$ (A) ; en filtrant h10, $v^d=2$ (B).

## 4. P2 : abaisser ou couper une règle n'augmente pas l'optimum

**Théorème.** Hypothèses : (H1) θ et θ' valides (§ 1) ; θ' ne diffère de θ que par une règle $g$, dont le niveau baisse (dur → moyen → souple → coupé) ou dont le poids souple baisse. (H2) $n_g\ge0$ sur $D_\theta$ ; pour s06, le terme est $P-n_{06}\ge0$, vrai sur $D_\theta$ car $P$ prend le maximum sur les créneaux recevables. (H3) $D_\theta(\ell)=\bigcap_{g'\text{ dur unaire}}A_{g'}(\ell)$, **sans repli** si l'intersection est vide. (H4) Aucun autre paramètre ne change. Soit $a$ le niveau de $g$ dans θ. Alors les niveaux au-dessus de $a$ gardent leur valeur et leur ensemble optimal, et $v'^a\le v^a$.
*Preuve.* Si $g$ n'est pas un filtre, $D_{\theta'}=D_\theta$ et les fonctions des niveaux au-dessus de $a$ sont identiques : mêmes valeurs, même ensemble $X$. Au niveau $a$, $F'^a=F^a-n_g$ (ou $F^a-(w-w')n_g$) $\le F^a$ point par point sur $X$, donc $\min_X F'^a\le\min_X F^a$. Si $g$ est un filtre, il est dur, donc $a$ = dur. Par (H3), $D_{\theta'}\supseteq D_\theta$, et $F'^d=F^d$ sur $D_\theta$ (où $n_g=0$). Le minimum sur un ensemble plus grand est plus petit ou égal. ∎
*Corollaire* : couper une règle ne rend jamais infaisable une instance faisable ($v^d=0$ reste 0).

| Contre-exemple | Hypothèse violée | Construction |
|---|---|---|
| **Repli** (compilateur qui généralise celui de `Lecon.java:141-144` : domaine vide → tout ouvert, règles alors comptées) | H3 | Séance $\ell$ (régime R, enseignant $e$, groupe $g$). A est dans R mais $e$ y est indisponible, et une séance épinglée de $e$ et une de $g$ y sont déjà : $F^d(A)=1+2=3$. B est hors régime : $F^d(B)=1$ (h08). Avec h08 et h10 filtrés, le domaine est vide, donc le repli ouvre {A, B} : $v^d=1$. Couper h10 : $D'=\{A\}$, sans repli, $v'^d=2>1$ |
| **Module qui relâche** (marge, calendrier) | « règle » | Couper la marge rétrécit $R_\ell$ (§ 5.1 du modèle) : `comp01` devient infaisable (64 séances, 60 places, `PARAMETER_CATALOG.md` § C). Calendrier : $C$ change d'unité ($C=W\cdot C_{v1.2}$, contrat § 3.7 (a)) : les valeurs ne se comparent pas |
| **Niveaux au-dessous de $a$** | hors énoncé | $x\in\{A,B\}$ ; $n_g(A)=1$, $n_h(B)=1$, $g$ et $h$ durs : $v^d=1$, $v^m=0$. $g$ passe au moyen : $v'^d=0$ (A), $v'^m=1$ |
| **Heuristique** | hors énoncé | P2 vaut pour l'optimum exact ; pour le noyau, seulement en statistique (comme § 5.1 du modèle) |

La note du § 10 du modèle (« filtre de domaine plus large ») est exactement (H3) : une règle ne doit jamais **retirer** du domaine quand on la coupe. Seul un repli peut le faire.

## 5. P3 : le compilateur est total ou refuse

**Énoncé.** Pour tout θ valide et tout moteur $e$, $\mathrm{Compiler}_e(I,\theta)$ rend un modèle dont les règles sont **exactement** les règles actives et activées de θ sur $I$, ou refuse avec la liste des règles qu'il ne tient pas.
*Preuve par construction*, sous trois exigences d'écriture : (i) les gabarits sont un ensemble fini et énuméré (motif `propertyNames` du schéma) ; (ii) le compilateur parcourt les règles actives et, pour chacune, consulte la table (moteur, gabarit, niveau) → {tient, refuse}, **sans branche par défaut** ; (iii) le rapport liste les règles compilées et les règles sans objet. Il n'y a alors que deux issues par règle, et l'énoncé suit par épuisement. Test : rapport = règles actives, et une règle inconnue doit être refusée.
**Contre-exemples dans le code actuel** : Timefold ignore les champs inconnus (constat M5, contrat § 3.6), donc la marge est perdue sans un mot ; c01 est actif mais non compilé (C2). Un poids nul était ambigu (ignoré ou actif ?) : la forme canonique le supprime (§ 2).

## 6. P4 : le vérificateur, paramétré par le même θ, est d'accord

**Énoncé.** Pour tout $x\in D_\theta$, `verify`$_\theta(I,x)=F_\theta(x)$, et `o01` se rapporte à part. C'est l'accord de **deux programmes** : il ne se démontre pas, il se teste.
**Lemme L (linéarité).** Si $n^V_g(x)=n^e_g(x)$ pour chaque règle active et chaque $x\in D_\theta$, alors les trois niveaux sont égaux : ce sont des sommes des mêmes termes, avec les mêmes poids lus dans le même θ. ∎ Le test se fait donc **gabarit par gabarit** : mutations de `bench/verifier/tests/test_mutations.py`, confrontation 100 sur 100 (contrat § 9, v1.1).
Pièges : (a) une règle filtrée doit **quand même** être comptée par le vérificateur, et l'accord n'est exigé que sur $D_\theta$ ; (b) `o01` n'est pas un terme de $C$ ; (c) l'ordre des tris (C1, corrigé par #328) faisait dépendre $n_g$ de l'ordre ; (d) avec le calendrier, le vérificateur compte par semaine et le noyau par segment : leur accord est le théorème de R6 ; (e) la constante $P$ (§ 7.2 du modèle) est fausse de la même façon dans les deux : P4 tient, mais $C^\ast>0$.

## 7. Questions ouvertes

Q4 à Q7 de [QUESTIONS.md](QUESTIONS.md), toutes tranchées le 3 déc. : Q4 et Q6 acceptées par le coordinateur ; Q5 reportée par le chef ; Q7 décidée par le chef (c01, c02, h01, h02 et h03 restent dures ; plancher écrit dans le schéma).
