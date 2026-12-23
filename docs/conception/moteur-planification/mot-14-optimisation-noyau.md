# MOT-14 · Optimisation du noyau en production — étude et plan

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) (partie de Planification) · MOT-14, hors chantier |
| Branche | `etude/mot-14-optimisation-noyau` (depuis `origin/main`, `71a07faf`) |
| Rédigé par | session Claude Code (Claude Opus 5.5), le 23 déc. 2026 |
| Taille | étude, sans code ; les trois premières pistes sont des fonctions S, S et M |
| **Validé** | **par Claude20022002 le 2026-12-23** (message : « je valide tes propositions ») : étude visée, questions 1 à 16 tranchées selon la proposition |

## 1. Objet et critère de « terminé »

**Question du chef.** Que peut-on encore optimiser dans le noyau, en production depuis le 21 déc. (`SOLVER_MOTEUR=noyau`), et que rapporterait réellement chaque optimisation ?

**Terminé quand** ce document est visé : chaque piste est classée (gain, risque, mesure, coût), les trois premières ont un plan de code prêt à viser et un protocole de mesure écrit avant toute mesure, et les questions du § 3 ont une réponse.

**Réponse courte.**

1. **Le noyau n'a pas fini de chercher à 60 s.** Dans les 780 calculs résolus d'E6b et d'E6c, le meilleur planning arrive à 37 à 57 s en médiane, et 45 à 88 % des calculs vont jusqu'au bout du budget (§ 2.3).
2. **Le débit brut rapporte peu de qualité.** Doubler le temps de 30 à 60 s ne change rien pour la moitié des calculs. Il apporte 3 à 8 % sur un quart d'entre eux et 13 à 33 % sur un sur dix (cas synthétiques), environ 1 % sur ITC-2007. Un gain de débit de 30 % vaut donc moins qu'un doublement du temps. Le débit compte surtout pour les grandes écoles et pour le studio.
3. **La diversification est le levier le plus prometteur** : plusieurs graines en parallèle (P1) et la LNS par fenêtres (P3). Leur gain n'est pas mesuré : il est estimé de 1 à 9 % du coût pour P1, et de 5 % visés pour P3.
4. **La piste la moins chère est exacte.** Indexer les séances par position supprime deux boucles sur toutes les leçons du voisinage (P2), à résultat identique. Le gain est faible à la taille actuelle des écoles (+5 à 7 % de coups par seconde, estimé) et fort à 4 800 leçons (+40 à 60 %, estimé).
5. **À écarter, d'après les mesures** : raccourcir l'arrêt sans progrès (+20 à +42 % de coût au 90ᵉ centile à 10 s), les profils de recherche par établissement (aucun réglage confirmé sur graines neuves), un travail sur la marge dans le noyau (déjà faite et mesurée).

## 2. Ce qui existe

### 2.1 Le calcul en production

| Étape | Où | Ce qui compte pour l'optimisation |
|---|---|---|
| Budget | [`rapport.js:13-15`](../../../backend/services/generation/timefold/rapport.js) ; [`Moteur.java:22-25`](../../../solver/src/main/java/ma/hestim/solver/moteur/Moteur.java) | 0,5 s par leçon, de 30 à 240 s ; arrêt après `clamp(budget / 3, 5, 20)` s sans progrès |
| Sondage | [`solveurClient.js:69`](../../../backend/services/generation/timefold/solveurClient.js) ; [`MoteurNoyau.java:117-136`](../../../solver/src/main/java/ma/hestim/solver/moteur/MoteurNoyau.java) | toutes les 2 s ; chaque nouveau progrès déclenche une **analyse Timefold complète** (`ControleNoyau.verifier`, `solutions.analyze`) |
| Lancement | [`Calcul.java:29-53`](../../../solver/src/main/java/ma/hestim/solver/noyau/Calcul.java) | **un fil, graine fixe 1** (`:33`), stratégie `FILTRE` (`:37`) |
| Construction | [`Construction.java:49-94`](../../../solver/src/main/java/ma/hestim/solver/noyau/Construction.java) | IFS ; aucun départ envoyé par le produit ([`LeconsN1.java:65-72`](../../../solver/src/main/java/ma/hestim/solver/moteur/LeconsN1.java) : `departC = ABSENT`) ; sur une instance impossible, l'IFS tourne jusqu'à l'échéance ou à l'arrêt sans progrès |
| Recuit | [`Recuit.java:32-109`](../../../solver/src/main/java/ma/hestim/solver/noyau/Recuit.java) | un coup évalué est posé, mesuré, puis défait s'il est refusé : **quatre passages** de `Etat.modifier` (`:87-107`) ; réchauffe depuis le meilleur à chaque cycle (`:66-72`) |
| Voisinages | [`Voisinages.java:30-41`](../../../solver/src/main/java/ma/hestim/solver/noyau/Voisinages.java) | 45 % déplacement, 27 % changement de salle, 22 % échange, 4 % Kempe, 2 % réaffectation ; **Kempe parcourt toutes les leçons** pour chaque maillon (`:154-166`), la réaffectation aussi (`:206-211`) |
| Filtre | [`Coup.java:46-69`](../../../solver/src/main/java/ma/hestim/solver/noyau/Coup.java) | écarte avant la pose les collisions certaines |
| Passe de marge | [`Marge.java`](../../../solver/src/main/java/ma/hestim/solver/noyau/Marge.java) | retire les dépassements évitables à créneau fixé |
| Contrôles | [`Calcul.java:41-48`](../../../solver/src/main/java/ma/hestim/solver/noyau/Calcul.java) ; [`ControleNoyau.java:54-88`](../../../solver/src/main/java/ma/hestim/solver/moteur/ControleNoyau.java) | **G1** : le meilleur témoin est reposé sur un état neuf et recompté par `Controle` ; **G2** : Timefold l'analyse et refuse toute faute dure nouvelle. Un écart lève une exception, qui part en relais Timefold |
| Fenêtres (LNS E1 à E3) | [`Fenetre.java`](../../../solver/src/main/java/ma/hestim/solver/noyau/Fenetre.java), [`TemoinFenetre.java`](../../../solver/src/main/java/ma/hestim/solver/noyau/TemoinFenetre.java), `Recuit(…, fenetre)` | déjà dans le produit, jamais appelées par `Calcul` |
| Limites | [`docker-compose.vps.yml:50-55`](../../../deploy/vps/docker-compose.vps.yml) | **1,5 CPU et 640 Mio** en production (tas à 70 %), contre 2 CPU et 1 Gio dans E6 ; jusqu'à deux calculs simultanés (`solver.calculs-simultanes-max=2`) |

### 2.2 Mesures déjà faites (aucune n'a été relancée pour cette étude)

| Fait | Source |
|---|---|
| Débit du noyau, serveur, sans calendrier, 3 000 000 coups, 15 blocs (médianes) : privé 300 serré **1,74 M coups/s**, 92 k éval./s, 5,3 % des coups évalués ; privé 800 moyen **1,08 M coups/s**, 139 k éval./s, 12,9 % évalués | `results/audit/2026-12-03-cx17-confirmation.serveur-1.jsonl` (branche `etude/mot-14-cas-reel`), relu le 23 déc. |
| Coût du calendrier à 1 date, en coups/s : 63 à 71 % du débit sans calendrier ; profil JFR : `OccupationCalendrier$Case.collisions` 21 %, `EtatCalendrier.modifierAgenda` 14 à 19 %, `binarySearch0` 12 % | `docs/REFERENCE_SOLVERS_STUDY.md` § 1 septies (même branche) |
| Dispersion du noyau entre graines de recherche, 60 s : 4,6 à 16,1 % (définition à relire : écart ou coefficient de variation) | idem, § 1 ter |
| Réglages essayés contre `FILTRE` : `etalonnage` 0,923 puis **non confirmé** sur graines neuves (0,968, p = 0,068) ; `descente` 0,964, `guide` 0,972, `kempe` 0,994, non significatifs | idem, § 1 quater et quinquies |
| Marge : à places × 0,95, 54 instances résolues sur 54 avec marge contre 22 sans | idem, § 1 quater |
| E6b et E6c : noyau résolu à 100 %, aucune faute nouvelle, aucun relais, pic mémoire 211,5 Mio, première solution faisable en 0,5 à 0,6 s, ratio de coût contre Timefold 0,55 à 0,59 | `decisions.md`, 20 et 21 déc. |
| CX-33 (cas réel, 18 semaines) : 270 résolus sur 270 ; premier complet en 0,33 s, meilleur en 9,6 s ; 3 répétitions identiques | idem, 19 et 21 déc. |
| Défaut connu : une salle donnée à un TD à distance est refusée par le contrôle puis relayée vers Timefold | `decisions.md`, 21 déc., 23 h 20 ; correctif séparé `fix/mot-noyau-td-distance` |

### 2.3 Ce que disent les trajectoires d'E6b et d'E6c (analyse du 23 déc., sans calcul)

Lecture des `passages.jsonl` d'E6b et d'E6c, rangés hors du dépôt dans `travaux-planner\resultats-bench\` : instances synthétiques et ITC-2007, aucune donnée d'école. Les 780 passages résolus du noyau ont été lus, sur des trajectoires sondées toutes les 0,2 s. Le coût est le score souple renvoyé par le service, en $\lvert s\rvert+1$, à niveau moyen égal. C'est une **approximation** du coût $C$ du vérificateur : à confirmer par la mesure M0 (§ 9).

| | E6b (360) | E6c A, graines 301-303 (360) | E6c B, ITC-2007 (60) |
|---|---:|---:|---:|
| Première solution faisable, médiane / max | 0,53 / 1,66 s | 0,59 / 1,68 s | 0,52 / 0,71 s |
| Meilleur trouvé, médiane / 90ᵉ centile | 40,4 / 57,4 s | 37,5 / 57,2 s | 56,9 / 59,8 s |
| Part qui s'améliore encore après 30 s | 57 % | 62 % | 88 % |
| Part qui va jusqu'à 60 s | 50 % | 45 % | 88 % |
| $C(30)/C(60)$ : médiane, 3ᵉ quartile, 90ᵉ centile | 1,000 ; 1,034 ; 1,131 | 1,000 ; 1,080 ; 1,333 | 1,009 ; 1,012 ; 1,015 |
| $C(15)/C(30)$ : médiane, 3ᵉ quartile | 1,036 ; 1,119 | 1,024 ; 1,115 | 1,006 ; 1,012 |
| Arrêt après 10 s sans progrès : coût rapporté à l'actuel, médiane et 90ᵉ centile ; durée rapportée | 1,00 ; **1,21** ; 0,39 | 1,00 ; **1,42** ; 0,43 | 1,00 ; 1,003 ; 0,60 |
| Arrêt après 15 s : idem | 1,00 ; 1,02 ; 0,58 | 1,00 ; 1,08 ; 0,65 | 1,00 ; 1,00 ; 0,89 |
| Triplets de répétitions identiques | 102 / 120 | 108 / 120 | 14 / 20 |

**Lecture.** La recherche n'a pas convergé à 60 s, mais ses derniers gains sont concentrés sur une minorité de calculs. Un débit doublé équivaut à peu près à un budget doublé : un gain médian nul, de 3 à 8 % au 3ᵉ quartile. Le noyau est presque déterministe (graine fixe) : une répétition suffit en développement.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Ordre de travail | **M0, puis P2, puis P1, puis P3**, une branche et une PR par piste (`refactor/mot-14-index-positions`, `feat/mot-14-portefeuille`, `feat/mot-14-lns-fenetres`), chacune avec une fiche courte qui renvoie à ce document | oui, proposition suivie (23 déc.) | tout |
| 2 | Lancer **M0** sur le serveur (profil JFR sans calendrier, dispersion sur 5 graines, effet du sondage) | oui, quand le serveur est libre et sans changement des services voisins pendant la mesure ; environ 3 h sur deux cœurs réservés, un calcul par cœur (règle du 20 déc.) | oui, proposition suivie (23 déc.) | P1, P5 |
| 3 | Limites des mesures : celles de la production (1,5 CPU, 640 Mio) ou celles d'E6 (2 CPU, 1 Gio) ? | **celles de la production**, pour les deux bras ; E6 reste la référence contre Timefold, et n'est pas rejouée | oui, proposition suivie (23 déc.) | protocoles |
| 4 | P1 : le noyau peut-il prendre un **second fil** en production, sur 1,5 CPU partagés par deux calculs possibles ? | oui, **2 recherches par calcul** quand il est seul, **1** quand un second calcul tourne ; réglage `solver.noyau.recherches`, à 1 par défaut jusqu'au verdict | oui, proposition suivie (23 déc.) | P1 |
| 5 | Reproductibilité : deux lancements identiques doivent-ils rendre le même planning ? | garder des **graines fixes** (1, 2…) ; accepter la variabilité d'aujourd'hui, due au temps (85 à 90 % de triplets identiques) | oui, proposition suivie (23 déc.) | P1, P3 |
| 6 | Variante de P1 : quand l'arrêt sans progrès tombe avant le budget, **relancer une graine neuve** au lieu de rendre la main ? | **non pour l'instant** : l'attente de l'école passerait de 40 s environ au budget entier ; à rouvrir si P1 réussit | oui, proposition suivie (23 déc.) | — |
| 7 | Jeux de confirmation : les graines 301 à 303 et les paires d'ITC-2007 ont été lues par E6c | **sceller dès maintenant les graines 501 à 503** pour les verdicts de ce document ; ITC-2007 paires en témoin non scellé ; développement sur 201 à 203 | oui, proposition suivie (23 déc.) | protocoles |
| 8 | Critère de succès d'une piste de **qualité** (P1, P3) | les sept critères d'E6 en **non-infériorité** contre le noyau actuel, **et** médiane appariée $(C_{après}+1)/(C_{avant}+1)\le 0{,}97$ (P1) ou $\le 0{,}95$ (P3, R5 § 4), Wilcoxon apparié p < 0,01, aucune famille au-dessus de 1,02 | oui, proposition suivie (23 déc.) | P1, P3 |
| 9 | Critère de succès d'une piste de **vitesse pure** (P2) | empreintes **identiques** à coups égaux sur tout le jeu de CX-17 ; médiane appariée des coups/s ≥ 1,03 sur privé 800, aucun scénario sous 0,98 | oui, proposition suivie (23 déc.) | P2 |
| 10 | LNS : se limiter à **F2 (cours) et F4 (classe de salles)**, tirage et boucle (E4 à E6 réduites de `PLAN-LNS.md`) ? | oui ; F1, F3 et les arrêts propres (E7) seulement si P3 réussit ; `PLAN-LNS.md` visé pour ce sous-ensemble | oui, proposition suivie (23 déc.) | P3 |
| 11 | Arrêt sans progrès | **garder 20 s** : à 10 s, +20 à +42 % de coût au 90ᵉ centile (§ 2.3) | oui, proposition suivie (23 déc.) | — |
| 12 | Planning partiel au-dessus d'un seuil (P10) : quel seuil, et qui le fixe ? | **étude courte après P3**, sans code ; le seuil est un choix produit du chef, proposé en part placée de la feuille la moins servie (D4) | oui, proposition suivie (23 déc.) | P10 |
| 13 | Réoptimisation depuis le planning publié (P8) | la rattacher au studio (**EDT-09, E7 et E8**) : MOT-14 n'ajoute une route que sur demande du studio ; le départ seul (A, Q27 du 3 déc.) est une fonction S, à part | oui, proposition suivie (23 déc.) | P8 |
| 14 | Calendrier du supérieur (P6, P9) | P6 seulement quand le produit enverra le calendrier (reprise de `feat/mot-14-calendrier`) | oui, proposition suivie (23 déc.) | P6 |
| 15 | Profils de recherche par établissement (P11) | **écartés** tant qu'aucun réglage ne tient sur graines neuves | oui, proposition suivie (23 déc.) | — |
| 16 | Où vit le banc ? Il n'est pas sur `main` (dernière tête : `etude/mot-14-cas-reel`, `f2f4f741`, PR #586 en brouillon) | chaque mesure se fait sur une **branche de mesure** = banc + commit de la piste, comme pour CX-29 ; la fusion du banc dans `main` reste une décision à part | oui, proposition suivie (23 déc.) | protocoles |

## 4. Solution : les pistes classées

**Principe.** Une piste n'entre en production que derrière un réglage à l'ancien comportement par défaut (P1, P3), ou à résultat identique (P2). Elle n'est activée qu'après un verdict écrit avant la mesure. Aucune ne touche G1 ni G2 : un planning faux ne peut pas sortir comme faisable sans que ces deux contrôles, inchangés, le laissent passer.

```mermaid
flowchart LR
    A[Problème N1] --> B[Construction IFS]
    B -->|complet| C[Recuit FILTRE]
    B -->|impossible| PA[Meilleur partiel]
    C --> D[Passe de marge]
    D --> G1[G1 : recompte Controle]
    PA --> G1
    G1 --> G2[G2 : analyse Timefold]
    G2 -->|faute| R[Relais Timefold]
    G2 --> S[Planning rendu]
    P2[P2 index par position] -.-> C
    P1[P1 graines en parallèle] -.-> B
    P1 -.-> C
    P3[P3 LNS F2 F4] -.-> C
    P4[P4 partiel allégé] -.-> B
    P10[P10 partiel amélioré] -.-> PA
    P7[P7 sondage borné] -.-> G2
```

### 4.1 Tableau, classé par gain sur coût

Débits à **nombre de dates égal** (sans calendrier), jamais comparés d'un nombre de dates à l'autre. « Estimé » : calcul sur les mesures du § 2, non mesuré.

| Rang | Piste | Gain principal attendu | Risque « NON FIABLE » | Coût | Décision proposée |
|---:|---|---|---|---|---|
| 1 | **P2** Index des séances par position (Kempe, réaffectation) | débit +5 à 7 % (privé 800), +40 à 60 % à 4 800 leçons, estimé ; qualité ≈ 0 aujourd'hui | nul : résultat identique à coups égaux | XS-S, ≈ 70 lignes | faire |
| 2 | **P1** Portefeuille de graines en parallèle | coût −1 à −9 %, estimé ; temps et première solution inchangés | faible : G1 et G2 sur le témoin choisi | S, ≈ 150 lignes | faire, réglage à 1 par défaut |
| 3 | **P3** LNS par fenêtres F2 et F4 | coût −5 % visé sur les calculs en plateau ; aucun chiffre | faible : même recuit, même acceptation à dur nul | M, ≈ 350 lignes | faire après P1 |
| 4 | P4 Suivi du partiel allégé pendant la construction | première solution plus rapide à grande taille, à mesurer ; rien à 170 leçons | faible : ne touche que le partiel gardé | XS, ≈ 20 lignes | après M0, si le profil le montre |
| 5 | P7 Analyse Timefold bornée pendant le sondage | processeur rendu au noyau quand deux calculs tournent ; gain faible seul | nul : le contrôle final ne change pas | S, ≈ 40 lignes | mesuré dans M0 |
| 6 | P10 Partiel amélioré au-dessus d'un seuil | coût du partiel optimisé (aujourd'hui jamais amélioré) ; réponse plus tôt sur un cas impossible | moyen : D4, D3 et paquets synchrones | M | étude courte (Q12) |
| 7 | P8 Réoptimisation depuis le planning publié | fonction du studio : réarranger autour d'un geste en 10 à 70 ms (R3 § 2, estimé) | moyen : nouvelle route | S (départ seul) à L (studio) | avec EDT-09 (Q13) |
| 8 | P14 Propositions sans collision certaine | inconnu ; `guide` n'a rien donné | faible | S-M | non prioritaire |
| 9 | P5 Évaluation par delta sans pose | débit +25 à 35 %, estimé, si M0 confirme la part de l'évaluation ; qualité ≈ +0 à 2 % | moyen : second calcul du score | L | non prioritaire |
| 10 | P6 Chemin rapide du calendrier, et allocations du chemin chaud | récupère une part des 29 à 37 % perdus à 1 date | moyen | M | quand P9 arrive |
| 11 | P9 Calendrier du supérieur dans le produit | fonctionnalité (dates, volumes), pas une optimisation ; coûte 29 à 37 % de débit | moyen | L | plan déjà visé le 3 déc. (questions 2 à 17) |
| — | P11 Profils de recherche par établissement | ≤ 3 %, dans le bruit | — | M | écartée |
| — | P12 Marge de capacité dans le noyau | déjà faite et mesurée ; reste l'activation par l'école (étape 5) | — | — | rien à faire dans le noyau |
| — | P13 Arrêt sans progrès plus court | perte de qualité mesurée (§ 2.3) | — | XS | écartée |
| — | P15 Parallélisme à l'intérieur d'une recherche | un coup dure moins d'une µs : la synchronisation coûterait plus que le calcul | — | L | écartée |

### 4.2 Fiche de chaque piste (les cinq points demandés)

**P2. Index des séances par position.**
(1) `Voisinages.kempe` (`:154-166`) et `Voisinages.reaffecter` (`:206-211`) parcourent toutes les leçons ; `Etat.poser` et `Etat.retirer` (`:42-58`) tiendraient un ensemble de bits par position.
(2) Débit : Kempe coûte environ $n$ comparaisons par maillon, à 4 % des coups. À 1,08 M coups/s (privé 800), cela fait environ 5 % du temps ; au-delà de 4 000 leçons, autant qu'un coup entier (estimé, à confirmer par le profil de M0). Qualité, part placée et première solution : inchangées à coups égaux ; mémoire +72 Kio à 4 800 leçons.
(3) Nul : même ordre de parcours (indices croissants), donc mêmes coups, mêmes tirages et même planning.
(4) Empreintes identiques et débit en 15 blocs (§ 9.2).
(5) ≈ 70 lignes, un test Java, deux mutants.

**P1. Portefeuille de graines en parallèle.**
(1) `Calcul.lancer` (`:29-53`) lance une recherche ; une nouvelle classe `Portefeuille` en lance $k$, chacune avec son `Etat`, sa `Construction` et son `Recuit`, puis garde la meilleure.
(2) Qualité : si la dispersion entre graines vaut $\sigma$, le meilleur de deux gagne environ $0{,}56\,\sigma$, soit 1 à 9 % selon la lecture du bruit de 4,6 à 16,1 % (estimé). Chaque recherche reçoit environ 0,75 CPU au lieu de 1, ce qui coûte d'après le § 2.3 une médiane de 0 et un 3ᵉ quartile de 1 à 2 %. Temps de réponse et première solution : inchangés. Mémoire : une copie de l'état par recherche, quelques Mio. Débit par recherche : environ −25 %.
(3) Faible : seul le témoin choisi sort, et il passe G1 et G2. Une erreur de partage entre fils serait vue par G1, qui repose le témoin sur un état neuf, et partirait en relais.
(4) Grille de développement E6 à 1 répétition, puis confirmation sur 501 à 503 (§ 9.3).
(5) ≈ 150 lignes, réglage `solver.noyau.recherches`.

**P3. LNS par fenêtres F2 et F4.**
(1) Nouvelles classes `Fenetres` (constructeurs F2 et F4) et `Lns` (boucle). `Recuit` reçoit une limite de coups locale. `Calcul` alterne le recuit global et la LNS quand deux cycles passent sans gain.
(2) Qualité : vise les calculs en plateau (la moitié, d'après le § 2.3), avec −5 % de coût en médiane comme seuil de R5 § 4 ; aucune mesure. Débit, première solution, part placée : inchangés ; mémoire : une fenêtre de 64 séances au plus.
(3) Faible : le recuit restreint garde l'acceptation à dur nul. E3 a vérifié les deltas avec des gelées (`--check`), et G1 et G2 restent inchangés.
(4) R5 § 4 : noyau contre noyau et LNS, ablations F2 et F4 (§ 9.4).
(5) ≈ 350 lignes en trois étapes, réglage `solver.noyau.lns`.

**P4. Suivi du partiel allégé.**
(1) `Construction.construire` appelle `conserverPartiel()` à **chaque** pas de l'IFS (`:64`, `:75`), parce que `Execution.suitProgres()` est vrai en production (`Execution.java:70-72`). `MeilleurPartiel.calculer` parcourt alors toutes les leçons (`:111-134`), et `sansMoities` rejoue un `Etat` entier dès qu'un paquet synchrone est à moitié placé (`:77-97`).
(2) Le coût est en $O(n)$ par pas, donc en $O(n^2)$ pour la construction : invisible à 170 leçons, peut-être une seconde ou plus à 4 800 leçons avec des paquets (estimé). Gain sur la première solution à grande taille seulement.
(3) Faible : seul le partiel gardé peut changer, sur une instance impossible.
(4) Temps de première solution sur le grand jeu de MOT-02 (4 800 leçons) ; D4, D3 et coût des partiels sur les 60 impossibles de CX-11, non pires.
(5) ≈ 20 lignes : appeler sur un nouveau minimum de séances manquantes, ou tous les $\max(1, n/64)$ pas.

**P5. Évaluation par delta sans pose.**
(1) `Recuit.essayer` (`:83-109`) et `Etat.modifier` (`:64-89`) : calculer l'écart d'un coup sans l'appliquer.
(2) Un coup refusé ferait un passage au lieu de quatre. Si l'évaluation pèse la moitié du temps (à établir par M0), le débit gagnerait 25 à 35 %, et la qualité 0 à 2 % (§ 2.3).
(3) Moyen : un second calcul de chaque règle, dont chaque écart serait vu par G1 et deviendrait un relais.
(4) `--check 1` sur tout le jeu, mutants par règle, puis le protocole de P2.
(5) L : chaque règle, calendrier compris.

**P6. Chemin rapide du calendrier, et allocations du chemin chaud.**
(1) `OccupationCalendrier.collisions`, `EtatCalendrier.modifierAgenda` ; `HashMap<Long,Integer>` des trajets et `HashMap<Integer,Integer>` des pics (`EtatCalendrier.java:13`, `:104`) ; `new boolean[]` à chaque chaîne (`Couplage.java:26`).
(2) Le profil JFR attribue plus de 45 % du temps à 1 date à ces chemins ; un chemin à une seule classe de semaines en récupérerait une part (hypothèse de § 1 septies).
(3) Moyen : mêmes garde-fous que P5.
(4) Protocole de CX-17 (1 et 8 dates, 15 blocs).
(5) M. Sans objet tant que le produit n'envoie pas de calendrier (`Traduction`).

**P7. Analyse Timefold bornée pendant le sondage.**
(1) `MoteurNoyau.Travail.etat` (`:117-136`) relance `ControleNoyau.verifier` à chaque nouveau progrès.
(2) Sur 1,5 CPU, le noyau tient un fil ; l'analyse prend sur le reste, et elle pèse quand deux calculs tournent. Proposition : au plus une analyse toutes les 10 s pendant le calcul. Gain à mesurer dans M0.
(3) Nul : le contrôle final ne change pas, seul l'affichage intermédiaire vieillit d'au plus 10 s.
(4) M0 (iii).
(5) ≈ 40 lignes.

**P8 à P11.** Décrits au § 4.1 ; ils relèvent du produit (Q12, Q13, Q14, Q15) et ne sont pas détaillés ici.

## 5. Fichiers créés ou modifiés (trois premières pistes)

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `solver/…/noyau/Etat.java` | modifié (P2) | `occupants[position][mots]`, tenu dans `poser` et `retirer` | +15 lignes (243 → 258) |
| `solver/…/noyau/Voisinages.java` | modifié (P2) | Kempe et réaffectation parcourent `occupants[2c] \| occupants[2c+1]`, filtré par la ligne de `d.conflits` | ±30 lignes |
| `solver/src/test/java/ma/hestim/solver/noyau/IndexPositionsTest.java` | créé (P2) | même planning qu'avant à graine et coups égaux ; index juste après poses et retraits | ≈ 90 lignes |
| `solver/…/noyau/Portefeuille.java` | créé (P1) | lance $k$ recherches, partage l'arrêt, publie le meilleur, choisit le témoin | ≈ 130 lignes |
| `solver/…/noyau/Calcul.java` | modifié (P1, P3) | `lancer(…, recherches, lns)` ; à `recherches = 1` et `lns = false`, chemin d'aujourd'hui | +20 lignes |
| `solver/…/moteur/MoteurNoyau.java` | modifié (P1, P3) | lit `solver.noyau.recherches` et `solver.noyau.lns` ; ramène à 1 recherche quand un autre calcul tourne | +20 lignes |
| `solver/src/main/resources/application.properties`, `docker-compose.yml`, `.env.docker.example`, `DEPLOIEMENT.md` | modifiés (P1, P3) | deux réglages, défauts 1 et `non` | quelques lignes |
| `solver/src/test/java/ma/hestim/solver/noyau/PortefeuilleTest.java` | créé (P1) | $k = 1$ identique à aujourd'hui ; choix déterministe ; données partagées jamais écrites | ≈ 120 lignes |
| `solver/…/noyau/Fenetres.java` | créé (P3) | constructeurs F2 (cours) et F4 (classe de salles × demi-journée), troncature par pénalité | ≈ 140 lignes |
| `solver/…/noyau/Lns.java` | créé (P3) | tirage, taille adaptative de 8 à 64, recuit restreint, reprise du témoin de fenêtre | ≈ 130 lignes |
| `solver/…/noyau/Recuit.java` | modifié (P3) | limite de coups locale, et compte des cycles sans gain | +15 lignes (145 → 160) |
| `solver/src/test/java/ma/hestim/solver/noyau/FenetresTest.java`, `LnsTest.java` | créés (P3) | contenu des fenêtres, aucune gelée déplacée, mêmes résultats à graine égale, `lns = false` identique | ≈ 200 lignes |
| banc, sur la branche de mesure (Q16) : `bench/runner/optimisation.py` | créé (Codex, tâche CX à écrire) | deux bras du noyau, verdict par `e6_rapport` adapté | ≈ 200 lignes |

`…` = `src/main/java/ma/hestim/solver`. Tous les fichiers restent sous 300 lignes.

## 6. Données et migration

Aucune table, aucune migration. Deux variables du solveur (`SOLVER_RECHERCHES`, `SOLVER_LNS`), à l'ancien comportement par défaut.

## 7. Sécurité, isolation et exigences produit

- **NON FIABLE** : aucune piste ne modifie `Controle`, `Calcul.lancer` lignes 41 à 48 (G1) ni `ControleNoyau.verifierDur` (G2). P1 et P3 font passer leur témoin par G1 et G2 comme aujourd'hui. P2 laisse les coups inchangés. Le banc compte toute « faute nouvelle » et tout résultat invalide annoncé faisable comme un **échec bloquant** : la campagne s'arrête et rien n'est activé.
- Aucun canal d'isolation (I-1 à I-16) touché : le solveur ne lit que le problème reçu. Aucun droit nouveau.
- P1 double le processeur pris par un calcul : c'est la question 4.
- Données d'écoles : aucune dans le dépôt ni dans les mesures de ce plan ; le cas réel reste dans `travaux-planner\donnees-terrain\` et n'est pas utilisé.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M1 | 14-reprendre-et-depasser | appliquée | un calcul meilleur et plus sûr est le cœur de M1 |
| M2 | idem | sans effet | les refus (EDT-03) lisent le résultat final, inchangé dans sa forme |
| M18 | idem | appliquée | les jeux de mesure sont ceux du supérieur privé (S3, S5, privé 300 et 800, ITC-2007) |
| § 2, choix par caractéristiques | `REFERENCE_SOLVERS_STUDY.md` | écartée pour l'instant (P11) | aucun réglage confirmé sur graines neuves |
| § 2, fix-and-optimize et LNS | idem ; R5 | appliquée (P3) | fenêtres F2 et F4 d'abord |
| § 1 ter, portefeuille de départs | idem | distincte de P1 | les deux départs (CP-SAT et noyau) n'apportaient rien ; P1 met en parallèle deux graines du même noyau |
| Étude 17, pages des solveurs | 17-pages-solveurs | à tenir à jour | un verdict qui change les chiffres publiés (MOT-16a) doit être repris |

Public servi d'abord : le **supérieur privé**. Rien de propre à un pays ni à une école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : calcul côté serveur, le planning se publie comme avant | — |
| **B. Connexion lente ou coupée** | sans objet : aucun octet de plus vers le navigateur ; P7 réduit seulement la fraîcheur de l'état intermédiaire | — |
| **C. Ordinateur et projecteur, ou rien** | sans objet | — |

## 8. Tests

- **P2** : `IndexPositionsTest` compare, sur trois problèmes N1 fictifs dont un avec des séances doubles et des épinglées, le témoin et le nombre d'évaluations du noyau à graine et coups égaux, avant et après. L'avant est rejoué par un voisinage de référence gardé dans le test. Mutants à tuer : ne lire que la position `2c` (séances doubles oubliées) ; oublier d'effacer au retrait ; parcourir dans un autre ordre.
- **P1** : à `k = 1`, témoin identique à `Calcul.lancer` d'aujourd'hui ; à `k = 2`, le témoin rendu est le meilleur des deux, départagé par la graine la plus petite ; une recherche qui lève une exception n'empêche pas l'autre ; un arrêt demandé arrête les deux ; `Donnees` n'est jamais écrite pendant le calcul. Mutants : garder le premier fini au lieu du meilleur ; comparer le coût avant le niveau moyen.
- **P3** : contenu exact de F2 et F4 sur un problème écrit à la main ; taille au plus $k$ ; aucune épinglée ni gelée déplacée après une fenêtre ; `--check 1` à chaque fenêtre ; `lns = false` identique à aujourd'hui. Mutants de `PLAN-LNS.md` (E4 et E6) : troncature par ordre d'entrée au lieu de la pénalité ; acceptation stricte ; borne 64 dépassée ; niveau moyen ignoré.
- Banc, chaque fois : tests `bench/kernel/test_*.py` relancés sur la branche de mesure, puis le protocole de la piste.

## 9. Étapes de livraison

1. Ce document visé, puis commité seul (`c291b6ca` ; visa du chef le 23 déc., porté ensuite).
2. **M0 sur le serveur** (banc seulement, aucun code du produit) :
   (i) profil JFR à 20 000 000 coups, sans calendrier, sur privé 300 serré, privé 800 moyen et le grand jeu de MOT-02, pour la part de `Voisinages.kempe`, `Voisinages.reaffecter`, `Coup.collisionAvantPose`, `Etat.modifier`, `Couplage`, `MeilleurPartiel` et `Construction` ;
   (ii) graines 1 à 5 sur la grille de développement d'E6 en `core` (60 instances × 5, 60 s, une répétition), pour mesurer la dispersion entre graines et prédire P1 ;
   (iii) sondage toutes les 2 s contre toutes les 0,2 s, 20 instances, coût à 60 s ;
   (iv) coût $C$ du vérificateur à 15, 30 et 60 s sur 20 instances, pour confirmer le § 2.3.
   Environ 3 h sur deux cœurs. Rapport : un tableau par point, sans seuil, avant P2.
3. **P2** : code, tests, mesure du § 9.2, verdict, PR.
4. **P1** : code, tests, mesure du § 9.3, verdict, PR ; activation en production décidée par le chef.
5. **P3** : code en trois étapes (fenêtres, boucle, raccordement), mesure du § 9.4, verdict, PR.

### 9.1 Cadre commun des mesures

- Deux bras : **avant** = le noyau de `main` à une révision fixée ; **après** = la même révision plus la piste. Même image construite de la même façon, même service, `SOLVER_MOTEUR=noyau`, budget de 60 s, un calcul par cœur réservé, ordre des bras alterné, limites de la question 3.
- Les **sept critères d'E6**, en non-infériorité contre le bras « avant » : complétude ; planning utilisable ; 0 faute nouvelle, 0 référence invalide, 0 épinglée déplacée ; 0 relais ; mémoire sous la limite et 0 OOM ; PAR10 médian ≤ 1,10 × avant ; niveau moyen et ratio médian ≤ 1,10. Les règles d'exécution invalide d'E6 s'appliquent telles quelles.
- **Une faute nouvelle ou un « invalide » annoncé faisable arrête la campagne** : la piste est refusée, sans nouvel essai sur les mêmes critères.
- Développement : graines 201 à 203, 1 répétition (240 calculs, environ 2 h sur deux cœurs). Verdict : graines 501 à 503, 3 répétitions (720 calculs, environ 6 h), plus ITC-2007 paires en témoin.
- Verdict rendu par l'outil `e6_rapport`, adapté à deux bras du noyau. Critères écrits et commités avant la mesure ; seuils jamais changés après.

### 9.2 Protocole de P2

1. Empreintes : `NoyauBanc --moves N --seed s` sur les 63 instances sans calendrier de CX-17, et sur 42 fenêtres datées, avant et après. **Toutes identiques**, sinon refus.
2. Débit : le protocole de CX-17 § 1 septies (`confirmer_cx17.py`), 15 blocs, 3 000 000 coups, privé 300 serré, privé 800 moyen et le grand jeu, bras voisins, cœurs réservés. Succès : médiane appariée des coups/s ≥ 1,03 sur privé 800, et aucun scénario sous 0,98 (question 9). Rapportés sans seuil : éval./s, intervalle bootstrap à 95 %, gain sur le grand jeu.
3. Pas de campagne E6 : à coups égaux le planning est le même, et seul le temps change.

### 9.3 Protocole de P1

1. Prédiction tirée de M0 (ii), écrite avant la mesure : le gain attendu du meilleur de deux.
2. Grille de développement : avant ($k = 1$) contre après ($k = 2$), au même quota de processeur (1,5 CPU).
3. Succès (question 8) : médiane appariée ≤ 0,97, Wilcoxon p < 0,01, aucune famille au-dessus de 1,02, sept critères tenus ; première solution faisable médiane non plus lente de plus de 10 %.
4. Épreuve de charge : deux calculs simultanés à $k = 2$ demandé sur 1,5 CPU. Le second doit tourner à $k = 1$, sans OOM ni relais, avec un pic sous 640 Mio.
5. Confirmation sur 501 à 503, mêmes critères. Rapport au chef pour l'activation.

### 9.4 Protocole de P3

1. Calibrage (taille de départ, budget par fenêtre) sur les graines 1 à 99 du générateur, jamais sur 201 à 203 ni sur 501 à 503.
2. Grille de développement, plus privé 300, 800 et 2 000 et ITC-2007 impaires : noyau contre noyau et LNS ; ablations F2 seul et F4 seul.
3. Succès (R5 § 4, question 8) : médiane appariée ≤ 0,95, Wilcoxon p < 0,01, aucune perte de faisabilité, sept critères tenus.
4. Confirmation sur 501 à 503.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Un gain estimé ne se mesure pas | chaque piste a son critère écrit avant la mesure ; un échec se publie et la piste s'arrête |
| P1 prend le processeur des autres services | réglage à 1 par défaut ; retombe à 1 quand un second calcul tourne ; épreuve de charge du § 9.3 |
| P3 dégrade les calculs déjà bons | acceptation à coût égal ou meilleur seulement ; ablations ; réglage à `non` par défaut |
| Une piste fait monter les relais | 0 relais est un critère d'E6 ; un relais en production se voit dans le rapport de génération (« Noyau Planner », `raisonRelais`) |
| Bruit du poste | aucune mesure sur le poste ; serveur, cœurs réservés, un calcul par cœur |

**Retour arrière** : P1 et P3, remettre `SOLVER_RECHERCHES=1` ou `SOLVER_LNS=non` et recréer le seul solveur ; P2, revenir à l'image précédente (`deployer.sh --retour`).

## 11. Hors périmètre

- Le correctif du TD à distance (`fix/mot-noyau-td-distance`, confié à Codex après EDT-03).
- MOT-04 (le recomptage du noyau remplace le contrôle de Timefold) : il touche G2. Toute piste de ce document doit être remesurée si G2 change.
- La sortie de Timefold du `pom.xml`, le passage du défaut du dépôt à `noyau`, le calendrier du supérieur (P9) et la réoptimisation du studio (P8) : décisions et plans à part.
- Aucune mesure locale n'a été faite pour cette étude : le poste était occupé (processeur à 100 %, Codex et un processus Java actifs le 23 déc.). Les chiffres du § 2.3 sont une relecture de résultats existants.
