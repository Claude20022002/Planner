# R14 · Construction avec paquets `EN_MEME_TEMPS` durs (réserve 2 d'E1)

Message du coordinateur du 5 déc., 0 h 15 (accord du chef du 4 déc.). Code lu à `723961c7` (`etude/mot-14-banc-solveur`), dossier `bench/kernel/java/` identique à la tête `e01c801d`. Étiquettes : **lue** (dans le code), **démontrée** (par raisonnement sur le code, ou par compteur mesuré), **hypothèse**. Aucune ligne du dépôt n'a été modifiée.

## 1. Mesure locale (hors dépôt, 2 relances du cas à 40 paquets)

Copie du noyau dans un dossier temporaire, avec des compteurs ajoutés à `Construction.java`. Le comportement ne change pas : les coups sont identiques à ceux du serveur (399, 1 315, 9 456). Même instance, mêmes paires que `mesure_e1.py` (`avec_paquets`), `--feasibility`, 120 s. La machine locale va plus vite que le serveur (1,35 M coups en 120 s contre ~880 000) : seuls les rapports entre compteurs se comparent.

| Graine 201 | sans | 5 paquets | 20 paquets | 40 paquets |
|---|---|---|---|---|
| Coups ; redémarrages | 399 ; 0 | 1 315 ; 0 | 9 456 ; 2 | 1 350 133 ; 307 (échec) |
| Phase 1 avec partenaire placé : vise son instant | — | 1 / 26 | 54 / 743 (7 %) | 14 360 / 214 765 (6,7 %) |
| Phase 2 : appels ; partenaire expulsé | 0 | 25 ; 25 | 689 ; 689 | 200 190 ; 200 190 |
| Leçons expulsées par phase 2 (partenaire compris) | — | 7,2 | 4,9 | 4,4 |
| Expulsions par coup (toutes phases) | 0,05 | 0,71 | 0,91 | **0,96** |

À 40 paquets, chaque coup pose une leçon et en retire 0,96 en moyenne : il n'y a presque plus de progrès. La meilleure tentative descend à 18 leçons manquantes (médiane : 152 sur 307 tentatives) ; au moment des 20 premiers redémarrages, 26 à 54 des manquantes sont des membres de paquet, alors que ceux-ci ne font que 80 leçons sur 381. Graine 7 : même échec à 40 paquets (1 227 870 coups, 285 redémarrages, meilleure tentative à 49 manquantes ; instant du partenaire visé 12 786 fois sur 194 809, soit 6,6 % ; partenaire expulsé aux 181 813 phases 2 ; 0,95 expulsion par coup). À la même graine, 5 et 20 paquets passent (813 et 16 082 coups, contre 719 sans paquet).

## 2. Diagnostic lu dans le code

| # | Cause | Lignes | Statut |
|---|---|---|---|
| C1 | Ordre fixe : taille du domaine (créneaux × salles), puis degré. Le degré compte les ressources partagées, pas les paquets ; les deux membres d'une paire ne se suivent pas. `choisir` prend la première manquante (égalités : 12 au plus) | `Construction.java:33-35, 123-140` ; `Donnees.java:114-116, 196-206` | lue |
| C2 | Vérification d'un paquet dur pendant la construction : `durConstruction` remplace les leçons seules par `excesAttentes`. Une leçon seule passe tant qu'il reste une leçon libre non placée en face ; une fois les deux placées, une pose n'est acceptée qu'au **même instant** (`grille.temps`) que le partenaire | `Etat.java:231-233` ; `DeltaDeclare.java:30, 36-49` ; `PaquetActif.java:81-107` ; `Construction.java:163-173` | lue ; démontrée pour une paire |
| C3 | Phase 1 de l'expulsion : le prix d'un créneau ne compte que les conflits de ressources et de salle. Un créneau à un autre instant que celui du partenaire est jugé comme s'il était valide, puis `appliquer` échoue (C2) et restaure | `Construction.java:179-193, 229-246` ; `Conflits.java:46-51, 84-92` | lue ; **démontrée** (mesure : 93 % d'échecs) |
| C4 | Phase 2 : `Conflits.jour` expulse toutes les leçons du **même jour** qui partagent une ressource, la salle, et tout membre placé d'un paquet dur de la leçon. Pour `SIMULTANE`, le membre est ajouté **sans test d'instant**, donc expulsé même quand il est déjà au bon instant | `Construction.java:194-204` ; `Conflits.java:53-68`, **`:76`** | lue ; **démontrée** (mesure : partenaire expulsé à chaque phase 2) |
| C5 | Va-et-vient : après C4, la leçon est à un instant tiré au hasard et son partenaire est sorti ; quand il revient, il retombe en C3 puis C4 et sort la première. Les expulsions de phase 2 font 68 % des expulsions à 40 paquets | C3 + C4 | démontrée (compteurs) ; l'enchaînement exact est une hypothèse |
| C6 | Un redémarrage survient après `max(250, 6n)` = 2 286 coups sans nouveau minimum et vide toute la construction. C'est un symptôme, pas une cause : à 40 paquets, 307 redémarrages et aucun succès | `Construction.java:82-87, 248-251` | lue ; démontrée (mesure) |
| C7 | Les 5 répétitions du serveur utilisent toutes la graine 201 : c'est **une seule trajectoire**, pas 5 (coups identiques à chaque répétition ; `n_unplaced` = 98 chaque fois) | `mesure_e1.py:19, 97` ; `mesure-e1.log` | lue ; démontrée |
| C8 | Hors réserve 2 : le recuit n'accepte que des états à dur nul. Déplacer un membre (45 % des coups) ou l'échanger avec une autre leçon (22 %) laisse l'autre seul : refusé ; réaffecter (2 %) ne change que les salles. Seule une chaîne de Kempe (4 %) peut changer l'heure d'une paire, si un maillon partage une ressource avec le partenaire. Mesure (graine 201, 20 paquets, 3 M coups de recuit) : 6 membres sur 40 changent de créneau (3 paires), contre 270 leçons sur 341 pour les autres. Les paires sont **presque figées** | `Recuit.java:95` ; `Voisinages.java:33-38, 96-101, 123-137, 143-166, 205-210` | lue ; démontrée (une mesure, une graine) |

Rien ne boucle à l'infini au sens strict : sans épinglée, la phase 2 trouve toujours une expulsion de prix fini (le partenaire placé compte, `total ≥ 1`), et `p2echec` = 0 dans les trois mesures. La panne vient du rendement : C3 fait viser le mauvais instant 93 fois sur 100, et C4 transforme chaque erreur en expulsion d'une journée de conflits. Le surcoût par coup (×2 à ×6) s'ajoute mais n'explique pas l'échec.

## 3. Contre-exemple

**Aucun contre-exemple strict trouvé** (petit cas faisable où la construction ne pourrait jamais conclure) : sur des cas à 2 créneaux, A, B et une leçon X, la phase 2 finit par réunir la paire (démontré à la main). Avec des épinglées, un blocage strict paraît possible (à l'instant du partenaire, la phase 2 est exclue dès qu'une épinglée du même jour partage une ressource, `Construction.java:211`) : **hypothèse**, non construite. Plus petit cas qui montre C4 : A et B en paire, A placé à t, l'enseignant de B occupé à t par X. Si la phase 1 retient un autre créneau t′ (moins cher), `appliquer` échoue, et la phase 2 retire A, X et toute leçon du jour qui partage une ressource de B : 2 leçons au moins, alors que retirer X seul suffisait.

## 4. Options de correction

| Option | Ce qu'elle change | Coût | Risque pour le débit sans paquet | Règles touchées |
|---|---|---|---|---|
| O1 · conflit de paquet en phase 1 | Pour un membre dont le partenaire est placé à t : à un instant ≠ t, le partenaire compte comme conflit (prix) et `appliquer` l'expulse ; à t, rien. C'est la règle de l'IFS : une valeur coûte toutes les affectations qu'elle viole, contraintes dures de groupe comprises ([1], lu le 3 déc. ; passage non réextrait le 5 déc., à revérifier pour « même temps ») | ~30 lignes (`Construction`, `Conflits`) | nul si la branche est gardée par « leçon sans paquet » (un test de longueur) | aucune (construction seule) |
| O2 · partenaire gardé à son instant | `Conflits.java:76` : pour `SIMULTANE`, n'ajouter un membre que s'il est à un autre instant que la pose | ~3 lignes | nul (code dans la boucle des paquets) | aucune |
| O3 · pose liée | Après la pose d'un membre, essayer tout de suite le partenaire non placé **au même instant** (dans le même coup) ; sinon, `choisir` le prend au coup suivant | ~40 lignes | nul si gardée | aucune |
| O4 · paquet comme une unité | Une variable de temps pour le paquet, ressources réunies, deux salles ; un coup qui déplace le paquet entier, en construction **et** dans le recuit (C8). Ce n'est **pas** le supernœud de R1 : un supernœud regroupe des séances interchangeables deux à deux en conflit ([21], R1 § 2), une paire n'en a aucun | élevé (`Construction`, `Voisinages`, `Coup`, `Recuit`) | réel : cœur des boucles, à mesurer | aucune ; contrat inchangé |
| O5 · ordre | Membres de paquet en tête et partenaires adjacents ; degré compté avec les paquets | ~10 lignes | nul si l'ordre ne change que s'il y a des paquets | aucune ; insuffisante seule (hypothèse : les expulsions par d'autres leçons recassent les paires) |
| O6 · souple puis dur | Paquet souple pendant la construction, dur ensuite | moyen | faible | **contrat § partiel** (paquet entier ou pas, l. 218) ; le recuit refuse tout état à dur non nul (`Recuit.java:95`), donc rien ne réparerait : **écartée** |

## 5. Épreuves écrites avant le code

1. **Doivent passer** : privé 800 medium, graine d'instance 201, paires de `avec_paquets` à 5, 20 et 40 paquets, **5 graines du solveur** (C7) : statut `feasible`, vérifié par le vérificateur, temps sous le plafond (Q53).
2. **Cas plus dur** : 115 paires (toutes celles que le script peut former sur ce témoin, calculé) ; puis une seconde instance (privé 2000 medium 201, mêmes règles de paires).
3. **Non-régression sans paquet** : témoin et trajectoire identiques à `723961c7` (même empreinte, comme `mesure_arret`), et débit ≥ 95 % de l'actuel en médiane sur 15 paires alternées (critère de CX-24).
4. **Mutants** (chacun doit faire échouer une épreuve) : m1, retirer le partenaire des conflits de phase 1 (le cas à 40 paquets dépasse le plafond) ; m2, rétablir l'ajout sans test d'instant à `Conflits.java:76` (expulsions par coup au-dessus du seuil de l'épreuve 5) ; m3, accepter une pose dont le partenaire est à un autre instant (le vérificateur relève la faute dure) ; m4, pose liée à un autre instant (même chose).
5. **Compteurs** sous `--stats` : visées au bon instant, appels de phase 2, expulsions par coup. Attendu à 40 paquets : expulsions par coup ≤ 0,5 (proposition, Q53).
6. Les épreuves du partiel (CX-21, CX-21b : paquet entier ou pas, héritage Q39) restent vertes.

## 6. Recommandation

Un seul lot, petit et gardé : **O2 + O1 + O3**, sans toucher au chemin sans paquet. Il remet la construction en accord avec l'IFS ([1]) et traite C3, C4 et C5. O5 sert de variante d'ablation. O4 seulement si l'épreuve 1 ou 2 échoue, ou pour le recuit (C8, démontrée le 5 déc. : Q55). O6 est écartée. Rien n'est codé avant le visa du chef.

## 7. Questions (suite de Q51)

Voir `QUESTIONS.md`, **Q52 à Q56**.
