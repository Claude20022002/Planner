# R6 · Marge de capacité et calendriers multiples

3 décembre 2026. Première version par le coordinateur ; § 3 à § 5 par le chercheur (Claude n° 2) : segmentation par ressource, preuve et coût. **Question** : ces deux décisions du chef gardent-elles la structure exploitable (relaxations, décomposition) ?

## 1. Marge (coordinateur)

- Coût **convexe par salle choisie** : un coût unitaire par couple (séance, salle). La structure d'affectation ou de flot des salles est **conservée** ; la relaxation n'est pas affaiblie par la marge elle-même (coût linéaire en $z_{\ell r}$, *démontré* : $\phi_r(n_\ell-q_r)$ est une constante par couple).
- Effet attendu sur la recherche : domaines de salles plus grands, plus de salles quasi équivalentes (symétries accrues) : *hypothèse*.
- **Mesuré** (improve) : places × 1,0 : C médian 0,992 (bruit), aucune perte ; places × 0,95 : **22 → 54 résolus sur 54**, 0 évitable, 7 % de dépassement au plus.
- Limite : la post-condition `o01` (dépassement évitable) **n'est pas** un terme de $C$ : elle casse la correspondance avec l'optimum ; l'oracle la rapporte seulement.
- Capacité molle d'ITC-2007 : pénalité par étudiant sans place (Ceschia et al. [14]) ; UniTime : rapport de places attendu [3]. Politiques d'universités publiques : jamais au-dessus de la capacité (`docs/PROCESSUS_ETABLISSEMENTS_PRIVES.md`).

## 2. Calendriers : constat (coordinateur)

- Masque fixe : le graphe des conflits **perd des arêtes** ; les règles journalières se comptent par **segment**.
- **Mesuré, CX-16, serveur libre** : à 8 segments, le noyau garde 54,9 % (privé 300) et **47,5 %** (privé 800) de son débit ; sans calendrier, le privé 800 perd 13,7 %. **Point d'arrêt du plan franchi.**
- Cause (lecture de `bench/kernel/java/EtatCalendrier.java`, branche `etude/mot-14-noyau-calendrier`, confirmée le 3 déc.). Les présences sont des masques de bits sur des segments **globaux** (`Calendrier.Presence`). Une `Journee` existe par (ressource, jour, segment) (`EtatCalendrier.java:26`). Chaque coup boucle sur les bits actifs de la séance pour chacune de ses ressources (`:75-88`) et, pour s02, pour son enseignement (`:40-45`). Le maximum de h11 se recalcule sur **tous** les segments (`:89-93`).
- ITC-2019 : semaines comme ensemble dans l'horaire ; pas de segments (Holm et al. [15]).

## 3. Segmentation par ressource : énoncé et preuve

Notations du contrat § 3.7. $A_u(\ell)$ : semaines de $\ell$ pour la ressource $u$ (`semainesParFeuille` pour une feuille, `semaines` sinon) ; $F_j$ : semaines dont le jour $j$ est fermé ; $L_u$ : séances de $u$. Une **règle journalière** de $u$ au jour $j$ et à la semaine $w$ vaut $f\big(\{\ell\in L_u : j(\ell)=j,\ w\in A_u(\ell)\setminus F_j\}\big)$. Ce sont h11, h12, s01, s04 et s09 : chacune ne lit que les séances de $u$ présentes ce jour-là (contrat § 3.2, § 3.3).
**Profil de présence** de $u$ : $v_u(w)=\big([w\in A_u(\ell)]\big)_{\ell\in L_u}\in\{0,1\}^{L_u}$. **Classes** de $u$ : les ensembles de semaines de même profil non nul ; $K_u$ est leur nombre.

**Théorème 5 (équivalence).** On suppose (H-0) qu'une journée vide ne coûte rien, $f(\emptyset)=0$, ce que vérifient les cinq règles : s01 est tronqué à 0 (`bench/verifier/soft.py:13`), et les autres comptent des paires, des rangs ou des minutes de séances présentes. Alors, pour tout placement $x$, chaque règle journalière de $u$ au jour $j$ se calcule **exactement** sur les classes de $u$ avec les poids $p_{K,j}=\lvert K\setminus F_j\rvert$ :
somme sur les semaines (s01, s04, s09) $=\sum_K p_{K,j}\,f_K(x)$ ; maximum sur les semaines (h11) $=\max_{K:\,p_{K,j}>0}f_K(x)$ ; « en faute dans au moins une semaine » (h12) = union sur les classes où $p_{K,j}>0$.
*Preuve.* Soit $w\notin F_j$. L'ensemble des séances lues en $(u,j,w)$ est $\{\ell : j(\ell)=j,\ v_u(w)_\ell=1\}$ : il ne dépend que de $x$ et du profil $v_u(w)$. Deux semaines ouvertes de la même classe donnent donc la même valeur $f_K(x)$. Une semaine de $F_j$ lit l'ensemble vide et vaut 0 (H-0) : elle sort de la somme, et ne relève pas le maximum puisque les valeurs sont $\ge0$. Les semaines de profil nul lisent aussi l'ensemble vide. On regroupe la somme par classe : chaque classe $K$ compte $\lvert K\setminus F_j\rvert$ fois. Pour le maximum et l'union, seules comptent les classes ayant au moins une semaine ouverte. ∎

**Corollaire 6.** Les segments globaux actuels raffinent les classes de chaque ressource : si toutes les séances ont la même présence en $w$ et en $w'$, celles de $u$ aussi. Le calcul actuel est donc juste, mais redondant. Le nouveau doit donner **exactement** les mêmes décomptes : c'est un test de non-régression gratuit, à faire sur toutes les instances de CX-16.

**Ce qui ne demande pas de segment.** Vœux (h10, s05, s06) : par séance, $\lvert\mathrm{meet}(\ell)\cap V\rvert$, un comptage de bits par jour, précalculable par $(\ell, j)$. Conflits h01 à h03 : un test $A_u(\ell)\cap A_u(\ell')\neq\emptyset$ sur un mot de 64 bits (déjà fait par `OccupationCalendrier`). Les vœux datés **ne doivent donc plus créer de segments**. s02 : même raisonnement, avec l'enseignement à la place de $u$ (classes de l'enseignement).

## 4. Nombre de classes et coût d'un coup

**Proposition 7.** Soit $m_u$ le nombre de masques distincts parmi les séances de $u$. Si ce sont des **intervalles** de semaines (dates de début et de fin), $K_u\le\min(W,\ 2m_u-1)$. Pour des masques quelconques (semaines A/B…), $K_u\le\min(W,\ 2^{m_u}-1)$.
*Preuve.* Le profil ne change qu'aux bornes des intervalles, soit au plus $2m_u$ points, donc au plus $2m_u+1$ plages. La première et la dernière sont de profil nul : il reste au plus $2m_u-1$ plages non nulles, et réunir des plages de même profil ne peut qu'en réduire le nombre. Cas général : au plus $2^{m_u}-1$ profils non nuls. ∎
Exemples : un groupe dont toutes les séances ont les mêmes dates a $K=1$, quels que soient les vœux ou les fermetures ; deux groupes décalés de même enseignant donnent $K\le3$ ; semaines A/B donnent $K=2$.

**Coût d'un coup** (lecture du code, *modèle*). Déplacer $\ell$ du jour $j$ au jour $j'$ coûte
$$T(\ell)\approx c_0+\sum_{u\in U_\ell}\big(k_u(\ell,j)+k_u(\ell,j')\big)\,c_1\;+\;\big(k_e(\ell,j)+k_e(\ell,j')\big)\,c_2\;+\;[\text{h11 à recalculer}]\;K_u\,c_3,$$
où $k_u(\ell,j)$ est le nombre de classes de $u$ où $\ell$ est présente avec $p_{K,j}>0$. Aujourd'hui, $k_u=k^{\text{glob}}(\ell,j)$ est le même pour toutes les ressources : c'est le nombre de segments **globaux** où $\ell$ est présente. Avec la segmentation par ressource, $k_u\le K_u\le 2m_u-1$, souvent 1.
**Ordre de grandeur : retiré** (3 déc., après la recette de CX-17). J'ajustais $a=c_0/(c_1\lvert U_\ell\rvert)\approx15$ et $11$ sur des **évaluations** par seconde (CX-16), en supposant constante la part $p$ des coups évalués. Elle ne l'est pas : de 1 à 8 dates par filière, $p$ passe de 5,2 à 43,2 % (privé 300) et de 12,6 à 53,5 % (privé 800) (`docs/REFERENCE_SOLVERS_STUDY.md` § 1 sexies, mesures du poste). CX-16 ne donne pas $p$ : $a$ n'est pas identifiable sur ces données.

**Modèle en coups** (lecture de `Recuit.java`, `refs/codex/cx17`). Un coup est une itération. Le voisinage propose ; un déplacement qui heurte une occupante est rejeté **avant la pose** (`collisionAvantPose`), un échange qui ne s'apparie pas aussi ; les autres sont posés, évalués (`evaluations++`), puis gardés ou défaits. Donc
$$\tau(n)=t_r+p(n)\,t_e(n),\qquad \text{coups/s}=1/\tau,\qquad \text{évaluations/s}=p/\tau .$$
$t_r$ (proposer, tester la collision) ne lit qu'un ET de masques (§ 3) : *indépendant du nombre de dates* $n$. $t_e(n)$ (poser, évaluer, défaire) est proportionnel à $a+2\bar k(n)$, d'où $\gamma(n)=t_e(n)/t_e(1)\in[1,\ \bar k(n)/\bar k(1)]$ **quel que soit $a\ge0$**. Les salles n'ont pas de classes : aucune règle journalière ne porte sur elles (h01 se compte par paires).

**Prédictions** (écrites avant la mesure serveur de CX-17 ; rien n'est ajusté après). Soit $\rho=t_e(1)/t_r$ et $r_c=\text{coups/s}(8)/\text{coups/s}(1)=(1+p_1\rho)/(1+p_8\gamma\rho)$.
1. **Une perte en coups par seconde n'est pas, à elle seule, un surcoût du calendrier.** Même avec $\gamma=1$, $r_c<1$ dès que $p_8>p_1$ : plus de dates, moins de collisions, donc plus de coups légaux à évaluer. $r_c>1/2\iff\rho<1/(p_8\gamma-2p_1)$ ; avec les $p$ du poste et $\gamma=1$ : $\rho<3{,}0$ (privé 300), $\rho<3{,}5$ (privé 800).
2. **Sans calendrier contre 1 date** : mêmes collisions, donc même $p$ au bruit près, et $k_u=1$ partout : coups/s et évaluations/s à 95 % ou plus.
3. **$t_r$ ne dépend pas de $n$** : le temps par coup rejeté est le même à 1 et à 8 dates.
4. **$\gamma(8)\le\bar k(8)/\bar k(1)$**, où $\bar k$ (moyenne, sur les séances, des classes ouvertes de leurs ressources) se compte sur l'instance **avant** la mesure (calcul léger).

**Ce qui réfuterait le modèle** : (a) à 1 date, $p$ ou les coups/s s'écartent de la base sans calendrier au-delà du bruit des 5 répétitions ; (b) $\hat\gamma>\bar k(8)/\bar k(1)$ : l'évaluation coûte plus que ses classes (autre source : vœux, h11 recalculé sur tout $K_u$) ; (c) $\hat\gamma$ nettement sous 1 ; (d) $\tau$ non affine en $p$ à $n$ fixé.
**Pour trancher 1, 3 et 4**, il faut $p(n)$ (évaluations / coups : déjà dans `mesure_calendrier.py`) et $\rho$, $\hat\gamma$ : deux chronomètres (rejet, évaluation), ou une régression de $\tau$ sur $p$ entre répétitions et budgets. Sans eux, seule la prédiction 2 se teste. Choix laissé au coordinateur.

**Confrontation** (mesure serveur, `REFERENCE_SOLVERS_STUDY.md` § 1 sexies et § 1 septies, lus ; le modèle ci-dessus **n'est pas modifié**).
- **Prédiction 2 : réfutée**, dans les quatre cas du § 1 sexies : à 1 date, coups/s à 75,0 et 84,1 % (600 000 coups), 73,1 et 59,8 % (3 000 000) de l'absence de calendrier ; confirmation sur 15 blocs : 70,9 % [68,9 ; 73,6] (privé 300) et 63,0 % [61,0 ; 65,7] (privé 800). La part évaluée, elle, ne bouge pas (5,2 contre 5,3 % ; 12,6 contre 13,0 % : message du coordinateur, 3 déc., 21 h 37). Critère (a) atteint : l'erreur est l'hypothèse « $k_u=1$ ⇒ même coût que sans calendrier ». C'est elle qui est réfutée, pas la forme $\tau=t_r+p\,t_e$.
- Prédiction 1 : $r_c$ entre 52,6 et 69,3 % (§ 1 sexies), 51,3 et 56,8 % (§ 1 septies) : $r_c<1$ avec $p_8>p_1$, comme prévu ; $\rho$ n'étant pas mesuré, le seuil $\rho<3$ n'est **pas testé**. Prédictions 3 et 4 : non testées.

**D'où vient le coût à 1 date ?** *Hypothèses*, chacune avec ce qui la réfuterait (lecture de `698c7a7f`, commit mesuré ; profil JFR du § 1 septies ; rien n'est mesuré ni codé ici).
- **H-a, le rejet coûte plus** ($t_r$). Avec un calendrier, `Coup.collisionCalendrier` appelle par ressource `Etat.collisions(l,u,p)`, qui fait une recherche binaire (`Donnees.Lecon.presence`, l. 111) puis parcourt la liste des masques de chaque case chevauchante (`OccupationCalendrier.Case.collisions`, l. 12-16) ; `present` et `partagent` ajoutent des recherches binaires. Sans calendrier : une somme d'entiers dans un tableau contigu (`Etat.collisions(u,p)`, l. 133-137). Comme 87 à 95 % des coups sont rejetés, c'est le premier suspect ; cohérent avec `Case.collisions` (≈ 21 %) et `binarySearch0` (≈ 12 %). *Réfutée si* un chronomètre des seuls rejets donne $t_r(1)/t_r(\varnothing)\le1{,}05$.
- **H-b, `binarySearch0` vient surtout de `presence`.** `Agenda.chercher` (l. 9) recherche aussi sans calendrier ; seule la part de `presence` est propre au calendrier (le § 1 septies dit « aucun de ces chemins n'existe » sans calendrier : vrai pour les méthodes d'`EtatCalendrier`, pas pour `binarySearch0`). *Réfutée si* un profil à pile complète attribue la majorité de `binarySearch0` à `Agenda.chercher`.
- **H-c, l'évaluation coûte plus** ($t_e$) **par les trajets.** `EtatCalendrier.modifierLien` (l. 114-131) compte les paires dans une `HashMap<Long,Integer>` (clés en boîte) ; sans calendrier, `Etat.modifierLien` (l. 182-189) incrémente le score directement. Cohérent avec `modifierAgenda` 14 à 19 %. *Réfutée si* l'écart reste le même sur une instance à un seul campus.
- **H-d, le voisinage diffère.** `Recuit.apparier` (l. 106) envoie tout échange de type 3 vers `reaffecterChaine` dès qu'un calendrier existe, et seulement sous `KEMPE` sinon : à 1 date, ce n'est pas le même algorithme. *Réfutée si* la base sans calendrier en stratégie `KEMPE` garde le débit de la base par défaut.
- **H-e, un péage du chemin, pas un coût en $k$.** Cohérent avec le pire cas par vœux de CX-16 (98,3 à 103,6 % de 1 date, § 1 sexies). Conséquence : un chemin rapide quand le masque est plein rendrait l'essentiel de l'écart (même idée au § 1 septies). *Réfutée si* l'écart à 1 date croît avec le nombre de classes ouvertes.
- **H-f, contre la prédiction 3.** À plusieurs dates, des séances aux dates disjointes partagent une case : la liste de `Case` s'allonge, donc $t_r(8)>t_r(1)$. *Réfutée si* la taille moyenne des cases lues (état final, calcul léger) est la même à 1 et à 8 dates.

## 5. Retenu / à décider / à tester

- **Retenu** : marge telle quelle ; théorème 5 : la segmentation par ressource est **exacte**, sous (H-0).
- **Décidé (chef, 3 déc., soir)** : segmentation par ressource, codée par CX-17 ; mesure serveur selon les critères écrits avant (`REFERENCE_SOLVERS_STUDY.md` § 1 sexies).
- **À tester** : (1) $K_u$ et $k_u$ sur les instances de CX-16 et sur 8 segments **réels** (dates de groupes), calcul léger ; (2) égalité des décomptes, ancien et nouveau calcul (corollaire 6) ; (3) prédictions 1, 3 et 4 du § 4 (la 2 est réfutée), avec $p(n)$, $\rho$ et $\hat\gamma$ ; (4) hypothèses H-a à H-f du § 4 : au coordinateur de choisir les épreuves, rien ne se code sans accord du chef.
