# BENCHMARK_CONTRACT · v1.4

Source unique de vérité du banc d'essai du solveur (MOT-14). Textes en français, code et identifiants en anglais.
**Seul l'agent principal (coordinateur) modifie ce fichier et `bench/schemas/`.** Un agent qui a besoin d'un
changement le demande dans son rapport ; il ne l'écrit pas lui-même.

Le dépôt est public : données synthétiques uniquement, aucun nom d'école, aucune adresse, aucun secret.

## 1. Arborescence et propriétaires

| Dossier | Propriétaire | Tâche |
|---|---|---|
| `bench/BENCHMARK_CONTRACT.md`, `bench/schemas/`, `bench/tasks/` | principal | 0.2, 0.3 |
| `bench/generator/` | Codex | CX-01 |
| `bench/verifier/` | Codex | CX-02 |
| `bench/adapters/` sauf `timefold/` | Codex | CX-03 |
| `bench/adapters/timefold/`, `bench/runner/`, `bench/analysis/` | principal | phases 1, 3 et 4 |
| `dashboard/` | agent de Cursor | CU-01, CU-02 |
| `results/`, `docs/SOLVER_AUDIT.md`, `docs/PROTOCOL.md`, `docs/BENCHMARK_REPORT.md`, `docs/ASSUMPTIONS.md` | principal | phases 1, 2 et 6 |

Interdit à tous pendant l'audit : `solver/`, `backend/`, `frontend/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`.
Fichiers de 300 lignes au plus, commentaire de rôle en tête, `git add <fichiers>`, jamais de `git push`.

**Environnement** : Python 3.13, `..\travaux-planner\bench-venv` (verrou : `bench/requirements.lock`). Codex n'a pas de
réseau : n'utiliser que ce qui est installé. Depuis un dossier de travail : `..\bench-venv\Scripts\python`.
Import : le paquet racine est `bench` (`python -m bench.generator ...` depuis la racine du dépôt).

## 2. `instance.v1` (`schemas/instance.v1.json`)

`problem` est **exactement le corps JSON que Planner envoie au solveur** (`POST /timetables`), sans traduction.
Autour : `schema_version`, `instance_id`, `instance_hash`, `meta` (paramètres du générateur et profil), `planted`
(solution plantée ou `null`), `expected_feasibility` (`feasible`, `infeasible`, `unknown`).

`instance_hash` = SHA-256 du JSON canonique de `problem` (clés triées, séparateurs `,` et `:`, UTF-8 sans échappement
ASCII, sans `dureeSecondes`).

`problem` :

- `creneaux` : `id, jour (1..6), debut, fin` (minutes), `rang, regime, suivantId, finAvecSuivant` (nuls en fin de demi-journée) ;
- `salles` : `id, nom, capacite, type, equipements[], campusId` ; facultatifs (v1.2, § 3.6) : `tolerance {relative_pct, places}`, `hard_cap` ;
- `voeux` : `enseignantId, creneauId, type` (`INDISPONIBLE`, `EVITER`, `PREFERE`) ;
- `ressources` : `nature` (`GROUPE`, `ENSEIGNANT`), `id` ;
- `parametres` : `maxMinutesJourGroupe, maxMinutesJourEnseignant, trajetDefautMinutes, trajets {"1-2": 30}` ;
- `lecons` : `id, enseignementId, coursId, type (CM|TD|TP), regime, longueur (1|2), enseignants[], groupes[],
  groupesDirects[], feuilles[], effectif, typeSalleRequis, equipementsRequis[], distanciel, epinglee`, et pour une leçon
  épinglée ou un démarrage à chaud `creneau {id}`, `salle {id}` ;
- `contraintesDeclarees` (facultatif) : § 3.4 ; `poidsDesRegles` : nom de la règle souple vers son poids, de 0 à 1 000 (§ 3.3).

**Types** (v1.1) : `lecons[].id` est un texte ; `enseignementId`, `coursId`, `enseignants`, `groupes`, `groupesDirects`, `feuilles`,
`campusId` et tous les autres identifiants sont des **entiers** (le service lit des `Long` : un texte donne HTTP 400).

`groupes` = groupes occupés, hiérarchie comprise, **ancêtres et descendants** des groupes directs (comme `groupesLies` de Planner) ; `groupesDirects` = ceux qui suivent la séance ; `feuilles` = groupes les plus fins.

Bornes du service : 5 000 leçons, 500 créneaux, 2 000 salles, 200 000 vœux, 2 000 contraintes, corps de 5 242 880 octets.

## 3. Sémantique des règles

Le vérificateur est écrit **d'après cette section seule**, sans lire `solver/`. L'agent principal confronte ensuite le
vérificateur au solveur et corrige ici toute erreur de description.

Affectation : chaque leçon reçoit un créneau `s` et une salle `r` (nulle permise seulement en distanciel).
`occ(l)` = `{s}`, ou `{s, s.suivantId}` si `longueur = 2` et que le suivant existe. `start(l) = s.debut` ;
`end(l) = s.finAvecSuivant` si `longueur = 2` et qu'il existe, sinon `s.fin` ; `dur = end - start` ; `day = s.jour`.
Deux leçons se chevauchent si même jour et `start(a) < end(b)` et `start(b) < end(a)`.
`leaves(l)` = `feuilles`, ou `groupesDirects` si `feuilles` est vide. Ressources de `l` = ses feuilles et ses enseignants.
Division entière tronquée vers zéro ; toutes les quantités sont entières.

### 3.1 Complétude

`c01_unassigned_slot` : leçon sans créneau, 1 par leçon. `c02_unknown_reference` : leçon absente ou en double,
créneau ou salle inconnus, leçon épinglée déplacée. **Une violation c01 ou c02 rend la solution non faisable**, même si
le solveur annonce `dur = 0` (constat de MOT-02 : réponses « 0hard » dont la moitié des leçons n'étaient pas placées).

### 3.2 Règles dures (une occurrence = 1, sauf mention)

| Code | Règle du solveur | Décompte |
|---|---|---|
| `h01_room_clash` | Salle déjà occupée | paires de leçons de même salle qui se chevauchent |
| `h02_teacher_clash` | Enseignant déjà pris | par enseignant, paires de ses leçons qui se chevauchent (avec ou sans salle) |
| `h03_group_clash` | Groupe déjà pris | par feuille, paires de ses leçons qui se chevauchent (avec ou sans salle) |
| `h04_capacity` | Capacité de la salle | si `effectif > limite` (§ 3.6 ; sans marge, `limite = capacite`) : `1 + (effectif - limite) / 10` |
| `h05_room_type` | Type de salle | `typeSalleRequis` non nul et différent du type de la salle |
| `h06_equipment` | Équipements de la salle | au moins un équipement requis manque (1 par leçon) |
| `h07_room_required` | Salle requise en présentiel | leçon en présentiel sans salle |
| `h08_regime` | Grille du régime | `regime` de la leçon non nul et différent de celui du créneau |
| `h09_two_slots` | Deux créneaux consécutifs | `longueur = 2` sur un créneau sans suivant |
| `h10_unavailable` | Enseignant indisponible | par créneau occupé et par vœu `INDISPONIBLE` d'un enseignant de la leçon |
| `h11_daily_minutes` | Heures maximales par jour | par ressource et par jour, si le total des `dur` dépasse le plafond de sa nature : `1 + (total - plafond) / 60` |
| `h12_travel` | Temps de trajet entre campus | par ressource et par jour, leçons **ayant une salle, hors distanciel** (Q40 : une séance à distance ne situe personne, même avec une salle) triées par `start` : paires voisines sans chevauchement, campus différents, `start(b) - end(a) < trajet` |

Départage (v1.1) : quand une règle trie les leçons d'une journée (h12, s09, plafond à la suite), l'ordre est `start`, puis `end`, puis
`id`. Le solveur de `main` au 2 déc. ne départage pas (constat C1 de l'audit) : ces deux codes ne se comparent à lui que sur des
solutions sans conflit, ou avec l'image corrigée.

Trajet : 0 si un campus est nul ou si les deux sont égaux, sinon `trajets["min-max"]`, à défaut `trajetDefautMinutes`.
Les instances du banc ont un trajet inférieur à la durée d'un créneau : la condition sur les voisines équivaut alors à la
condition sur toutes les paires du jour, ce que les adaptateurs peuvent utiliser.

### 3.3 Règles souples du profil

| Code | Nom exact (clé de `poidsDesRegles`) | Défaut | Décompte |
|---|---|---|---|
| `s01_one_campus` | `Un seul campus par jour pour un groupe` | 10 | par feuille et jour, (campus distincts des leçons ayant une salle, hors distanciel, Q40) - 1 |
| `s02_distinct_days` | `Séances d'un enseignement sur des jours différents` | 20 | paires de leçons de même `enseignementId` le même jour |
| `s03_cm_first` | `CM avant TD et TP du même module` | 5 | couples (CM, non-CM) de même `coursId`, avec un groupe en commun, le non-CM commençant strictement avant dans la semaine |
| `s04_gaps` | `Journées sans trous` | 5 | par feuille et jour : `dernier rang - premier rang + 1 - somme des rangs occupés`, si positif |
| `s05_avoid` | `Vœu : créneau à éviter` | 3 | par créneau occupé et vœu `EVITER` d'un enseignant de la leçon |
| `s06_preferred` | `Vœu : créneau préféré` | 1 | par créneau occupé et vœu `PREFERE` (**récompense**) |
| `s07_remote_room` | `Pas de salle en distanciel` | 5 | leçon à distance ayant une salle |
| `s08_room_size` | `Salle à la taille du groupe` | 1 | `max(0, (capacite - effectif - 10 + 9) / 10)` par leçon ayant une salle |
| `s09_room_change` | `Même salle pour deux cours qui se suivent` | 2 | par feuille et jour, leçons ayant une salle, hors distanciel (Q40), triées par `start` : voisines sans chevauchement, pause de 30 min au plus, salles différentes, aucune des deux n'ayant de `typeSalleRequis` |

Groupe en commun (s03) : `groupesDirects(a) ∩ groupes(b)` ou `groupesDirects(b) ∩ groupes(a)` non vide.
Rangs d'une leçon : de `rang` du créneau à `rang + nombre de créneaux occupés - 1`.

### 3.4 Contraintes déclarées (`contraintesDeclarees`)

`niveau` : `DUR` (compte en dur), `MOYEN` (niveau intermédiaire), `SOUPLE` (souple, multiplié par `poids`).

- `d_plage` : pour chaque leçon de `lecons`, ou, si `salles` n'est pas vide, pour chaque leçon **non épinglée** placée dans
  une de ces salles : nombre de créneaux occupés présents dans `creneaux`. Sans créneau visé, sans effet.
- `d_plafond` : par paquet et par jour, sur le côté `a` : `SEANCES` : `max(0, n - seuil)` ; `HEURES` : minutes au-delà de
  `seuil × 60`, en heures arrondies au supérieur ; `SEANCES_A_LA_SUITE` : leçons triées, la suite se prolonge si la pause
  est de 30 min au plus, 1 par leçon au-delà du seuil.
- `d_repartition` : par paquet, paires de leçons dont l'écart de jours est inférieur à `ecart`.
- `d_ensemble` : par paquet (`a`, `b`) : `EN_MEME_TEMPS` : leçons d'un côté sans leçon de l'autre au même jour et au même
  début (les deux sens) ; `JAMAIS_LE_MEME_JOUR` : couples a-b distincts le même jour ; `JAMAIS_A_LA_SUITE` : ceux du même
  jour, sans chevauchement, à 30 min au plus.

Sans contraintes déclarées, le niveau intermédiaire vaut 0. La comparaison aux oracles porte d'abord sur ces instances.

### 3.5 Objectif unique, à minimiser

v1.2 : `C` inclut `s10_overcapacity` (§ 3.6), nul sans marge. `s08_room_size` est inchangé.

`P` = somme, sur les leçons, du nombre maximal de vœux `PREFERE` qu'un créneau recevable (bon régime, suivant présent si
longueur 2) peut toucher. `C = Σ w_k · n_k (k ≠ s06) + w_s06 · (P - n_s06) + Σ souples déclarés`. Donc **C ≥ 0** et
`C = w_s06 · P - souple_natif`. L'ordre est lexicographique : dur, puis intermédiaire, puis C.
`objective` du run_record = C, nul si la solution n'est pas faisable.

Profils : **`core`** = toutes les règles dures et s01 à s08, avec s09 à 0 ; **`full`** = les neuf poids par défaut.
Les trois adaptateurs tiennent `core` ; CP-SAT tient aussi `full`. Aucune comparaison entre profils.

### 3.6 Marge de capacité (v1.2)

Par salle : `tolerance.relative_pct` (entier, 0 à 100) et `tolerance.places` (entier ≥ 0), chacun facultatif ; `hard_cap` (entier ≥ 0, facultatif). Entiers seulement, divisions tronquées.

- `d_max` = le plus petit de `capacite × relative_pct / 100` et `places`, parmi ceux qui sont donnés ; 0 si aucun.
- `limite = capacite + d_max`, abaissée à `hard_cap` s'il est donné (un `hard_cap` inférieur à la capacité l'abaisse aussi). `h04` se mesure sur `limite`.
- `excess = max(0, effectif - capacite)`. `a = ceil(d_max / 3)`, `b = ceil(2 × d_max / 3)`.
  `s10_overcapacity = 2 × min(excess, a) + 6 × max(0, min(excess, b) - a) + 18 × max(0, excess - b)`, somme sur les leçons ayant une salle
  et `effectif <= limite` (au-delà, h04 seul compte). Convexe, entier, ajouté à `C` tel quel.
  Pentes 2, 6 et 18 **validées** (chef, 3 déc.) ; elles ne sont pas une clé de `poidsDesRegles` tant que le service ne les connaît pas (une clé inconnue est refusée).
- `o01_avoidable` (compté à part, ni dur ni souple) : leçon non épinglée en dépassement alors qu'une salle de même campus, du type et des équipements demandés, avec `capacite >= effectif` **et** `limite >= effectif`, est libre sur tous ses intervalles.
  `avoidable = 0` est exigé des **moteurs** (noyau, Timefold : passe finale), pas de l'optimum de C : un oracle peut préférer un petit dépassement à une salle surdimensionnée, il le rapporte.
- Sans `tolerance` ni `hard_cap` : mêmes valeurs qu'en v1.1, au point près.
- `solution.v1.overcapacity` (facultatif) : `[{lesson_id, slot_id, room_id, excess, excess_pct}]`, une ligne par leçon en dépassement, `excess_pct = 100 × excess / max(1, capacite)` tronqué.
  L'ordre des lignes est indifférent ; le rapport les trie par identifiant de leçon. Une capacité nulle se juge comme en v1.1 (h04), jamais par une erreur d'entrée. Le vérificateur rend toujours la
  sienne et pose `overcapacity_mismatch = true` si une liste donnée diffère ; la solution est alors **invalide**.
- Adaptateur qui ne connaît pas la marge : refus clair, jamais de marge ignorée en silence. Le service Timefold actuel ignore les champs inconnus (constat M5) : il calcule en dur.
- Relation métamorphique : augmenter `relative_pct`, `places` ou `hard_cap` n'augmente jamais l'**optimum** de C ni ne rend infaisable.

### 3.7 Calendrier (v1.3)

Plan validé par le chef le 3 déc. (`docs/conception/moteur-planification/mot-14-calendrier-superieur.md`, branche `feat/mot-14-calendrier`). **Sans `calendrier`, tout vaut exactement v1.2.** Les masques sont des **données** : le moteur ne choisit ni les dates ni les semaines.

Champs facultatifs de `problem` :

- `calendrier` : `{semaines: W (1 à 62), joursFermes: [{semaine, jour}], cmParRang: false}` ;
- `lecons[].semaines` : semaines actives, entiers distincts de 1 à W, non vide ; absent : toutes. `lecons[].semainesParFeuille` : `{"<feuille>": [semaines]}`, chacune incluse dans `lecons[].semaines` ; absente pour une feuille : les semaines de la leçon.
- `voeux[].semaines` : semaines où le vœu vaut ; absent : toutes. `volumes` : `[{enseignementId, minutes}]`, une ligne au plus par enseignement.

Définitions, pour une leçon `l` placée au créneau `s` : `meet(l)` = semaines de `l` dont le jour `s.jour` n'est pas fermé ; `meet(l, u)` = `meet(l)` pour un enseignant ou une salle, `meet(l) ∩ semainesParFeuille` pour une feuille `u`.
Deux leçons **se rencontrent** pour `u` si `meet(a, u) ∩ meet(b, u)` n'est pas vide.

| Règle | Avec calendrier |
|---|---|
| h01, h02, h03 | la paire compte 1 si elle se chevauche **et** se rencontre (une fois, quel que soit le nombre de semaines) |
| h04 à h09 | inchangées, 1 par leçon |
| h10 | par créneau occupé et vœu, 1 si `meet(l)` croise les semaines du vœu |
| h11 | par ressource et jour, **maximum sur les semaines** de `1 + (total - plafond) / 60`, les leçons de la semaine étant celles où la ressource est présente |
| h12 | paires de leçons voisines **dans une semaine** en faute dans au moins une semaine, comptées une fois par ressource |
| s01, s04, s09 | **somme sur les semaines** du décompte de la journée de cette semaine (feuilles présentes) |
| s02 | paires du même enseignement et du même jour, × nombre de semaines où elles se rencontrent |
| s03 | `cmParRang` faux : couple en faute × nombre de semaines communes. Vrai : pour chaque couple (enseignement CM, autre enseignement du même cours) ayant **au moins un** groupe en commun, compté **une fois** quel que soit le nombre de groupes, **toutes** les réunions de chacun triées par (semaine, jour, début) ; 1 par rang `i` présent des deux côtés où la `i`-ième autre commence **strictement avant** la `i`-ième du CM |
| s05, s06 | par créneau occupé et vœu : nombre de semaines de `meet(l)` où le vœu vaut |
| s07, s08, s10 | décompte de la leçon × `|meet(l)|` |
| `P` | somme, sur les leçons, du maximum par créneau recevable (régime et longueur, jours fermés non retirés) du nombre de couples (vœu `PREFERE`, semaine de la leçon) touchés |
| `m01_missing` (**moyen**) | par ligne de `volumes` : `max(0, minutes - Σ |meet(l)| × dur(l))` en heures arrondies au supérieur ; un dépassement ne coûte rien |
| `o01_avoidable`, `overcapacity` | une salle est libre si aucune leçon qui s'y trouve ne rencontre `l` ; une ligne de dépassement par leçon |

Un `joursFermes` hors de 1..W ou 1..6, une semaine en double, un masque vide, une feuille inconnue : entrée invalide (code 2). `contraintesDeclarees` avec `calendrier` : **refus clair** en v1.3. `expected_feasibility` et la tension `rho` gardent leur sens, semaine par semaine (la plus chargée).

Relations attendues : (a) toutes les leçons de 1 à W, aucun jour fermé, `cmParRang` faux, sans volume : **mêmes violations dures qu'en v1.2 et `C = W × C(v1.2)`** ; (b) à leçons fixées, retirer une semaine d'un masque n'ajoute jamais de violation dure, si les trajets sont plus courts qu'un créneau (§ 3.2) **et si la ressource n'a pas de chevauchement** (contre-exemple de CX-15 : retirer la séance du milieu de trois qui se chevauchent rend voisines les deux autres) ;
(c) deux leçons de masques disjoints n'entrent jamais en conflit, quelle que soit la ressource ; (d) un moteur qui ignore `calendrier` doit le refuser, jamais le taire.

### 3.8 Épinglées, fautes héritées et planning partiel (v1.4)

Plan validé par le chef le 4 déc. (`docs/conception/moteur-planification/mot-14-integration-noyau.md`, branche `etude/mot-14-integration-noyau`, question 4). **Sans épinglée fautive et avec une solution complète, tout vaut exactement v1.3.**

Entrée, en plus de v1.3 : `type` accepte `occupation` (traité comme un non-CM partout, s03 compris) ; `typeSalleRequis` absent vaut nul, `equipementsRequis` absent vaut vide. Une épinglée dont la salle n'est pas dans `salles` est placée **sans salle** : la solution rend `room_id` nul, ce n'est pas un c02. Une épinglée dont le créneau est inconnu reste une entrée refusée.

Une occurrence de règle dure est **héritée** si toutes les leçons qu'elle met en cause sont épinglées ; sinon elle est **nouvelle**. Leçons mises en cause :

| Règle | Leçons mises en cause |
|---|---|
| h01, h02, h03, `JAMAIS_*` | les deux leçons de la paire |
| h04 à h10, `d_plage` | la leçon |
| h11 | toutes les leçons de la ressource ce jour-là (avec calendrier : de la semaine retenue ; à égalité de maximum, héritée seulement si toutes les semaines au maximum le sont) |
| h12 | les deux voisines (avec calendrier : héritée si la paire est épinglée) |
| `d_plafond`, `d_repartition` | toutes les leçons du paquet qui entrent dans le décompte en faute |
| `EN_MEME_TEMPS` | la leçon sans vis-à-vis, si chaque libre **placée** du côté opposé est à l'heure (jour, début) d'une épinglée du côté de cette leçon, au plus une libre par heure (Q39, 4 déc.) ; sinon l'occurrence est nouvelle (libre placée ailleurs, ou deux libres à la même heure). Une libre non placée est comptée par c01, elle ne la rend pas nouvelle. Le choix de l'heure servie n'est pas jugé |

Le partage ne change pas les totaux : nouvelles + héritées = décompte de v1.3, code par code. Une leçon à placer ajoutée à une journée déjà au-dessus du plafond rend l'occurrence h11 **nouvelle**.

**Faisable** : aucun c01, aucun c02, aucune faute dure **nouvelle**. `hard_violations` garde les totaux ; `inherited_violations` (facultatif) donne la part héritée par code. Les niveaux moyen et souple, et `C`, sont inchangés.

**Partiel** : c01 ≥ 1, c02 nul, aucune faute dure nouvelle sur les leçons placées, toutes les épinglées placées, chaque paquet `EN_MEME_TEMPS` dur placé en entier ou pas du tout (épinglées mises à part). Statut `unknown`, jamais `feasible` ; `n_unplaced` (facultatif) = nombre de c01. `n_unplaced` est rapporté, il ne départage pas.

**Comparer deux partiels** (chef, 4 déc., Q37) : (1) part placée de la feuille la moins bien servie, la plus haute gagne (D4) ; (2) part placée au total (D3) ; (3) `C` sur les leçons placées, le plus bas gagne. Parts en minutes, comparées en **fractions exactes**, jamais en flottants.

Pour un partiel valide, `C` suit la formule du § 3.5 sur les seules leçons placées, y compris pour la constante `P` (avec le calcul daté du § 3.7 si le calendrier est fourni). Le rapport du vérificateur donne ce coût dans `objective_placed` et rend `objective` nul. La clé `objective_placed` figure uniquement dans les rapports des partiels valides.
Minutes d'une leçon `d(l)`, les mêmes qu'elle soit placée ou non : la plus petite valeur de `end - start` (§ 3) parmi les créneaux de son régime (tous si nul) qui acceptent sa longueur (suivant exigé si `longueur = 2`), vœux et salles ignorés ; si aucun ne convient, `longueur` × la plus petite valeur de `fin - debut` de la grille.
D3 = somme des `d(l)` placées / somme des `d(l)`. D4 = le minimum, sur les feuilles qui ont au moins une leçon, de la même part limitée aux leçons dont `leaves(l)` contient la feuille (un CM compte dans chacune) ; sans feuille, D4 = D3. Épinglées comprises. Champ facultatif `placed_share` = `{"total": [placées, total], "worst_leaf": [placées, total]}`, en minutes, non simplifiées ; à part égale, la feuille de plus petit identifiant.

## 4. Gap, formule unique

`Gap = |S - B| / max(|S|, ε) × 100`, avec `ε = 1e-9`, S = `objective`, B = **meilleure borne inférieure connue** de
l'instance et du profil (toutes méthodes réunies). S = 0 : gap 0 (C ≥ 0 le prouve). Sans borne : `gap_unified = null`,
jamais 0. Le gap natif est rapporté à part. Le solveur de Planner ne produit pas de borne : la sienne vient d'un oracle.

## 5. Statuts d'un `run_record`

- `optimal` : faisable, vérifié, optimalité **prouvée** par le solveur lui-même.
- `feasible` : solution vérifiée sans violation, sans preuve d'optimalité.
- `infeasible` : infaisabilité **prouvée** par le solveur.
- `timeout` : tué de l'extérieur sans solution faisable.
- `error` : plantage, refus, HTTP 4xx ou 5xx.
- `unknown` : terminé sans solution faisable ni preuve.

Le statut vient du **vérificateur**, jamais de l'annonce ; l'annonce va dans `status_claimed`. Un `status_claimed` faisable
avec une violation dure, c01 ou c02 est **INVALIDE** (`invalid = true`).

## 6. Glossaire

- **P50, P95** : quantiles par interpolation linéaire. **PAR10** : le temps, ou 10 fois la limite si `timeout`, `unknown`,
  `error` ou `invalid` sur une instance faisable.
- **Moyenne géométrique décalée** : `exp(mean(ln(t + 1))) - 1`, en secondes. **IC** : bootstrap par percentiles,
  10 000 tirages, graine 20261202, 95 %.
- **Tension** : `rho_rooms`, `rho_teachers`, `rho_groups` = créneaux demandés / créneaux offerts par nature ; `rho` = le
  plus grand des trois.
- `rho_teachers` (v1.1) : les indisponibilités distinctes sont retranchées des créneaux offerts. `d_ensemble` : couples orientés a-b distincts ;
  `c02` : une occurrence par référence inconnue et par leçon absente ou en double.
- **n** (taille) : `n_lessons × n_slots × n_rooms`. **Densité** : `nnz / (n_vars × n_cons)` du modèle MILP `core`.
- **Profil de complexité** : calculé par l'adaptateur HiGHS sans résoudre ; la même valeur pour tous les solveurs d'une instance.
- **`t_first`** : première solution vérifiée faisable (nul sinon). **`t_best`** : dernière amélioration. **`t_total`** :
  jusqu'au résultat exploitable, arrêt compris.
- Temps limite imposé **de l'extérieur** (sous-processus tué, ou `DELETE` puis conteneur tué).

## 7. Interfaces

```text
bench.generator : generate(spec: dict) -> instance.v1
  python -m bench.generator --spec S1-easy --seed 1 --out f.json
bench.verifier : verify(instance, solution) -> report
  python -m bench.verifier instance.json solution.json
bench.adapters.<name> : solve(instance, time_limit, threads, seed, profile="core", warm_start=None) -> (run_record, solution)
  python -m bench.adapters.<name> instance.json --time-limit 30 --threads 1 --seed 1 --profile core
report = {feasible, complete, hard{code:int}, medium{code:int}, soft{code:int}, hard_total, medium_total, objective, objective_placed?, preferred_max,
          overcapacity[], avoidable:int, overcapacity_mismatch:bool}   # les trois derniers : v1.2
```

`solution.v1` : `{schema_version, instance_hash, solver, assignments: [{lesson_id, slot_id|null, room_id|null}]}`.
Codes de sortie : 0 succès, 1 échec métier (solution non faisable), 2 entrée invalide. Pas d'écriture hors du dossier demandé.

## 8. Immutabilité

`results/raw/<campaign>.jsonl` : ajout seul, un `run_record.v1` par ligne, `run_id` unique. Rien n'est modifié ni supprimé.
Les agrégats sont régénérés par script dans `results/summary.json` (`schemas/summary.v1.json`).
Graines : 1 à 99 pour la **calibration**, 1 000 et plus pour le **verdict**.

## 9. Historique

- **v1.0** (2 déc. 2026, R0).
- **v1.1** (2 déc. 2026, R1) : types des identifiants, sens de `groupes`, départage des tris, réponses aux questions de CX-01 à CX-03. Vérificateur confronté
  au score natif de l'image corrigée : 100 cas sur 100 sans écart, sur les 20 règles.
- **v1.2** (3 déc. 2026) : marge de capacité (`tolerance`, `hard_cap`, `s10_overcapacity`, `overcapacity`, `o01_avoidable`), demandée par le chef ; pentes et valeurs par défaut validées le jour même. Sans marge, rien ne change.
- **v1.3** (3 déc. 2026) : calendrier (§ 3.7), plan validé par le chef. Champs facultatifs ; sans eux, rien ne change. Code : CX-15, reçue le 3 déc. ; relation (b) et `cmParRang` précisés à cette recette.
