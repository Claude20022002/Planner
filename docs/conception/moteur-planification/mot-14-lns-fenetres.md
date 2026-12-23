# MOT-14 · P3 : LNS par fenêtres F2 et F4

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, optimisation du noyau, piste P3 |
| Branche | `feat/mot-14-lns-fenetres` (depuis `origin/feat/mot-14-portefeuille`, `edbe9ff4`) |
| Rédigé par | session Claude Code (Claude Opus 5.5), le 23 déc. 2026 |
| Taille | M, sans migration ; réglage à `non` par défaut, donc aucun changement en production avant l'activation par le chef |
| **Validé** | piste visée avec l'étude par Claude20022002 le 2026-12-23 (questions 1, 5, 8 et 10) ; questions A à D de cette fiche tranchées par le chef le 23 déc. ; précisions 1 à 9 **visées par le chef le 23 déc.** (« Visée, coder ») ; précision 10 **visée par le coordinateur le 23 déc. à 12 h 22** (`decisions.md`, `bd33ce20`) |

Cette fiche renvoie à l'étude [`mot-14-optimisation-noyau.md`](mot-14-optimisation-noyau.md) (branche `etude/mot-14-optimisation-noyau`), § 4.2, 5, 7, 8, 9.4 et 10, et à [`PLAN-LNS.md`](../../recherche/PLAN-LNS.md) (branche `etude/mot-14-recherche`), étapes E4 à E6 réduites à F2 et F4 (question 10). La méthode est celle de R5 § 2. La fiche ne reprend que ce qui guide le code, et les précisions de mise en œuvre.

## Questions tranchées le 23 déc.

| | Question | Réponse du chef |
|---|---|---|
| A | Base de la branche | `origin/feat/mot-14-portefeuille` (P1) : P1 et P3 touchent `Calcul` et `MoteurNoyau`. La LNS tourne dans chaque recherche du portefeuille. La PR de P3 se fusionne après #618. |
| B | Quand tourne la LNS | **phases alternées** : après 2 cycles du recuit global sans gain, une phase LNS d'autant de coups qu'un cycle, puis retour au recuit global, jusqu'au budget ou à l'arrêt sans progrès de 20 s |
| C | Budget d'une fenêtre | **en coups seulement** : $\max(50k,\ 20\,000)$ coups ($20\,000 \approx 20$ ms à 1 M coups/s), rejouable à graine égale ; recalibré au § 9.4 (1) : **5 000 coups** depuis le calibrage du 23 déc. (`calibrage.json`, `3ad84f5a` ; retouche au visa du coordinateur) |
| D | Avec un calendrier du supérieur | **chemin d'aujourd'hui** : `SOLVER_LNS` est ignoré quand le problème porte un calendrier |

## Ce qui change

- **`Fenetres`** (nouvelle classe) construit une fenêtre de type F2 ou F4 autour d'une **leçon de départ**, puis la tronque à $k$ séances par pénalité. Elle rend une `Fenetre` (classe existante, E1 à E3), qui exclut déjà les épinglées.
- **`Lns`** (nouvelle classe) tient la boucle : tirage du type et de la leçon de départ, taille adaptative de 8 à 64, recuit restreint, acceptation ou reprise du témoin de fenêtre. Elle tient aussi l'alternance avec le recuit global (réponse B).
- **`Recuit`** reçoit une **limite de coups locale** et une **limite de cycles sans gain**. `ameliorer()` sans argument garde exactement le chemin d'aujourd'hui (aucune limite).
- **`Voisinages.penalite`** devient une méthode statique du paquet, `penalite(Etat, int)`, pour servir à la troncature. Son calcul ne change pas.
- **`Calcul`** : `lancer(…, recherches, lns)`. Dans `rechercher`, la seule ligne qui lance le recuit FILTRE devient « recuit seul, ou alternance si `lns` et sans calendrier ». **Le bloc G1** (relecture du témoin sur un état neuf, `Controle`, comparaison des niveaux) **n'est pas modifié**. Les signatures d'aujourd'hui restent et passent `lns = false`.
- **`Portefeuille`** transmet `lns` à chaque recherche.
- **`MoteurNoyau`** lit `solver.noyau.lns` (variable `SOLVER_LNS`, défaut **`non`**).
- **Configuration** : `application.properties`, `docker-compose.yml`, `.env.docker.example`, `DEPLOIEMENT.md` et la liste des variables (annexe A), comme pour `SOLVER_RECHERCHES`.
- **Ce qui ne change pas** : `Controle`, G1, G2 (`ControleNoyau.verifierDur`), la construction, la passe de marge, le budget, l'arrêt sans progrès de 20 s, le relais, et tout le chemin à `lns = non`.

## Précisions de mise en œuvre (visa demandé)

1. **F2, cours.** Autour de la leçon de départ $l$ : l'ensemble $E$ des enseignements est celui de $l$, plus ceux des leçons liées par `ordreCm` (relation CM/TD du même cours, `LeconsN1`) à une leçon de l'enseignement de $l$. F2 = toutes les leçons non épinglées dont l'enseignement est dans $E$, soit « CM et TD de tous ses groupes » (R5 § 2). Termes visés : `JOUR` et `CM` (s02, s03).
2. **F4, classe de salles × demi-journée.** Une classe de salles regroupe les salles de **même type et même capacité nominale** (R1 § 2). La demi-journée d'un créneau est le couple (jour, matin ou après-midi), le matin étant un **début avant 13 h 00** (780 min ; la grille N1 est en minutes depuis minuit). F4 = les leçons non épinglées posées dans une salle de la classe de la salle de $l$, à un créneau de la même demi-journée que $l$. Si $l$ n'a pas de salle (à distance), la fenêtre est F2. Termes visés : `TAILLE` et `SURPLUS` (s07, s08, s10).
3. **Troncature.** Si la fenêtre naturelle dépasse $k$, on garde les $k$ leçons à la plus forte `penalite`, à égalité par indice croissant (déterministe). La leçon de départ n'a pas de place réservée.
4. **Tirage** (E5 réduit). Le type est tiré avec une probabilité proportionnelle à la part de ses termes dans le coût courant (`Etat.score` et `poids`) ; si les deux parts sont nulles, à pile ou face. La leçon de départ est la plus pénalisée de trois leçons mobiles tirées au hasard. Tout tirage passe par `Execution.hasard` : une exécution est rejouable à graine et coups égaux.
5. **Taille** (E6). Départ à $k = 16$. Après 10 fenêtres sans gain : $k \leftarrow \min(\lfloor 1{,}5k \rfloor, 64)$ et le compteur repart de 0 ; après un gain : $k \leftarrow \max(\lfloor k / 1{,}5 \rfloor, 8)$. Un **gain** est un témoin strictement meilleur (niveau moyen, puis coût) que l'état au début de la fenêtre.
6. **Reconstruction et acceptation** (E6). Recuit FILTRE restreint à la fenêtre (`Recuit(…, fenetre)`, déjà dans le produit), parti de l'état courant, avec la limite de coups de la réponse C. À la fin : on **garde l'état courant** s'il vaut au moins le **témoin de fenêtre** (`TemoinFenetre`, meilleur état vu dans la fenêtre, jamais pire que le départ) : niveau moyen plus bas, ou égal avec un coût **inférieur ou égal**. L'égalité traverse les plateaux : sans amélioration, le témoin est l'état de départ. Sinon on **reprend le témoin**. *Correction du 23 déc., acceptée par le chef : la version visée comparait l'état final au départ, et perdait un témoin strictement meilleur trouvé au milieu de la fenêtre.* Le niveau dur reste nul : le recuit n'accepte rien d'autre. Le meilleur global reste tenu par `Execution.conserver`.
7. **Alternance** (réponse B). Le recuit global s'arrête au bout du cycle où il a compté 2 cycles de suite sans améliorer le meilleur global, juste après sa reprise du meilleur : la LNS part donc du meilleur témoin. Une phase LNS dure un cycle de coups ($\max(5\,000,\ 250\,n)$), fenêtres entières (la dernière fenêtre est tronquée à ce qui reste). Le même objet `Recuit` global reprend ensuite, température remise à l'initiale.
8. **Réglage.** `SOLVER_LNS` vaut `oui` ou `non` (casse ignorée) ; toute autre valeur fait échouer le démarrage du solveur avec un message clair, comme `SOLVER_RECHERCHES=0`. Le journal du calcul dit « LNS : oui » ou « non ».
9. **Test déterministe.** Les tests passent par la surcharge interne à budget de coups (P1, précision 6). À coups et graine égaux, deux lancements avec LNS rendent le même témoin.
10. **Réglage interne pour le banc** (ajoutée pendant le code ; choix réversible à l'intérieur du module, **visée par le coordinateur le 23 déc.**). Le calibrage et les ablations du § 9.4 (F2 seul, F4 seul ; taille de départ ; budget minimal d'une fenêtre) demandent de faire varier ces valeurs sans les exposer au produit. `Lns.Reglage` (types permis, taille de départ de 8 à 64, budget minimal en coups) est un record interne au paquet ; `Lns.alterner(execution)` prend `Reglage.DEFAUT` (F2 et F4, 16, 5 000 depuis le calibrage ; 20 000 avant), seul chemin que connaît le produit. Le banc (`NoyauBanc`, même paquet) l'appelle avec un autre réglage. En F4 seul, une leçon de départ sans salle donne une fenêtre F2 (précision 2).

## Tests (étude § 8, `PLAN-LNS.md` E4 et E6)

`FenetresTest`, sur un petit problème N1 écrit à la main (`src/test/resources/n1/lns-fenetres.n1`) :
- contenu exact de F2 (enseignement et CM/TD liés) et de F4 (classe et demi-journée) ;
- taille au plus $k$, troncature par pénalité ;
- aucune épinglée dans une fenêtre.

`LnsTest` :
- après chaque fenêtre, aucune épinglée ni aucune leçon hors fenêtre déplacée ; score incrémental égal au score recompté par `Controle` à chaque coup (`--check 1`, par l'intervalle de contrôle d'`Execution`) ;
- `lns = non` : témoin identique au chemin d'aujourd'hui, sur les problèmes fictifs de `src/test/resources/n1` ; avec un calendrier, `lns = oui` identique à `lns = non` ;
- `lns = oui` : témoin valide (G1 passe) et identique d'un lancement à l'autre ;
- règles de taille et d'acceptation.

Mutants à tuer : troncature par ordre d'entrée au lieu de la pénalité ; acceptation stricte ($C' < C$) ; borne 64 dépassée ; niveau moyen ignoré. Puis `mvn verify` complet, Maven 3.9 dans Docker (`maven:3.9-eclipse-temurin-21`).

## Mesure et activation

- Branche de mesure `etude/mot-14-p3-mesure` = banc de M0 + P3 (question 16) : l'adaptateur du noyau transmet `SOLVER_LNS`, et une tâche décrit l'outil et le protocole du § 9.4 (calibrage sur les graines 1 à 99 ; grille de développement, privé 300, 800 et 2 000, ITC-2007 impaires ; ablations F2 seul et F4 seul ; confirmation sur 501 à 503). Numéro de tâche proposé au coordinateur.
- Critère (question 8, R5 § 4) : médiane appariée ≤ 0,95, Wilcoxon p < 0,01, aucune perte de faisabilité, les sept critères d'E6. Un planning annoncé faisable et invalide arrête la campagne (« NON FIABLE »).
- Mesures sur le serveur seulement, lancées par le chef. **L'activation (`SOLVER_LNS=oui`) est une décision du chef.**
- Retour arrière : `SOLVER_LNS=non`, puis recréer le seul conteneur du solveur.

## Fichiers

| Fichier | Créé / modifié | Taille visée |
|---|---|---|
| `solver/…/noyau/Fenetres.java` | créé | ≈ 140 lignes |
| `solver/…/noyau/Lns.java` | créé | ≈ 140 lignes |
| `solver/…/noyau/Recuit.java` | modifié | 145 → ≈ 165 lignes |
| `solver/…/noyau/Voisinages.java` | modifié (`penalite` statique) | ± 5 lignes |
| `solver/…/noyau/Calcul.java`, `Portefeuille.java` | modifiés | + 15 lignes |
| `solver/…/moteur/MoteurNoyau.java` | modifié | + 15 lignes |
| configuration et `DEPLOIEMENT.md` | modifiés | quelques lignes |
| `solver/src/test/java/…/noyau/FenetresTest.java`, `LnsTest.java`, ressource N1 | créés | ≈ 250 lignes en tout |

`…` = `src/main/java/ma/hestim/solver`. Tous les fichiers restent sous 300 lignes.
