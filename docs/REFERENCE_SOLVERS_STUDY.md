# MOT-14 · Étude des solveurs et des algorithmes (phase 4, ouverte)

3 décembre 2026. Ce document grossit à chaque lecture. Toute affirmation porte sa source ou sa mesure ; **lu dans un résumé** est dit. Aucun code tiers n'est repris.

## 1. Ce que nos mesures disent déjà (développement, poste chargé)

| Fait | Preuve |
|---|---|
| Sur instance tendue, la construction de Timefold laisse des conflits que la recherche ne résout pas en 60 s ; un planning valide en entrée change tout | `results/raw/strategy-probe.jsonl` : S4-tight 2 graines sur 2 ; `strategy-cbctt.jsonl` : comp05 |
| Sur instances universitaires réelles (5), partir d'un planning valide gagne **sur les 5** | comp03 3 533 → 2 474 ; comp07 4 641 → 4 535 ; comp13 3 352 → 3 235 ; comp17 3 995 → 3 587 ; comp05 aucun → 2 598 |
| Sur instance lâche synthétique, il perd | S3-easy 163 → 205 ; S4-easy 390 → 1 100 ; S4-medium 1 034 → 1 702 |
| Le modèle complet CP-SAT à 2 fils ne trouve rien en 60 s sur ces instances réelles | `strategy-cbctt.jsonl`, 5 sur 5 |
| CP-SAT **par créneaux seuls** trouve en 1 à 17 s jusqu'à 563 leçons, et prouve l'infaisable en moins de 1 s | prototype `bench/proto/feasible_first.py`, 8 variantes sur 8 et comp01 |

Lecture : départ et amélioration sont deux problèmes ; la règle de choix compte autant que l'algorithme ; la vitesse d'évaluation est le point aveugle (8 000 par seconde à l'audit).

### 1 bis. Matin du 3 décembre (développement, rien de gelé)

| Fait | Preuve |
|---|---|
| **Le noyau Java (CX-09) trouve un planning valide en 0,1 à 0,5 s partout où il en existe un connu** : S3 à S6 tendus, supérieur privé de 125 à 930 leçons, instances réelles impaires essayées | rapport CX-09 (24 essais), contrôle du coordinateur (17 solutions, vérificateur d'accord sur le coût) |
| Delta contrôlé | `--check 1` sans écart ; mutants du delta tués ; 33 tests verts sous Linux, Java 21 |
| CP-SAT par créneaux : sans relaxation linéaire ni présolution, un départ passe de « rien en 29 s » à 1 à 2 s (800 étudiants) | `feasible_first.py`, recherche par paliers ; irrégulier au-delà de 800 leçons |
| Le réglage vif **ne prouve plus** l'infaisable ; le réglage par défaut le prouve en 0,1 à 0,9 s | d'où les paliers alternés |
| **CX-11** : 60 infaisables (clique, demi-journée, trajet, plafond par jour, fenêtres) dont aucun n'est vu par les comptages du produit (0 sur 60) ; CP-SAT les prouve tous (2,9 à 66,5 s au total, un fil) ; le noyau ne rend jamais « faisable » (59 `unknown`, 1 `timeout`) | `bench/generator/variants_hard.py`, rejoué |
| Les 17 instances infaisables connues se prouvent **par comptage**, en moins de 0,1 s, sans solveur | branche `etude/mot-14-ortools-java`, conclusion de l'essai |
| Serveur partagé : 1,03 à 4 fois plus d'itérations que le poste au même budget (pilote, Timefold, 24 couples) ; 48 calculs, 0 invalide, voisins inchangés | `pilot.serveur-1.jsonl` ; **les coûts du poste ne se comparent pas à ceux du serveur** |

### 1 ter. Règle de choix des départs, écrite le 3 décembre à 10 h 20, **avant** toute lecture du jeu `confirm`

Campagne `starts` (serveur, code `e05a2e5d`, profil `core`, 60 s, un fil ; noyau de CX-09, sans CX-10 ni marge). Jeu `design`, 44 instances (graines 201 à 203 ; 11 réelles impaires), 0 invalide, 0 erreur. `comp01` est infaisable
(prouvé par comptage) : 43 instances à résoudre. « Meilleur » = le meilleur des quatre bras sur l'instance.

| Bras | Résolues | Médiane de C / meilleur | Pire | Supérieur privé (27) |
|---|---:|---:|---:|---:|
| Timefold seul | 19 / 43 | 1,81 | 4,31 | 6 / 27 |
| CP-SAT, puis Timefold | 31 / 43 | 1,96 | 3,73 | 15 / 27 |
| Noyau 3 s, puis Timefold | 43 / 43 | 1,05 | 1,41 | 27 / 27 |
| **Noyau seul** | **43 / 43** | **1,00** | **1,06** | **27 / 27** |

Noyau contre Timefold seul : mieux 43 fois sur 43 (échecs comptés ; Wilcoxon p = 5 × 10⁻⁹) ; contre noyau puis Timefold : 37 mieux, 1 égal, 5 moins bien. Les règles d'attente et les deux départs en parallèle (31 / 43)
n'apportent rien. Bruit (complété à 208 calculs, `starts-design-noise.serveur-1.jsonl` ; cinq répétitions par cas) : Timefold 0,3 à 4,6 % (aucune réussite sur 5 pour `comp05` et `private-800-tight`), noyau (graines différentes, 5 sur 5 partout) 4,6 à 16,1 % : **l'écart entre noyau et noyau puis Timefold est du même ordre que ce bruit**, l'écart avec Timefold seul non.

**Règle : le noyau seul.** Repli : s'il ne rend rien, comptages (preuve) ; Timefold seulement pour ce que le noyau refuserait.

**Elle échoue si**, sur `confirm` (33 instances, graines 301 à 303, jamais lues) : (a) le noyau laisse une instance non résolue qu'un autre bras résout ; ou (b) il est moins bon que Timefold seul sur une instance ; ou
(c) une exécution est invalide ; ou (d) sa médiane de C / meilleur dépasse 1,05. Rapporté à part, sans être un critère : noyau contre noyau puis Timefold.
Ce n'est **pas un verdict** : développement, protocole non gelé, 94 % des paramètres du supérieur privé supposés, objectif C du banc.

**Résultat sur `confirm`, lu le 3 décembre à 13 h 50, campagne finie** (340 calculs, 0 invalide, 0 erreur, voisins inchangés, archive à empreinte vérifiée ; `results/raw/starts.serveur-1.jsonl`, dont les 208 premières lignes sont identiques à celles déjà commitées). **Aucun des quatre critères d'échec n'est atteint** :

| Critère | Constat sur 33 instances |
|---|---|
| (a) une instance non résolue par le noyau et résolue par un autre | aucune ; le noyau résout 33 / 33, Timefold seul 10, CP-SAT puis Timefold 19 |
| (b) moins bon que Timefold seul | aucune : mieux 33 fois sur 33 (échecs comptés, Wilcoxon p = 1,7 × 10⁻⁷) |
| (c) une exécution invalide | aucune |
| (d) médiane de C / meilleur > 1,05 | 1,00 ; pire 1,01 |

À part, sans être un critère : contre noyau 3 s puis Timefold, mieux 32 fois, moins bien 1 fois (médiane de ce bras 1,10). Premier planning valide du noyau : 1,23 s au plus. Supérieur privé : 27 / 27, contre 6 / 27 pour Timefold seul.
Cinq lignes de `confirm` avaient été vues par accident à 10 h 34 dans un journal ; la règle et ses critères étaient commités à 10 h 20. **Ce n'est toujours pas un verdict** : protocole non gelé, instances simulées, 94 % de paramètres supposés.

### 1 quater. Campagne `improve` (CX-10 et marge) : critères écrits le 3 décembre, **avant** la mesure

Serveur, machine libre, après la fin de `starts` et la mise à jour du dépôt du serveur. Un fil, noyau seul, profil `core`, `bench/runner/improve.py` (408 calculs, 314 min environ). Graines déjà vues : **développement**, rien n'est un verdict.

- **Stratégies de CX-10, et `kempe` de CX-13** (ajoutée à 11 h 30, avant toute mesure ; `oscille` n'est pas jouée : sans contrainte déclarée le niveau moyen reste nul, elle égale `filtre`) (60 s, 16 instances × 2 graines de recherche, contre `filtre`, le défaut). Une stratégie remplace `filtre` si, **toutes à la fois** : 0 invalide, aucune instance perdue, médiane de C / C(`filtre`) ≤ 0,98,
  p de Wilcoxon apparié < 0,05 après Holm (cinq comparaisons), aucune famille à médiane > 1,02. Sinon `filtre` reste. Un gagnant se reconfirme sur graines neuves avant tout usage. Référence : le bruit du noyau vaut 4,6 à 16,1 % (§ 1 ter).
- **Marge** (30 s, 27 instances du supérieur privé × 2 graines, places × 1,0 et × 0,95, sans puis avec ; valeurs du chef). Elle échoue si : (a) une exécution est invalide ; (b) `avoidable` > 0 ; (c) un dépassement passe la limite de la salle ;
  (d) à places × 0,95, plus de résolues perdues que gagnées ; (e) à places × 1,0, médiane de C avec / sans > 1,05. L'aperçu du poste (11 → 16 sur 27, avant l'ajustement des amphis) n'est pas un critère.

**Résultat d'`improve`, lu le 3 décembre à 19 h 10** (408 calculs, 13 h 51 à 18 h 32, 0 invalide, 0 erreur, voisins inchangés ; `results/raw/improve.serveur-1.jsonl`, code `46f0bc21`) :

| Stratégie contre `filtre` (32 couples) | Résolues | Médiane C / filtre | Pire famille | p (Holm) | Remplace selon les critères |
|---|---:|---:|---|---:|---|
| **`etalonnage`** | 32 | **0,923** | ITC-2007 1,006 | 0,001 | **oui** |
| `descente` | 32 | 0,964 | privé 0,970 | 0,10 | non (p) |
| `guide` | 32 | 0,972 | synthétiques 1,011 | 0,096 | non (p) |
| `kempe` (CX-13) | 32 | 0,994 | ITC-2007 1,000 | 0,061 | non |
| `base` | 32 | 1,016 | privé 1,028 | 6 × 10⁻⁶ | non : le filtre gagne |

`etalonnage` ne gagne rien sur les instances réelles ITC-2007 (1,006) : le gain est surtout dans le privé simulé. Il se **reconfirme sur graines neuves** avant tout usage (§ 1 quinquies).

| Marge (54 couples) | Résolues sans | avec | Gagnées | Perdues | C avec / sans | Évitables | Pire dépassement |
|---|---:|---:|---:|---:|---:|---:|---:|
| places × 1,0 | 54 | 54 | 0 | 0 | 0,992 | 0 | 7 % |
| places × 0,95 | **22** | **54** | 32 | 0 | 0,995 | 0 | 7 % |

**Aucun des cinq critères d'échec de la marge n'est atteint.** Lecture : avec 5 % de places en moins, 16 instances simulées sur 27 n'ont plus de planning sans marge et en retrouvent un avec ; un effectif juste au-dessus d'une capacité est fréquent **dans nos tirages**, sa fréquence réelle est non vérifiée.

### 1 quinquies. Confirmation d'`etalonnage` : critères écrits le 3 décembre à 19 h 20, **avant** la mesure

Graines **401 à 403**, jamais vues : 27 instances du supérieur privé simulé, 6 synthétiques (S3, S4, S5 ; facile et tendue ; graine 401). Les instances réelles publiques impaires ont toutes servi : aucune ici. 60 s, un fil, deux graines de recherche, `etalonnage` contre `filtre` (132 calculs, 136 min).
`etalonnage` devient le réglage du noyau **du banc** si : 0 invalide ; aucune instance perdue ; médiane de C / C(`filtre`) ≤ 0,97 ; Wilcoxon apparié p < 0,05 ; aucune famille à médiane > 1,02. Sinon `filtre` reste. Aucune conséquence sur le produit.

**Résultat, lu le 3 décembre à 21 h 27** (132 calculs, 19 h 12 à 21 h 23, 0 invalide, 66 paires résolues sur 66 des deux côtés, archive à empreinte vérifiée, voisins inchangés ; `results/raw/reconfirm.serveur-1.jsonl`, code `69ccd087`) :

| Critère | Mesure | Tenu ? |
|---|---|---|
| 0 invalide ; aucune instance perdue | 0 ; 0 | oui |
| médiane C / C(`filtre`) ≤ 0,97 | 0,968 | oui |
| Wilcoxon apparié p < 0,05 | **0,068** | **non** |
| aucune famille à médiane > 1,02 | pire famille 0,983 (synthétiques) | oui |

**`etalonnage` n'est pas confirmé ; `filtre` reste le réglage du noyau du banc.** Sur 66 paires, 43 gains et 23 pertes ; moyenne géométrique 0,978. Les deux graines de recherche d'une même instance ne sont pas indépendantes : en moyennant par instance (33), p = 0,18. Le gain de 7,7 % d'`improve` (0,923) ne se retrouve pas sur graines neuves. Aucune suite sans nouvelle question ; ne pas retirer des instances pour l'améliorer.

### 1 sexies. Mesure de CX-17 : critères écrits le 3 décembre à 20 h 45, **avant** la mesure (chef, « 1 oui »)

Les débits de Codex sur le poste ne tranchent pas. De 1 à 8 dates par filière, la part des coups évalués passe de 5,2 à 43,2 % (privé 300) et de 12,6 à 53,5 % (privé 800) : en évaluations par seconde le rapport est de 530 et 293 %, en **coups par seconde** de 63,7 et 68,9 %. Les essais sans calendrier durent 1 à 2 s, et les deux séries se contredisent (privé 800 : 112,2 % à 600 000 coups, 78,5 % à 3 000 000).

Mesure sur le serveur libre, après `reconfirm` : `bench/kernel/mesure_calendrier.py`, privé 300 serré et 800 moyen, graine 201, `taskset`, 5 répétitions, deux fois (600 000 et 3 000 000 coups), base `3d19840f`.
CX-17 est proposée à la fusion si, **dans les deux budgets et les deux scénarios** : 8 dates gardent plus de 50 % du débit à 1 date, en évaluations **et** en coups par seconde ; sans calendrier, le rapport des médianes et la médiane des rapports appariés sont tous deux ≥ 95 %, en évaluations et en coups par seconde ; empreintes sans calendrier identiques. Sinon elle reste hors du banc, et l'écart est présenté au chef. Le pire cas par vœux de CX-16 est rapporté, sans seuil.

**Résultat, lu le 3 décembre à 21 h 36** (serveur libre, `698c7a7f`, base `3d19840f`, 21 h 28 à 21 h 34, voisins inchangés, empreintes sans calendrier identiques ; `results/audit/2026-12-03-cx17-debits-*.serveur-1.jsonl`) :

| Scénario, coups par essai | 8 dates / 1, éval./s | 8 dates / 1, coups/s | Sans calendrier : rapport des médianes | Sans calendrier : médiane appariée |
|---|---:|---:|---:|---:|
| privé 300, 600 000 | 544,6 % | 65,4 % | 115,5 % | 115,0 % |
| privé 300, 3 000 000 | 436,3 % | 52,6 % | 100,9 % | 103,8 % |
| privé 800, 600 000 | 294,8 % | 69,3 % | **87,0 %** | 98,4 % |
| privé 800, 3 000 000 | 247,6 % | 58,3 % | 103,9 % | 101,9 % |

Les quatre critères « 8 dates > 50 % » tiennent, en coups par seconde aussi (52,6 % au plus bas, marge faible). **« Sans calendrier ≥ 95 % » n'est pas tenu : 87,0 % au rapport des médianes, privé 800, 600 000 coups.** Selon la règle écrite, **CX-17 n'est pas proposée à la fusion**, bien que les trois autres lignes passent ; les essais à 600 000 coups durent 0,6 à 0,9 s et sont dispersés (74 777 à 89 727 éval./s sans calendrier). Le seuil n'est pas changé après coup.
Constats hors critères : le calendrier coûte dès **une** date, par rapport à l'absence de calendrier : en coups par seconde 75,0 et 84,1 % (600 000), 73,1 et **59,8 %** (3 000 000). La prédiction 2 de R6 § 4 (1 date ≥ 95 %) est **réfutée**, dans les quatre cas. Le pire cas par vœux de CX-16 est sans surcoût sensible (98,3 à 103,6 % de 1 date).
Proposition au chef : ne pas fusionner, puis une mesure de confirmation à critères écrits avant, plus longue (3 000 000 coups, 15 paires), et un profil du coût à 1 date.

### 1 septies. Confirmation de CX-17 : critères écrits le 3 décembre à 21 h 50, **avant** la mesure (chef, « 1 oui »)

Serveur libre, `698c7a7f`, base `3d19840f`, privé 300 serré et 800 moyen, graine 201, **3 000 000 coups**, **15 blocs** de quatre calculs (base, sans calendrier, 1 date, 8 dates), ordre en rotation, base et sans calendrier toujours voisins, cœurs 2 et 3 (`taskset`) comme en § 1 sexies. Script : `results/audit/confirmer_cx17.py`.
**CX-17 confirmée** si, dans les deux scénarios : sans calendrier ≥ 95 % (rapport des médianes **et** médiane appariée, éval./s et coups/s) ; 8 dates / 1 > 50 % (médianes, éval./s **et** coups/s) ; empreintes sans calendrier identiques. Sinon, non confirmée ; aucun autre essai ne sera fait sur ces critères. Un intervalle à 95 % (bootstrap par blocs, 10 000 tirages, graine 1) est rapporté sans seuil.
Le résultat est présenté au chef **avec** l'échec de 600 000 coups, qui n'est pas effacé : cette confirmation ne vaut pas fusion d'office.
Profil : après les mesures de chaque scénario, 20 000 000 coups avec JFR sur base, sans calendrier et 1 date ; il sert à **décrire** le coût à 1 date, sans seuil, et ses durées ne sont pas des mesures de débit.

**Résultat, lu le 3 décembre à 22 h 00** (serveur libre, 120 mesures, empreintes sans calendrier identiques dans les 30 paires, voisins inchangés ; `results/audit/2026-12-03-cx17-confirmation.serveur-1.jsonl`, lecture par `lire_confirmation_cx17.py`, commité à 21 h 54). Entre crochets : intervalle à 95 %, sans seuil.

| Scénario | Sans calendrier / base, rapport des médianes (coups/s) | Médiane appariée (coups/s) | 8 dates / 1, coups/s | 8 dates / 1, éval./s |
|---|---:|---:|---:|---:|
| privé 300 | 105,8 % [96,3 ; 109,6] | 104,2 % [97,8 ; 109,6] | 51,3 % [50,3 ; 52,8] | 425,9 % |
| privé 800 | 101,2 % [96,3 ; 103,6] | 101,0 % [95,5 ; 104,1] | 56,8 % [55,6 ; 58,1] | 241,6 % |

**CX-17 confirmée** : les critères du § 1 septies tiennent tous. Cela n'efface pas l'échec du § 1 sexies (87,0 %, privé 800, 600 000 coups, médiane appariée 98,4 %) : les deux sont présentés au chef. Limites : une graine (201), deux instances, marge de 1,3 point au plus bas sur « 8 dates » (privé 300).
**Coût à 1 date**, en coups/s contre l'absence de calendrier : 70,9 % [68,9 ; 73,6] et 63,0 % [61,0 ; 65,7]. Profil JFR (cadre du haut, donc sensible à l'intégration des méthodes par la JVM) : `OccupationCalendrier$Case.collisions` 20,9 et 21,6 %, `EtatCalendrier.modifierAgenda` 14,0 et 18,6 %, `binarySearch0` 12,7 et 11,5 %, puis `trous`, `modifier` et `modifierLien` (5 à 9 % chacun). Sans calendrier, aucun de ces chemins n'existe. *Hypothèse, non testée* : un chemin rapide quand une ressource n'a qu'une classe de semaines récupérerait une part du coût ; à soumettre comme étude, pas à coder sans accord.

## 2. Ce que dit la littérature

| Technique | Principe | Où c'est établi | Transfert ici |
|---|---|---|---|
| **Recherche itérative avant et statistiques de conflits (IFS, CBS)** | affecter une leçon en retirant celles qui gênent, en évitant les choix qui ont déjà causé des conflits | Müller ; banc MPP-ITC2019 (2026) : faisabilité rétablie dans **99,0 %** des cas, contre 84,3 % ALNS, 81,1 % recuit, 57,4 % CP-SAT (modèle restreint non réglé, 1 fil). Tableau lu dans un résumé, à vérifier ; les 99,0 % et 57,4 % sont dans l'abrégé | **premier candidat** : faisabilité à grande taille (S5, S6, où CP-SAT à 2 fils échoue) et réoptimisation ; Java pur, aucune dépendance |
| **Recuit et tabou à delta constant** | millions de coups par seconde, voisinage composite | meilleurs coûts sur les instances universitaires : recherche locale (Ceschia et al., § 4.2 et tableau 13) | noyau Java dédié ; à comparer à Timefold à budget égal |
| **Fix-and-optimize, LNS exact** | libérer une partie, résoudre exactement le reste | vainqueur d'ITC-2019 (Ceschia et al., § 4) ; Lindahl et al. 2018 | finition sur les leçons pénalisées, CP-SAT par créneaux |
| **ALNS guidé par le graphe de conflits** | composantes connexes des conflits = grappes à détruire | Liu, Wei, Li (arXiv 2610.37100) : le niveau « grappe » et le choix adaptatif aident (p = 0,004 et 0,014), **mais aucune de leurs 10 exécutions n'atteint zéro conflit**, ni temps ni code publiés | reprendre l'idée de grappe, pas l'algorithme entier |
| **Coloration de graphe** | créneaux = couleurs du graphe des conflits ; chaînes de Kempe pour échanger deux créneaux sans créer de conflit | classique, plusieurs sources | voisinage ; ordre de construction par saturation (DSATUR) ; borne inférieure par clique |
| **Couplage biparti (Hopcroft-Karp), coloration d'intervalles** | salles optimales pour un créneau donné | classique | réaffectation de toutes les salles d'un créneau en une fois ; condition de Hall (déjà dans le prototype) |
| **Choix d'algorithme par caractéristiques** | aucun algorithme ne gagne partout ; un sélecteur choisit d'après l'instance | De Coster, Musliu, Schaerf et al. 2022 (CB-CTT) ; sélecteur 2021 sur quatre métaheuristiques | nos deux départs : **portefeuille d'abord** (les deux en parallèle, le meilleur continue), sélecteur appris ensuite |
| **Réglage par caractéristiques** | paramètres du recuit prédits par l'instance | Bellio et al., arXiv 1409.7186 | après le noyau |

## 3. Solveurs à comparer

CP-SAT (fait), HiGHS et CBC (faits : bornes seulement), SCIP (CX-08), Timefold (notre moteur), **UniTime cpsolver** (LGPL 3.0, Maven `org.unitime:cpsolver` 1.4.74 : IFS et CBS d'origine), **FET** (générateur
scolaire libre, AGPL). Les deux derniers servent de **comparaison externe** (exécutables à part), jamais de code repris. Excel Solver : hors étude (contrat et licence).

## 4. Plan d'attaque, dans l'ordre

1. **Noyau Java** : fait pour `core` et `full`, contraintes déclarées comprises (CX-09, CX-10 ; `bench/tasks/STATUS.md`). Modèle écrit : `docs/MODELE_MATHEMATIQUE.md`.
2. **Départs** (le portefeuille des deux départs en parallèle n'apporte rien, § 1 ter) : campagne `starts` (340 calculs, serveur). Jeu `design` (graines 201 à 203) pour écrire la règle, `confirm` (301 à 303) lu **ensuite** ; bruit mesuré à part.
   Quatre bras : Timefold seul, CP-SAT puis Timefold, noyau 3 s puis Timefold, noyau seul.
3. **Preuve** : comptages d'abord (sans dépendance) ; corpus d'infaisables que les comptages ne voient pas, à générer ; CP-SAT reste l'oracle du banc.
4. **LNS** de finition, puis arrêt selon le progrès et la taille (sur le noyau si la campagne confirme).
5. **Intégration**, soumise au chef : noyau comme départ de Timefold, ou noyau seul ; service séparé mesurable d'abord.

## 5. Sources

- Ceschia, Di Gaspero, Schaerf, arXiv 2201.07525 : lu (tableau 13, § 3.3, § 4).
- Liu, Wei, Li, arXiv 2610.37100 : lu en partie, reste en résumé.
- Alharbi, MPP-ITC2019, Applied Sciences 16(23), 11877 : abrégé lu, tableaux en résumé.
- De Coster et al. 2022 ; sélecteur 2021 ; Bellio et al. 1409.7186 : extraits de recherche seulement, **à lire**.
