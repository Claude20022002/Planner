# Relecture de CX-22 et CX-22b (noyau, E1) · Claude n° 2

4 déc. 2026, tâche T1 du coordinateur (messages de 10 h 39 et 11 h 32). Lecture seule de `etude/mot-14-epinglees` à `8fc73067` : CX-22 (`e1e9f9d2` à `f85064b6`, fiche `2026-12-04-etude-mot-14-epinglees-3.md`), CX-22b (`659a4f55`, `89662dcd`). Juges : contrat v1.4 § 3.8 (à `891925b6`), R10b § 4, modèle. Aucun calcul lancé. Étiquettes : *démontré* (raisonnement sur le code lu), *lu*, *supposé*.

**Verdict.** Aucun écart de justesse. Une faille d'épreuve (point 3 : le critère $C$ n'a pas d'oracle) et deux réserves de débit (point 4), à mesurer avant de lancer E1. L'équivalence du mutant de Q33 est acceptée, sous une condition.

## 1. Q39 dans le noyau (`HeritagePaquet.java:76-95`)

- *Démontré*. Pour un côté, la condition `servent` (l. 82-85) dit : à chaque instant, au plus une libre en face, et une libre seulement là où ce côté a une épinglée. C'est exactement `libres_servent` du vérificateur (`declared.py`, `en_meme_temps`) et la ligne `EN_MEME_TEMPS` du contrat § 3.8.
- `grille.temps` regroupe les créneaux par (jour, début) (`Grille.java:44-56`), comme `(p.day, p.start)` du vérificateur, même entre régimes.
- Seules les épinglées sans vis-à-vis sont héritées (l. 89) ; une libre sans vis-à-vis reste nouvelle.
- Le mode daté ne change rien : le vérificateur ne compte pas `EN_MEME_TEMPS` par semaine (`calendar.py`).
- Le mutant « sans la limite d'une libre par heure » est tué par `test_q39_deux_libres_a_la_meme_heure_rendent_la_faute_nouvelle` (`659a4f55`) : cas, verdict et audit des héritées concordent.
- La logique est donc juste. Je ne trouve aucun cas qui la mette en défaut. Il reste un cas permis par la règle et sans épreuve.
  - **Test proposé** : côté a, $x$ (lundi 8 h) et $y$ (jeudi 8 h) épinglées ; côté b, $u$ épinglée lundi 8 h et $z$ libre lundi 8 h. $z$ « sert » une heure que $u$ sert déjà. La règle rend la faute de $y$ **héritée** : c'est la faiblesse admise à Q39, l'heure servie n'est pas jugée. Noyau et vérificateur doivent dire « héritée » tous les deux.
  - **Mutant** : `fixes[cote][i] > fixes[oppose][i]` à la place de `fixes[cote][i] > 0` (l. 84), qui exigerait une heure épinglée encore sans vis-à-vis.

## 2. Q33 : mutant `dur()` → `durConstruction()` après normalisation

**Équivalent : accepté** (*démontré*), sous la condition ci-dessous.

- `durConstruction() = dur() + correctionConstruction` (`Etat.java:231-233`). Chaque paquet `EN_MEME_TEMPS` dur y remplace ses fautes nouvelles $\nu_P$ par un excédent $e_P$ (`HeritagePaquet.java:86-94` avec épinglées ; `PaquetActif.excesAttentes`, l. 104-106, sans épinglée). Donc $\text{durConstruction}-\text{dur}=\sum_P(e_P-\nu_P)$.
- Après `sansMoities` (`MeilleurPartiel.java:72-92`), les libres de chaque paquet sont toutes placées ou toutes absentes.
  - **Toutes placées** : les manquantes sont nulles, donc $e_P$ est le nombre d'instants « en attente ». Un instant compté porte une faute nouvelle (une libre sans vis-à-vis, ou une épinglée quand `servent` est faux) ; toute faute nouvelle se trouve à un instant compté. D'où $e_P>0\iff\nu_P>0$. Sans épinglée, même raisonnement avec `sansPartenaire` (instants sans partenaire, `PaquetActif.java:84-95`).
  - **Toutes absentes** : aucune libre n'est placée en face, donc `servent` est vrai et aucun instant n'est compté : $e_P=0$. Toutes les fautes viennent d'épinglées et sont héritées : $\nu_P=0$.
- Les valeurs diffèrent ($e_P$ compte des instants, $\nu_P$ des leçons), mais `conserver` (l. 61) ne teste que `dur() != 0` : le verdict est le même.
- **Condition** : l'équivalence repose sur l'invariant de normalisation, qui seul le rend vrai. Il faut garder `test_paquets_recouvrants_retires_avant_de_mesurer` et `test_retrait_peut_creer_un_trajet_nouveau`, et noter dans la recette que l'équivalence en dépend.
  - **Mutant voisin, déjà tué** (*démontré*, à la main) : `sansMoities` sans la boucle `do … while` (une seule passe). Dans `test_paquets_recouvrants_retires_avant_de_mesurer`, P1 ($a,b$ | $c$) est vu avant P2 ($a$ | $d$, $d$ absente). P2 retire $a$, et seul un second passage retire $b$ et $c$. En une seule passe, $b$ et $c$ restent, une moitié sans faute d'ensemble, et ce partiel l'emporte : le test échoue.

## 3. D4, D3 puis $C$ (`MeilleurPartiel.java`) contre `placed_share.py`

- **Conforme** (*lu*) :
  - $d(\ell)$ : même minimum par régime et longueur, avec le même repli (`dureeNominale`, l. 46-57 ; `parts_placees`, l. 12-25). Un régime absent de la grille passe au repli des deux côtés (`export.py:122`).
  - **Feuilles** : `feuilles`, ou `groupesDirects` à défaut (`export.py:23`, `feuilles_de`). Elles sont triées avant les enseignants (`export.py:166-168`), ce qui justifie le `break` des l. 35 et 115. Un CM compte dans chacune de ses feuilles. Épinglées comprises.
  - **Fractions exactes** : produits croisés, `BigInteger` au-delà de $2^{31}$.
  - **D3** est comparé par le seul numérateur, le dénominateur étant commun.
- **Écart d'épreuve** : $C$ n'a pas d'oracle.
  - Le vérificateur rend `objective = None` pour une solution non faisable (`verifier/__init__.py:66`) : le troisième critère n'est donc éprouvé contre aucun juge.
  - Le noyau calcule $C$ sur les placées, avec la constante $P$ limitée aux placées (l. 127 : il retire `meilleurSouhait` des absentes). C'est la définition de R10b § 4 (« $C$ sur $P$ »). Le contrat dit « `C` sur les leçons placées » sans dire ce que devient la constante.
  - **Cas qui les sépare** : deux partiels de mêmes D4 et D3, l'un plaçant $u$ (une préférence possible, non satisfaite), l'autre $v$ (aucune possible). Avec $P$ sur les placées, le second gagne ; avec $P$ sur toutes les leçons, il y a égalité.
  - **Proposition** :
    - écrire au contrat « $P$ limité aux leçons placées » ;
    - ajouter au rapport du vérificateur un champ facultatif `objective_placed` pour un partiel ;
    - **test** : $C$ du noyau égal à `objective_placed` sur les partiels de `test_ordre_comme_le_verificateur` ;
    - **mutant** : `coutPlace = candidat.cout()` (constante non retirée).

## 4. Arrêt (`Execution.java`, `Construction.java`)

- **Conforme à la mission** (*lu*) :
  - le drapeau est lu dans `continuer()` ;
  - le délai part de `depart`, posé après la lecture des données (l. 36) ;
  - `noterProgres()` n'est appelé que sur une amélioration stricte (`conserver`, l. 75-84 ; partiel conservé, `Construction.java:96`) ;
  - par défaut, le délai vaut `Long.MAX_VALUE` (conversion de l'infini) et le comportement est celui d'avant ;
  - aucun chemin ne lève « Aucun partiel valide » : dès qu'il y a des paquets ou que le délai est suivi, un partiel fait des seules épinglées est conservé avant la construction (l. 55-56).
- **Réserve 1** (*supposé*, non mesuré) : avec `--stop-file`, `Files.exists` est appelé **à chaque coup** du recuit (`Recuit.java:36`). Les mesures de débit (point d'arrêt −5 %) ont été prises sans fichier d'arrêt.
  - **Proposition** : refaire une mesure avec `--stop-file` vers un fichier absent (privé 800, 3 000 000 coups). Si la perte dépasse 5 %, ne lire le fichier que tous les `intervalle` coups.
- **Réserve 2** (*supposé*) : avec des paquets durs ou `--idle-seconds`, `conserverPartiel()` tourne à chaque pas de construction (l. 75). Il appelle `sansMoities`, qui rejoue tous les placements dès qu'il y a un retrait, puis `calculer`, en $O(\lvert L\rvert)$. Les mesures de débit sont faites sans épinglée.
  - **Proposition** : mesurer le temps de construction sur une instance à paquets `EN_MEME_TEMPS` durs, avec et sans `--idle-seconds`.

## 5. CX-22b : Q40 dans le noyau (`89662dcd`)

- **Conforme** (*lu*). Une séance à distance prend le campus −1 (`Etat.java:166`, `EtatCalendrier.java`).
  - Elle sort donc de l'agenda des voisines (h12 et s09, `Etat.java:181`) et du compte des campus (s01, `Journee.java:56`). C'est le filtre `situe()` du vérificateur, appliqué aux trois mêmes règles ; s07 reste compté.
  - Une salle **sans campus** a son propre indice ≥ 0, avec un trajet nul (`export.py:127`) : elle n'est pas confondue avec le distanciel.
  - `test_q40_topologie_des_seances` couvre six cas, en hebdomadaire et en daté, avec ajout puis retrait de la salle, chacun confronté au vérificateur. Il couvre aussi le contre-exemple A, M, B de R10 § 2.
- Rien à ajouter.

## Ce que le coordinateur peut trancher

1. Accepter le mutant de Q33 comme équivalent, sous la condition du point 2. Proposition : oui.
2. Écrire au contrat « $P$ limité aux leçons placées » et ajouter `objective_placed` au vérificateur (point 3). Proposition : oui, avant la validation d'E1. Le contrat est partagé : la décision revient au chef si tu le juges nécessaire.
3. Ajouter les deux mesures du point 4 à la recette d'E1 sur le serveur. Proposition : oui.

## Réponses du coordinateur (4 déc., 12 h 35)

1. Accepté : le mutant de Q33 est équivalent (`decisions.md`, `c7b286a4`).
2. `objective_placed` part chez Codex dans CX-23 (`bench/tasks/TASK-CX-23-objective-placed.md`, `f90a10ec`), après VIT-27 (a). Le chef a validé E1 vers midi, donc **avant** cet oracle : la proposition « avant la validation d'E1 » n'est pas suivie, et rien n'est à relire ici tant que CX-23 n'est pas livré (*lu*).
3. Accepté : les deux mesures de débit entrent dans la recette d'E1 sur le serveur.
