# R14 · Construction avec paquets `EN_MEME_TEMPS` durs (réserve 2 d'E1)

Message du coordinateur du 5 déc., 0 h 15 (accord du chef du 4 déc.). Code lu à `723961c7` (`etude/mot-14-banc-solveur`). Étiquettes : **lue** (dans le code), **démontrée** (raisonnement sur le code, ou compteur mesuré), **hypothèse**. **Révision du 5 déc., 4 h 20 à 5 h** (Claude n° 1), après une relecture contradictoire (sept objections, `boites/claude-2/2026-12-05-0211-r14-corrections.md`) : O1 et O2 récrits sur la règle exacte de `PaquetActif`, mutants remplacés, petits cas ajoutés, prototype mesuré hors dépôt (§ 5). Aucune ligne du dépôt n'a été modifiée.

## 1. Mesure d'origine (hors dépôt, cas à 40 paquets)

Une copie du noyau, instrumentée de compteurs, joue les mêmes coups que le serveur (399, 1 315, 9 456). Graine 201, sur 120 s : 1 350 133 coups, 307 redémarrages, échec. La phase 1 vise l'instant du partenaire dans 6,7 % des cas, et chaque phase 2 expulse le partenaire. Cela fait **0,96 expulsion par coup** (0,05 sans paquet). La graine 7 donne le même échec. Les détails sont dans la version `b7f84f44` de cette note.

## 2. Diagnostic lu dans le code (inchangé)

| # | Cause | Lignes | Statut |
|---|---|---|---|
| C1 | Ordre fixe (domaine, degré sans les paquets) ; les membres d'une paire ne se suivent pas | `Construction.java:33-35, 123-140` | lue |
| C2 | Faute de construction d'un paquet sans épinglée : `excesAttentes`. Pour chaque côté X : (instants où X est seul) ≤ (membres non placés du côté opposé) ; l'instant est `grille.temps` (jour et début) | `Etat.java:231-233` ; `DeltaDeclare.java:30, 36-49` ; `PaquetActif.java:81-107` | lue |
| C3 | Phase 1 : le prix ignore le paquet ; `appliquer` échoue puis restaure | `Construction.java:179-193, 229-246` | démontrée (93 % d'échecs) |
| C4 | Phase 2 : tout membre placé d'un paquet `SIMULTANE` est expulsé, **sans test d'instant ni de côté** | `Conflits.java:53-68, 70-80` | démontrée |
| C5 | Va-et-vient entre C3 et C4 | C3 + C4 | démontrée (compteurs) |
| C6 | Redémarrage après `max(250, 6n)` coups sans progrès : symptôme | `Construction.java:82-87` | démontrée |
| C7 | Les 5 répétitions du serveur = une seule trajectoire (graine 201) | `mesure_e1.py:19, 97` | démontrée |
| C8 | Recuit : seule une chaîne de Kempe change l'heure d'une paire (15 % des membres contre 79 % des autres leçons) | `Recuit.java:95` ; `Voisinages.java` | démontrée (une graine) |

## 3. Contre-exemples aux règles de la première version

- **O2 « partenaire gardé à son instant » ne vaut que pour une paire 1×1** (objection 1, **démontrée**). a = [a1, a2], b = [b1, b2] ; a1 et b1 à t1, b2 seul à t2 ; poser a2 à t3. Avant la pose, la faute vaut 1 + 1 = 2 (t3 seul pour A, aucun B absent ; t2 seul pour B, aucun A absent). O2 de la première version retire a1, b1 et b2. Retirer b2 seul suffit : t2 se vide et un B devient absent, donc la faute tombe à 0.
- **O1 « chaque membre opposé hors de l'instant est un conflit » bloque avec des épinglées** (objection 2, **démontrée**). a1 est épinglée à t1, a2 à t2, b1 est libre. À t1, a2 compte comme conflit, et `prix()` rend l'infini pour une épinglée (`Construction.java:211`). t2 est infini aussi. b1 n'est plus placé, alors que l'héritage l'accepte (Q39, `HeritagePaquet.java:80-84`). Sans épinglée, aucun blocage strict : R (§ 4) finit toujours avec une faute nulle.

## 4. Règle commune R et options

**R : membres à retirer pour poser l à la position p.** Elle s'applique à chaque paquet `SIMULTANE` dur de l **sans épinglée**.
1. Simuler les compteurs de `PaquetActif.simultane` : présents par côté et par instant (`grille.temps`, jamais `c` ni `p`), l compris, posé à τ = `temps[p]` ; absents par côté, où une leçon déjà retenue pour retrait (`marques`) compte absente (pas de doublon, `Etat.java:52`).
2. Tant que la faute simulée est positive : retirer, parmi les membres **libres placés hors de τ**, celui qui la fait le plus baisser, le premier à égalité, **sans tirage** ; si aucun retrait seul ne la fait baisser (chaque membre restant est le seul partenaire d'une paire complète), retirer ensemble les membres d'un instant.
3. Jamais un membre à τ, quel que soit son côté ; jamais une épinglée. Un paquet qui contient une épinglée garde le comportement de `723961c7` (garde, Q57).

**R finit avec une faute nulle** (**démontré**) : un retrait n'augmente jamais la faute (il ajoute un absent de son côté et change au plus un « instant seul ») ; chaque étape retire au moins un membre ; tout retiré hors de τ, la faute est nulle dès que le côté opposé à l n'est pas vide. Pour une paire 1×1, R retire le partenaire si, et seulement si, il est à un autre instant. R n'est pas toujours minimale : c'est un choix glouton, et c'est une **hypothèse sans effet mesuré**.

| Option | Ce qu'elle change | Coût | Débit sans paquet |
|---|---|---|---|
| O1 · R en phase 1 | Après `Conflits.ressources(l, p)`, les membres que rend R entrent dans les conflits et dans le prix. Le créneau ne change plus la part du paquet dans `durConstruction` : `appliquer` n'échoue plus à cause du paquet. C'est la règle de l'IFS (voir la note sous le tableau) | ~10 lignes et R (~150) | nul : R n'est appelée que pour un membre (empreintes identiques, § 5) |
| O2 · R en phase 2 | Dans `Conflits.jour`, R remplace `ajouterPaquet` pour un paquet géré (C4) | ~8 lignes | nul |
| O3 · pose liée | Après le coup, un membre libre non placé du côté opposé, au même `grille.temps`, par `poserSiDurNul`, sans tirage, hors de `poser()` (l. 244, 249). **Mesurée sans gain** (§ 5) | ~40 lignes | nul |
| O4 · paquet comme une unité | Une variable de temps par paquet, en construction et dans le recuit | élevé | à mesurer |
| O5 · ordre | Membres en tête, partenaires adjacents | ~10 lignes | nul |
| O6 · souple puis dur | Écartée : contrat du partiel, et le recuit refuse tout dur non nul (`Recuit.java:95`) | — | — |

Note sur l'IFS : [1] § 3, fig. 1, relu le 5 déc. par `pdftotext`. Chaque variable affectée qu'une valeur viole par une contrainte dure est désaffectée ; la valeur choisie a le moins de conflits durs, parmi les N meilleures au hasard. § 5.1 : les contraintes dures sont de ressource ou « de groupe (relations between several classes) ». L'exemple cité est « not … at the same time », pas « en même temps » au sens positif : O1 applique la règle générale, sans exemple direct dans [1].

**Garde (objection 4)** : R n'est appelée que pour un membre d'un paquet `SIMULTANE` dur géré ; elle ne tire rien ; O1 ne change le nombre de conflits que pour un membre, donc la suite des tirages ne change que pour les membres ; O3, si elle revenait, resterait hors de `poser()`.

## 5. Prototype mesuré (hors dépôt)

Le prototype est une copie de `bench/` à `723961c7`, plus `PaquetsDurs.java` et quelques lignes dans `Conflits` et `Construction`. Les variantes se choisissent par une variable d'environnement. Il tourne en local seulement, sans serveur, sur 5 graines du solveur (201, 7, 1, 2, 3), avec `--feasibility`, au plus 120 s. Chaque témoin passe le **vérificateur indépendant**.
- Les paires sont celles de `mesure_e1.py` : leçons libres, au même créneau dans le témoin planté, de même longueur.
- **Empreintes** (`--moves 400000`, graines 201 et 7) : sans paquet, `723961c7` et les variantes vides, 23 et 123 donnent des trajectoires **identiques**. À 40 paquets, la variante vide est identique à `723961c7`. La garde des épinglées **n'a pas pu se mesurer** : aucune instance permise n'a de leçon épinglée. Elle se lit dans le code (`gere` rend faux, aucun chemin nouveau ne s'exécute) et s'éprouvera sur les jeux d'essai d'héritage (CX-21b).
- Les mesures en parallèle (3 à 4 flux d'un cœur) réduisent le débit des essais qui échouent : seuls les coups et le statut se comparent.

Coups de construction : médiane [maximum] sur 5 graines, et nombre de réussites vérifiées. Les variantes vont par chiffres : 1 = O1, 2 = O2, 3 = O3.

| Cas | sans paquet | `723961c7` | O2 + O3 | O1 + O2 | O1 + O2 + O3 |
|---|---|---|---|---|---|
| 800, 5 paquets | 541 [719], 5/5 | 813 [1 315], 5/5 | — | — | 559 [736], 5/5 |
| 800, 20 paquets | — | 9 456 [16 082], 5/5 | — | — | 592 [624], 5/5 |
| 800, 40 paquets | — | **0/5** (120 s) | 2/5 | **817 [3 579], 5/5** | 1 082 [3 040], 5/5 |
| 800, 115 paires | — | 0/5 | 0/5 | **5 132 [99 714], 5/5** | 9 856 [54 614], 5/5 |
| 2000, 307 paires | 1 292 [1 653], 5/5 | 0/5 | 0/5 | **56 131 [194 171], 5/5** | 46 822 [229 597], **4/5** |

- **O1 est la pièce décisive** (démontrée, ablation). Avec O1, la phase 2 n'est jamais appelée et `appliquer` n'échoue jamais (0 sur 70 essais). O1 seul et O1 + O2 suivent donc la même trajectoire, et O1 + O3 la même que O1 + O2 + O3. Sans O1, O2 + O3 échoue sur 13 essais de 15.
- **O3 n'apporte rien de mesurable** : la médiane est plus haute à 40 paquets et à 115 paires ; à 307 paires, O3 donne la seule graine en échec (graine 3, 9 leçons manquantes).
- Expulsions par coup avec O1 + O2 : 0,53 en médiane à 40 paquets (0,96 avant), 0,92 à 115 paires, **0,95 à 307 paires**. La construction réussit, mais elle brasse encore à grande échelle (Q58). L'objection 3 (O1 casserait les paires plus souvent) reste une **hypothèse** pour ce brassage.
- Temps sans charge parallèle, O1 + O2, 307 paires : **23,2 s en médiane**, de 6,6 à 93,4 s (coups identiques à ceux de la mesure sous charge). Sous charge (3 à 4 flux), le temps médian est de 0,5 s à 40 paquets (au pire 1,9 s) et de 3,5 s à 115 paires (au pire 21 s).

## 6. Épreuves écrites avant le code

1. **Doivent passer** : privé 800 medium 201 à 5, 20 et 40 paquets, sur 5 graines ; statut `feasible` vérifié ; plafonds de Q53.
2. **Cas plus durs** : 115 paires (toutes celles que forme le script), puis privé 2000 medium 201 (307 paires).
3. **Non-régression** : empreintes identiques sans paquet, et avec des paquets à épinglée (garde) ; débit ≥ 95 % en médiane sur 15 paires alternées (CX-24).
4. **Petits cas** (tests Java sur R seule) :
   - (a) côtés à deux leçons (§ 3) : R rend {b2} ;
   - (b) `cotes=3` : x des deux côtés à t1, a1 posé à t2, b1 absent : R ne rend rien ;
   - (c) deux épinglées opposées : a1 épinglée à t1, a2 à t2, b1 libre, ressources de b1 prises à t1 et t2 par des leçons libres : b1 est placé, et aucune épinglée n'est jamais rendue ;
   - (d) deux libres à la même heure : a1 et a2 à t1, b1 posé à t2 : R rend {a1, a2} ; à t1, R ne rend rien ;
   - (e) une simple et une double au même début : rien à retirer ;
   - (f) deux créneaux de même début et de fins différentes : rien à retirer.
5. **Mutants du code nouveau**, chacun tué par un petit cas : M1, R sans test de côté (tout membre hors de τ, comme l'O2 d'origine), par (a) et (b) ; M2, une épinglée comptée, par (c) ; M3, l'instant comparé par le créneau, par (f) ; M4, l'instant comparé par la position, par (e). Mesuré à 40 paquets sur 5 graines : M1, M3 et M4 suivent **la même trajectoire** que R, dans la variante O1 + O2 + O3 (paires 1×1 de même longueur, sans épinglée). M2 ne s'y exerce pas, faute d'épinglée. Seuls les petits cas tuent ces mutants.
6. **Compteurs** sous `--stats` (Q56) : appels de phase 2, échecs d'`appliquer`, expulsions par coup, membres rendus par R.
7. Les épreuves du partiel (CX-21, CX-21b : paquet entier ou pas, héritage Q39) restent vertes.

## 7. Recommandation

**Un lot : R avec O1 et O2, sans O3** (Q52). O1 corrige C3, la cause qui fait échouer la construction. O2 corrige C4, une expulsion fausse par le code : c'est un filet pour la phase 2, que O1 rend rare (aucun appel mesuré). O3 est écartée de ce lot faute de gain. O5 n'est pas mesurée.
- Le brassage restant à 307 paires fera l'objet d'une recherche à part (Q58).
- O4 dépend de Q55 (le recuit fige les paires, C8), et non de l'échec d'une épreuve.
- O6 est écartée.
Rien n'est codé avant le visa du chef. Le plan est dans `docs/conception/moteur-planification/mot-14-r14-construction-paquets.md`.

## 8. Questions

Voir `QUESTIONS.md`, Q52 à Q58.
