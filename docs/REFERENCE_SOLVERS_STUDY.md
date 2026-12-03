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

1. **Noyau Java** : fait pour `core` et `full` sans contrainte déclarée (CX-09) ; contraintes déclarées et recherche guidée en cours (CX-10).
2. **Portefeuille** : campagne `starts` (340 calculs, serveur). Jeu `design` (graines 201 à 203) pour écrire la règle, `confirm` (301 à 303) lu **ensuite** ; bruit mesuré à part.
   Quatre bras : Timefold seul, CP-SAT puis Timefold, noyau 3 s puis Timefold, noyau seul.
3. **Preuve** : comptages d'abord (sans dépendance) ; corpus d'infaisables que les comptages ne voient pas, à générer ; CP-SAT reste l'oracle du banc.
4. **LNS** de finition, puis arrêt selon le progrès et la taille (sur le noyau si la campagne confirme).
5. **Intégration**, soumise au chef : noyau comme départ de Timefold, ou noyau seul ; service séparé mesurable d'abord.

## 5. Sources

- Ceschia, Di Gaspero, Schaerf, arXiv 2201.07525 : lu (tableau 13, § 3.3, § 4).
- Liu, Wei, Li, arXiv 2610.37100 : lu en partie, reste en résumé.
- Alharbi, MPP-ITC2019, Applied Sciences 16(23), 11877 : abrégé lu, tableaux en résumé.
- De Coster et al. 2022 ; sélecteur 2021 ; Bellio et al. 1409.7186 : extraits de recherche seulement, **à lire**.
