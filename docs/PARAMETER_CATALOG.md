# MOT-14 · Catalogue des paramètres

## État actuel (3 décembre 2026, point d'étape demandé par le chef)

Lignes lues sur `etude/mot-14-banc-solveur` (`solver/` et `backend/` = `main` `dd5401c8`). Chemins courts : **T** = `solver/src/main/java/ma/hestim/solver/`, **P** =
`backend/services/generation/timefold/probleme.js`, **R** = `backend/services/planning/affectationRules.js` (contrôle de chaque séance au déploiement et à la saisie), **V** = `bench/verifier/`.
« Vérificateur » : la règle a son code dans **V** et un test de mutation (`V/tests/test_mutations.py`). Sondes : `bench/runner/parameter_probes.py`, résultats `results/audit/2026-12-03-parametres.json`
(Codex tournait sur le poste : les temps sont des ordres de grandeur).

### A. Inventaire

| Paramètre | Domaine | Dur / souple | Pris en compte | Où | Vérificateur | Remarque |
|---|---|---|---|---|---|---|
| Enseignant : une séance à la fois | enseignants | dur | oui | T `contraintes/ContraintesEmploiDuTemps.java:117` | oui (h02) | co-enseignants compris |
| Indisponibilité | enseignants | dur | oui | T `…:168`, P:232-234 | oui (h10) | **au créneau**, et seulement si elle couvre toute la période ; sinon connue au déploiement |
| Vacataire : ouvert seulement où il l'a déclaré | enseignants | dur | oui | P:233 | oui (h10) | |
| Vœux à éviter, préféré | enseignants | souple (3, −1) | oui | T `PreferencesEmploiDuTemps.java:127`, `:133` | oui (s05, s06) | |
| Heures max par jour | enseignants, groupes | dur | oui | T `…:185` | oui (h11) | un seul plafond pour toute l'école |
| Heures max par semaine | enseignants | — | partiel | `avertissements.js` (averti) ; R:367-380 (avertissement à la saisie) | non | **inconnu du calcul** |
| Heures min, temps partiel, jours de présence | enseignants | — | non | — | non | |
| Habilitation par matière ou niveau | enseignants | — | non | `CompetenceEnseignant` en base, non lue par P | non | l'enseignant est imposé avant le calcul (F-2) |
| Trous, jours longs, équité entre enseignants | enseignants | — | non | trous : groupes seulement (T `Preferences…:112`) | non | audit m3 |
| Trajet entre campus | enseignants, groupes | dur | oui | T `…:201`, R:316-320 | oui (h12) | entre **sites** ; entre bâtiments : non |
| Salle : une séance à la fois | salles | dur | oui | T `…:113` | oui (h01) | |
| **Capacité ≥ effectif** | salles | **dur strict** | oui | domaine : T `domain/Lecon.java:147` ; règle : T `…:125` ; déploiement et saisie : R:253 | oui (h04) | aucune marge nulle part (§ D) |
| Salle à la taille du groupe | salles | souple (1 par 10 places) | oui | T `UsageDesSalles.java:32`, `Preferences…:148` | oui (s08) | marge de 10 places en dur (`:20`) |
| Type de salle | salles | dur | oui | T `…:132` | oui (h05) | |
| Équipements | salles | dur | oui | T `…:139` | oui (h06) | présence oui / non, pas de quantité |
| Hors service | salles | dur | oui | P:153 | sans objet | drapeau global ; indisponibilité **datée** : déploiement seulement |
| Ouverture de la salle par plage | salles | dur ou souple | partiel | contrainte déclarée `plage` visant des salles : T `ContraintesDeclarees.java:109` | oui (d_plage) | pas d'horaire d'ouverture propre |
| Capacité réglementaire, accessibilité PMR, préparation, nettoyage, salle divisible | salles | — | non | catalogue `06-salles.json` : `absent` | non | |
| Capacité d'examen | salles | dur | hors calcul | `models/Salle.js:27`, `planning/examens.js:41`, `:100` | non | ratio réglable |
| Groupe : une séance à la fois, hiérarchie comprise | groupes | dur | oui | T `…:121` | oui (h03) | par **feuilles**, pas par élève (F-5) |
| Effectif | groupes | donnée | oui | P:137 (somme des groupes de la séance) | oui | effectif **saisi** du groupe, pas les inscrits |
| Groupes transversaux (langues, options) | groupes | dur | partiel | une séance peut porter plusieurs groupes (P:135) | oui (feuilles) | la composition élève par élève est ignorée |
| Barrettes, cours alignés | groupes | déclaré | oui | T `ContraintesDeclarees.java:150` (`EN_MEME_TEMPS`) | oui (d_ensemble) | |
| Sites : un seul par jour | groupes | souple (10) | oui | T `Preferences…:82` | oui (s01) | |
| Volume par matière | matières | dur | partiel | séances par semaine : P:123 (**6 au plus**) ; volume tenu au déploiement : `deploiement.js:102-146` | non | manque connu après le calcul |
| Séances sur des jours différents | matières | souple (20) | oui | T `Preferences…:93` ; déclaré `REPARTITION` : T `ContraintesDeclarees.java:137` | oui (s02, d_repartition) | |
| CM avant TD et TP | matières | souple (5) | oui | T `Preferences…:101` | oui (s03) | dans la semaine type seulement |
| Séance à distance | matières | souple (5) | oui | T `Preferences…:139` | oui (s07) | |
| Créneau et grille (régime) | horaires | dur | oui | T `…:154` | oui (h08) | |
| Deux créneaux de suite | horaires | dur | oui | T `…:161`, P:132 | oui (h09) | **1 ou 2** ; 3 refusé (HTTP 400, mesuré) |
| Plages interdites ou à éviter, matin ou après-midi | horaires | déclaré | oui | `moteur/contraintes/gabarits.js:33`, `:43`, `:53` | oui (d_plage) | par jour et heure |
| Plafond par jour, séances à la suite | horaires | déclaré | oui | `gabarits.js:63`, T `ContraintesDeclarees.java:124` | oui (d_plafond) | |
| Trous des groupes | qualité | souple (5) | oui | T `Preferences…:112` | oui (s04) | compté en **rangs**, pas en minutes |
| Même salle pour deux cours qui se suivent | qualité | souple (2) | oui | T `UsageDesSalles.java:41` | oui (s09) | |
| Poids des neuf règles | qualité | réglable | oui | T `Preferences…:44-57`, `rest/ProblemeRecu.java` | oui | échelles différentes (audit m4) |
| Stabilité avec le planning précédent | qualité | — | non | épinglage seulement (T `Lecon.java`, `@PlanningPin`) | non | 74 affectations sur 84 changées (audit M4) |

**Familles du catalogue v2 (§ 8.1 du programme) non prises en compte par le calcul, par impact :**

1. **Marge de capacité** (ce point d'étape, § D) : rend impossibles des écoles qui fonctionnent ; `comp01` en est l'exemple public.
2. **Semaines A/B, périodes, calendrier annuel** (F-1) : collège, lycée, formation ; la semaine type confond des semaines différentes.
3. **Durées libres et séances de plus de deux créneaux** (F-3), **plus de six séances par semaine** (F-4) : primaire, TP longs, formation.
4. **Plafond hebdomadaire des enseignants**, minimum, temps partiel, jours de présence.
5. **Choix de l'enseignant** et habilitations (F-2) : primaire, formation.
6. **Conflits par élève**, options et langues (F-5, F-6) : lycée, université.
7. **Stabilité** en réoptimisation ; **indisponibilités datées** (enseignants, salles) dans le calcul.
8. **Pause déjeuner garantie** et pauses nommées ; trous et équité des **enseignants**.
9. **Examens** dans le calcul (F-8), alternance école-entreprise.
10. Quantités d'équipement, postes, accessibilité PMR, préparation et nettoyage, salles partagées ou divisibles, transport scolaire.

### B. Horaires

| Question | Réponse | Preuve |
|---|---|---|
| 1. Heures réelles ? | **Oui** : chaque créneau porte un jour, un début et une fin en minutes ; les conflits se jugent sur les heures. Mais une séance ne commence qu'au début d'un créneau de la grille | `models/Creneau.js:22-26`, P:50-55 ; `T domain/Creneau.java` (`calculerAtomes`) ; sonde « grilles qui se chevauchent » : conflit vu |
| 2. Durées variables ? | **Partiel**. Les créneaux d'une même grille peuvent durer 55, 90 ou 120 min (sonde : planning valide), mais la séance ne demande pas une durée : elle prend celle du créneau reçu. 1 ou 2 créneaux ; 3 refusé. Demi-journée : seulement si elle fait deux créneaux | P:132, `rest/ProblemeRecu.java:49`, sondes « durées 55, 90 et 120 », « séance de trois créneaux » (HTTP 400) |
| 3. Pauses ? | **Implicites** : un trou de la grille. Une séance simple ne chevauche jamais une pause. Une séance double **enjambe** une pause de 30 min au plus ; elle ne franchit pas midi (12 h 30, en dur). Aucun repas garanti si la grille est continue | P:34, P:45 ; sonde « pause de 30 min » : acceptée par le calcul ; le seuil de 30 min est posé par P:45 |
| 4. Selon le jour, le niveau, la période ? | Jour : oui (la grille est par jour). Niveau : par **régime** de filière seulement (P:121). Ramadan : **après** le calcul, même rang, horaires réduits (`planning/ramadan.js:5-9`, R:203) ; le calcul ignore ces durées. Vendredi : grille ou plage interdite déclarée. **Semaines A/B : non** ; début et fin de semaine par enseignement au déploiement seulement (`deploiement.js:96-97`). Examens : hors calcul | idem |
| 5. Ouvertures et disponibilités ? | École : par la grille. Salles : drapeau, ou plage déclarée. Enseignants : **au créneau**, jamais à la minute | `models/Disponibilite.js:37`, P:229-237 |
| 6. Trajets ? | Entre campus, en minutes, deux à deux, entre séances voisines. **Entre bâtiments : non** | T `…:201-227`, P:253 |

**Modélisation proposée** (aucun code). Les horaires ne sont pas de simples indices, mais les **départs** sont limités à la grille et les **durées** à un ou deux créneaux. Donc : grille **paramétrée** par
établissement (ouverture par jour et régime, pas de temps, départs permis, pauses nommées interdites) et séance = **intervalle** `[s, s + d[` avec `d` en multiples du pas. On la **compile** en une liste de
positions (départ, durée) : le noyau raisonne déjà ainsi (`solver/src/main/java/ma/hestim/solver/noyau/Grille.java`, `Position`), la salle et les personnes en `NoOverlap`. Les trous et « à la suite » se comptent en **minutes**, plus en rangs.

| Pas | Créneaux (5 j × 9 h, midi compris) | Couples leçon × créneau × salle, S4 | Noyau, évaluations/s S3 / S4 | Premier planning S3 / S4 |
|---|---:|---:|---:|---:|
| 60 min (une séance simple dure 60 min) | 45 | 0,54 M | 244 000 / 198 000 | 0,16 / 0,18 s |
| 30 min | 85 | 1,01 M | 268 000 / 191 000 | 0,15 / 0,19 s |
| 15 min | 165 | 1,97 M | 229 000 / 152 000 | 0,20 / 0,23 s |
| 5 min | 485 | 5,79 M | 114 000 / 106 000 | 0,33 / 0,36 s |

Lecture : le **nombre de couples** suit le pas (CP-SAT et Timefold le paient en mémoire et en construction), le noyau perd 6 à 23 % à 15 min et environ la moitié à 5 min, et trouve toujours un planning valide.
Recommandation : **pas de 15 min avec départs filtrés** (seuls les départs utiles à une durée demandée entrent), 5 min en option. L'objectif C explose avec le pas (208 → 7 962 à 15 min) uniquement parce que la
règle des trous compte des rangs : à corriger **avant**, sinon la comparaison n'a pas de sens. Mémoire de CP-SAT et de Timefold à pas fin : **non vérifié**.

### C. Problèmes et méthodes

« Cherché le 3 déc. » : recherche faite pour ce point d'étape, **résumés et notices seulement** sauf mention. Références au § « Sources ».

| Problème | Cause identifiée | Méthodes de la littérature | Méthode retenue et pourquoi | Appliquée ? | Résultat mesuré |
|---|---|---|---|---|---|
| Pas de planning valide sur instance tendue | construction sans retour arrière, conflits figés (audit M3) | recherche itérative avant et statistiques de conflits [1, 2] ; ALNS par grappes [3] ; CP-SAT par créneaux | IFS et statistiques, en Java : partiel faisable et conflits mémorisés, aucune dépendance | oui (CX-09) | 0,1 à 0,5 s partout où un planning existe ; Timefold seul : 2 sur 7 au premier aperçu du supérieur privé (60 s) |
| Lenteur des évaluations | règles par listes, calculs refaits (audit M3, m2) | évaluation par delta, voisinages composites [4, 5] | compteurs par ressource et créneau | oui (noyau) | ≈ 8 000 (audit) → 105 000 à 304 000 éval./s (machines différentes, non comparé à l'identique) |
| CP-SAT lent à démarrer | relaxation linéaire et présolution inutiles à la faisabilité | portefeuille de réglages, reprises à paliers | paliers vif / prouvant | oui (`feasible_first.py`) | 800 étudiants : rien en 29 s → 1 à 2 s ; irrégulier au-delà de 800 leçons |
| Score instable, calculs arrêtés (C1) | tri sans départage : score dépendant de l'ordre | condition de cohérence d'une évaluation incrémentale (ordre total) ; **pas de référence cherchée** : défaut de code | départage début, fin, identifiant | oui, fusionné (#328) | 14 échecs sur 22 à deux campus → 0 |
| Infaisabilité jamais dite (M2) | recherche locale sans preuve | comptages et condition de Hall ; noyau minimal : QuickXplain [6] | comptages (aucune dépendance) ; QuickXplain essayé | comptages : codés (`feat/mot-14-comptages`) ; OR-Tools écarté par le chef | 48 sur 48 tiroirs, 0 fausse alerte sur 144 ; conflits croisés : corpus en cours (CX-11) |
| Qualité : stagnation sur grande taille | voisinage trop large, température non réglée | recuit réglé par caractéristiques [5] ; fix-and-optimize, LNS [7, 8] ; tabou à voisinage composite [4] | filtre de collisions ; étalonnage et descente à remesurer ; LNS ensuite | partiel (CX-10) | filtre : 6 gains, 2 égalités, 0 perte ; LNS : non fait |
| Blocage possible au niveau moyen | avec la stratégie par défaut (`filtre`), le recuit refuse toute hausse du moyen (`K Recuit.java:96-99`) ; blocage **prouvé** sur deux micro-cas depuis un départ imposé (CX-13) | oscillation stratégique, pénalités adaptatives [9], repondération des groupes de contraintes [10] (cherché le 3 déc. ; **rien trouvé sur l'ordre lexicographique**) | seuil oscillant sur le moyen : stratégie `OSCILLE` (`--ablation oscille`), le moyen monte d'un seuil fini qui revient à 0, le dur reste nul | **en option** (CX-13, `91ab433d` ; reprise du meilleur, CX-13b) ; pas par défaut | micro-cas piégés : moyen 0 sur au moins 8 graines sur 10 (`bench/kernel/test_niveau_moyen.py:108`) ; fréquence réelle du blocage **non mesurée** ; mes 40 cas du 3 déc. finissaient à moyen 0 ; mise à jour du 5 déc. |
| Aucune borne utile | relaxations molles ; HiGHS et CBC trop lents au-delà de S1 | bornes par décomposition et génération de colonnes [11], partition [12], Dantzig-Wolfe sur les motifs de journée [13] ; relaxation lagrangienne : trouvée sur le **ferroviaire**, rien sur ce problème | borne par décomposition de l'objectif (créneaux d'un côté, salles de l'autre), car elle s'ajoute sans changer de modèle | **non** | CX-08 : 11 bornes natives sur 16, faibles (18, 54, 426, 734) |
| Réoptimisation instable (M4) | rien ne pénalise le changement | problème de perturbation minimale [1] | même noyau, coût de changement, départ = planning publié | **non** | 74 affectations sur 84 changées (audit) |
| Arrêt trop tard, plancher de 5 à 20 s (M1) | arrêt au temps | score parfait, stagnation selon la taille ; **recherche non faite** (arrêt séquentiel) | arrêt sur score nul puis sans progrès selon la taille | **non** | 5,35 à 20,47 s pour deux leçons triviales (audit) |
| Symétries (salles identiques, séances jumelles) | non cassées | ordre lexicographique sur les leçons d'un même enseignement, salles interchangeables par classes ; **recherche non faite** | à faire côté CP-SAT ; la recherche locale y gagne peu | **non** | non vérifié |
| Mémoire : service tué | allocation native d'OR-Tools dans la JVM | isolation par processus | OR-Tools hors du produit (chef) | oui | 640 Mio sur S6, service arrêté |
| Mesures bruitées | machine partagée avec les agents | répétitions appariées, tests de rang | serveur réservé, répétitions dans `starts` | en cours | jusqu'à ×10 sur le poste (audit) |
| Capacité stricte : écoles « impossibles » | domaine filtré en dur (`Lecon.java:147`) | capacité **molle** de la formulation ITC-2007 : une pénalité par élève sans place [14, 15] | marge bornée convexe et plafond dur (§ D) | banc et noyau : oui (CX-12) ; Timefold : branche sans fusion ; produit : **non** | sonde : 20 élèves, 18 places → `-1hard`, séance sans salle ; `comp01` impossible en dur (64 séances, 60 places) alors que son meilleur coût connu en capacité molle est 5 |

### D. Marge de capacité des salles

**1. État actuel : refusée partout.** Le calcul retire la salle du domaine (T `domain/Lecon.java:147`) et la compte en dur (T `…:125`) ; le déploiement et la saisie la refusent (R:253), de même que l'aide à la
saisie (`planning/assistant.js:90`, `:172`), les imprévus (`planning/imprevus.js:135`), la recherche de salle (`controllers/emploiDuTempsController.js:444`) et les réservations (`planning/reservations.js:89`).
Sonde : groupe de 20, seule salle de 18 → Timefold `-1hard` et séance **sans salle**, noyau `unknown`. Donner une marge au seul solveur ne suffit donc pas : le déploiement sauterait la séance.

**2. Modèle** (contrat v1.2, § 3.6). Par salle : `capacite` (nominale), `tolerance {relative_pct, places}`, `hard_cap`.

- `d_max = min(⌊capacite × relative_pct / 100⌋, places)` (un seul des deux donné : lui ; aucun : 0) ; `limite = min(capacite + d_max, hard_cap)`. `hard_cap` peut aussi **abaisser** la capacité.
- Dur : `effectif ≤ limite` (h04 mesuré sur `limite`).
- Souple `s10_overcapacity` : `d = max(0, effectif − capacite)`, coût convexe par tiers de `d_max` : 2 par place dans le premier tiers, 6 dans le deuxième, 18 au-delà (bornes `⌈d_max/3⌉` et `⌈2 d_max/3⌉`).
  Exemples : 30 places à +10 % : 1, 2, 3 places de trop coûtent 2, 8, 26 ; amphi de 100 à +10 %, sans plafond en places : 5 places coûtent 14, 10 places 80.
- **Deux exigences s'opposent** : « quelques places coûtent peu » et « jamais de dépassement si une salle suffisante est libre ». Aucun poids faible ne garantit la seconde contre les autres préférences. Proposition : poids
  modérés **et** une passe finale à créneaux figés, par couplage, qui minimise d'abord le dépassement ; le vérificateur signale tout dépassement **évitable** (`o01_avoidable` : une salle suffisante du même campus,
  admissible et libre sur ce créneau).
- Sans `tolerance` ni `hard_cap` : comportement d'aujourd'hui, à l'identique.

**3. Sortie** : `solution.v1.overcapacity` = `[{lesson_id, slot_id, room_id, excess, excess_pct}]` ; le vérificateur la **recalcule** et refuse une liste fausse.

**4. Défauts validés par le chef (3 déc.)** : salle de cours +10 %, 5 places au plus ; **amphi +10 % sans plafond en places** (second visa du 3 déc., après l'aperçu) ; labo, salle informatique, atelier 0 % ; `hard_cap` vide.

**5. Tests** : faisable seulement grâce à la marge ; augmenter la tolérance n'aggrave jamais l'**optimum** (exact sur l'oracle ; à la dispersion près pour un heuristique) ; salle suffisante libre → aucun dépassement ;
plafond jamais franchi, y compris `hard_cap < capacite` ; arrondis (`⌊⌋`) ; sans tolérance, coûts identiques à v1.1.

**6. Généralisation proposée, sans code** : le même quadruplet « nominal, tolérance, plafond dur, pénalité convexe ».

| Ressource | Nominal | Tolérance | Plafond dur | Pourquoi |
|---|---|---|---|---|
| Heures hebdomadaires d'un enseignant | `max_heures_semaine` | heures supplémentaires acceptées | plafond légal ou contractuel | aujourd'hui seulement averti |
| Heures par jour (groupe, enseignant) | 8 h | 1 h | plafond réglementaire | dur strict aujourd'hui (h11) |
| Effectif d'un groupe | taille visée | quelques élèves | taille maximale | utile à la formation des groupes (F-6) |
| Équipements et postes | quantité | 0 | quantité | pas de marge : un poste par élève |
| Trajet entre sites | minutes | quelques minutes | minimum réel | retard toléré ; dur strict aujourd'hui (h12) |
| Salles partagées entre établissements | heures réservées | débordement négocié | heures ouvertes | hors modèle aujourd'hui |

### E. Heures des cours, dates de début et de fin, groupes décalés (exigence du chef, 3 déc.)

« Chaque cours au supérieur possède un nombre d'heures, et un planning possède un début et une fin ; chaque groupe ne commence pas forcément à la même date » (message interrompu à « et certaine » : la suite est **à préciser par le chef**). Réponses du 3 déc. : les dates se fixent **par groupe et par cours et groupe, la seconde l'emportant** ; le plan de conception s'écrit **maintenant**, avant la LNS et l'arrêt des calculs.

| Exigence | Aujourd'hui | Preuve |
|---|---|---|
| Nombre d'heures d'un cours | stocké (`CoursComposante.volume_heures`, `Enseignement.heures_prevues`) et tenu **au déploiement** : on pose semaine après semaine jusqu'au volume. **Le calcul l'ignore** : il place un nombre de séances par semaine saisi (1 à 6) | `models/CoursComposante.js:26`, `models/Enseignement.js:23`, `deploiement.js:102-112`, P:123 |
| Début et fin du planning | ceux de la **période** (semestre), communs à tous ; la génération porte sur une période | `models/Periode.js:23-31`, `deploiement.js:32-35`, `:109` |
| Début et fin d'un cours | en numéros de semaine, par **composante** (`semaine_debut`, `semaine_fin`), lus au déploiement seulement | `models/CoursComposante.js:57-58`, `deploiement.js:96-97` |
| **Début et fin par groupe** | **non** : aucune date portée par le groupe, ni par le couple cours et groupe | recherche dans `models/` : rien |
| Conflits selon les dates | **non** : la semaine type confond toutes les semaines ; un cours des semaines 1 à 6 et un des semaines 7 à 12 s'excluent à tort (F-1) | P (aucune date dans le problème envoyé) |

**Modélisation proposée, sans code** (taille L, migration : décision du chef, plan de conception d'abord). Chaque séance porte un **ensemble de semaines actives**, déduit des dates du groupe et du cours ; deux
séances ne sont en conflit que si leurs semaines se croisent. Le nombre de séances se **déduit** du volume : `séances = volume / durée`, réparties sur les semaines actives. Les semaines se regroupent en **segments**
entre deux dates de changement (quelques-uns par semestre) : le noyau passe de « ressource × créneau » à « ressource × créneau × segment ». C'est la forme d'ITC-2019 (semaines en masque), où les données réelles de
plusieurs universités sont décrites ainsi (inscription requise, **non lue**). Coût : nombre de segments × compteurs ; **non mesuré**. Effet sur les comptages : ils deviennent justes par segment, et non plus « dans la semaine type ».

### Sources

Notices ou résumés lus, sauf mention ; aucun texte intégral lu pour les numéros 1, 2, 7 à 15 (14 : lu pour l'étude précédente).

1. Müller, Rudová, Barták, *Minimal Perturbation Problem in Course Timetabling*, PATAT V, 2005 : <https://is.muni.cz/publication/621512>. 2. Müller, thèse, 2005 : <https://www.dei.unipd.it/~pini/fse-doc/corsi/phd05-Muller.pdf>.
3. Liu, Wei, Li, arXiv 2610.37100 (en partie). 4. Tabou à voisinage composite : cité par la revue 14 (§ 4.2), article d'origine **non lu**. 5. Bellio et al., arXiv 1409.7186. 6. Junker, *QuickXplain*, AAAI 2004 :
<https://mlanthology.org/aaai/2004/junker2004aaai-quickxplain>. 7. Lindahl, Sørensen, Stidsen, 2018 : <https://orbit.dtu.dk/en/publications/a-fix-and-optimize-matheuristic-for-university-timetabling/>. 8. Mikkelsen, Holm, 2022 (ITC 2019) :
<https://link.springer.com/content/pdf/10.1007/s10951-022-00728-8.pdf>. 9. Oscillation et poids adaptatifs : <https://arxiv.org/pdf/1004.3147>. 10. <https://arxiv.org/pdf/2310.20334.pdf>. 11. Cacchiani, Caprara, Roberti, Toth, 2013 :
<https://cris.unibo.it/handle/11585/185111>. 12. Hao, Benlic, 2011 : <https://leria-info.univ-angers.fr/%7Ejinkao.hao/papers/EJORITC2011.pdf>. 13. Bagger et al. : titres seulement. 14. Ceschia, Di Gaspero, Schaerf, arXiv 2201.07525.
15. Geiger, arXiv 0809.0757.
