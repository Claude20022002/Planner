# Session du 2026-12-23 · MOT-14 (P3) · `feat/mot-14-lns-fenetres`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | MOT |
| Dossiers de travail | `..\travaux-planner\mot-14-lns-fenetres` (P3) et `..\travaux-planner\mot-14-p3-mesure` (banc) |
| Dernier commit | P3 : fiche commitée après `0b3ea6a2` ; banc : `2f1f35fe` (dont `e1a5c775` de Codex) |

## Objectif de la session

Coder P3, la recherche par grand voisinage (LNS) limitée aux fenêtres F2 (cours) et F4 (classe de salles × demi-journée), selon l'étude visée le 23 déc. (question 10). Préparer la branche de mesure du § 9.4.

## Plan

La fiche courte [mot-14-lns-fenetres.md](../conception/moteur-planification/mot-14-lns-fenetres.md). Elle renvoie à l'étude `mot-14-optimisation-noyau.md` (§ 4.2, 5, 8, 9.4 et 10 ; questions 1, 5, 8 et 10) et à `PLAN-LNS.md` (E4 à E6 réduites à F2 et F4).
- Questions A à D tranchées par le chef : partir de P1 ; phases alternées ; budget de fenêtre en coups seulement ; LNS ignorée avec un calendrier.
- Précisions 1 à 9 visées par le chef (« Visée, coder »). La précision 6 a été corrigée pendant le code, avec l'accord du chef : l'état final d'une fenêtre est comparé au témoin de fenêtre, et non à l'état de départ. Sinon, un témoin strictement meilleur trouvé au milieu de la fenêtre pouvait être perdu.
- La précision 10 a été ajoutée pendant le code : un réglage interne `Lns.Reglage` pour le calibrage et les ablations du banc. **Visa du coordinateur attendu.**

## Fait

**Branche `feat/mot-14-lns-fenetres`** (part de `origin/feat/mot-14-portefeuille`, `edbe9ff4`) :
- `7005cc08`, `f68fefc5`, `c55141c5` : la fiche courte, commitée seule, puis la correction de la précision 6, puis la précision 10.
- `a6c14ca8` (étape a, fenêtres) et `0b3ea6a2` (étapes b et c, boucle et raccordement) : le code et les tests.
  - `Fenetres` : F2 (enseignement de la leçon de départ et enseignements liés par CM/TD) et F4 (salles de même type et même capacité, demi-journée coupée à 13 h). La fenêtre est tronquée aux $k$ leçons les plus pénalisées, à égalité par indice. Les épinglées sont exclues.
  - `Lns` :
    - tirage du type au prorata de ses termes dans le coût (`JOUR` et `CM` contre `TAILLE` et `SURPLUS`) ;
    - leçon de départ : la plus pénalisée de trois ;
    - taille de 16, ×1,5 après 10 échecs (au plus 64), ÷1,5 après un gain (au moins 8) ;
    - budget de $\max(50k, 20\,000)$ coups par fenêtre ;
    - recuit FILTRE restreint ; état final gardé s'il vaut au moins le témoin de fenêtre, sinon témoin repris ;
    - alternance : une phase LNS d'un cycle de coups après 2 cycles du recuit global sans gain.
  - `Recuit.ameliorer(limite, cyclesSansGain)` ; `ameliorer()` garde le chemin d'avant. `TemoinFenetre.cout()`. `Voisinages.penalite(Etat, int)` statique, même calcul.
  - `Calcul.lancer(…, recherches, lns)` et `Portefeuille(…, lns)`. Le bloc G1 n'a pas changé : seule la ligne qui lance le recuit choisit entre le recuit seul et l'alternance (si `lns` et sans calendrier). `Controle` et `ControleNoyau` sont inchangés.
  - `MoteurNoyau` lit `solver.noyau.lns` (`SOLVER_LNS`, `non` par défaut, `oui` ou `non` seulement) et l'écrit au journal.
  - Configuration : `application.properties`, `docker-compose.yml`, `.env.docker.example`, `DEPLOIEMENT.md`, annexe A ; fichier du module (`MOT-moteur.md`).

**Branche de mesure `etude/mot-14-p3-mesure`** (banc de M0, `8940f8b1`, plus P3, qui contient P1 ; ne se fusionne pas) :
- `9c75ccdc` : fusion de P3 ; `8bbb9651` :
  - l'adaptateur du noyau transmet `SOLVER_RECHERCHES` et `SOLVER_LNS` (`solve(…, recherches=k, lns=True/False)`), avec trois tests ;
  - la tâche `bench/tasks/TASK-CX-36-p3-lns-fenetres.md` décrit l'outil à écrire : calibrage sur les graines 1 à 99, deux bras, grille, ablations F2 seul et F4 seul, verdict de la question 8, confirmation sur 501 à 503. Le numéro CX-36 est proposé ; le coordinateur le confirme.

## Vérifié

Sur ce poste, données fictives seulement, aucune mesure de performance.
- `FenetresTest` 9, `LnsTest` 21, `MoteurNoyauLnsTest` 7, `PortefeuilleTest` 11 : tous réussis.
  - Contenu exact de F2 et F4 sur un problème écrit à la main (`src/test/resources/n1/lns-fenetres.n1`).
  - Après chaque fenêtre, aucune épinglée ni leçon hors fenêtre déplacée, et l'état n'est jamais pire qu'au départ. Le contrôle complet tourne à chaque coup : un delta faux lèverait une exception.
  - `lns = non` donne le même témoin que la recherche d'avant ; avec un calendrier, `oui` donne le même témoin que `non`.
  - Avec la LNS, le témoin passe G1 et se rejoue à l'identique.
- Mutants, tous tués :
  - troncature par ordre d'entrée ;
  - demi-journée prise pour la journée ;
  - acceptation stricte ;
  - borne 64 dépassée ;
  - niveau moyen ignoré.
- **`mvn verify` complet**, avec Maven 3.9 dans Docker : **169 tests, 167 réussis, 2 échecs de durée**, poste à 97-100 % de processeur.
  - `ControleNoyauTest` (noyau sans LNS, 5 s de budget : la construction n'avait pas fini) : **relancé seul, 10 sur 10**.
  - `CollegeFictifTest` : 89 s, puis 52,9 s en relance, contre 31 s permis. Ce test lance **Timefold seul** (`SolverFactory`, `ContraintesEmploiDuTemps`) et n'exécute aucun fichier modifié par P3. La session de P1 avait vu le même effet de charge sur `DiagnosticMoteursTest`. **À confirmer par la CI**, sur une machine libre.
- Tests du banc sur la branche de mesure, noyau de P3 compilé en Java 17 : `bench/kernel/test_fenetres.py`, `test_mutations_fenetres.py` et `test_noyau.py`, **75 réussis**.
- Tests de l'adaptateur du banc (`bench/adapters/tests/test_planner_noyau.py`) : 12 réussis.
- Le poste était à 100 % de processeur pendant toute la session, à cause d'autres programmes. Les tests ont été lents, mais aucun ne mesure de temps.
- **Pas fait** : la mesure. Il faut d'abord l'outil de CX-36, puis le calibrage et la grille sur le serveur.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | La précision 10 (réglage interne `Lns.Reglage` pour le banc) convient-elle ? C'est un choix réversible à l'intérieur du module. | La garder ; au coordinateur de la viser. | ouverte (coordinateur) |
| 2 | Qui écrit l'outil de CX-36 ? | Codex, comme le prévoit l'étude pour CX-35 ; si CX-35 a déjà un rapport à deux bras du noyau, le reprendre. | ouverte |
| 3 | Le budget de R5, $50k$ coups, reste toujours sous le plancher de 20 000 (à $k = 64$, 3 200 coups) : seul le plancher compte. Faut-il le dire dans le calibrage ? | Oui : CX-36 essaie 5 000, 20 000 et 50 000 coups comme budget minimal. | proposée dans CX-36 |

## Suite de la session (11 h – 12 h) : CX-36 confié à Codex, relu, correctif de M0 fusionné

- Le chef a poussé les deux branches et ouvert la PR brouillon de P3 (base `feat/mot-14-portefeuille`).
- À sa demande, la mission CX-36 a été déposée dans `boites\codex\entree\2026-12-23-1055-cx-36-mesure-p3.md`. Codex l'a livrée à 11 h 18 : commit `e1a5c775` sur `etude/mot-14-p3-mesure` (local, non poussé). Son rapport est `boites\codex\sortie\2026-12-23-1118-cx-36-p3-rapport.md`.
- `2f1f35fe` (même branche, local) : fusion de `origin/etude/mot-14-m0` (`f71cc176`). La fausse alerte « adresse » de `verifier-sensible`, sur « Java 17.0… » dans la fiche du 3 déc., disparaît. `node scripts/verifier-sensible.mjs --tout` : aucune alerte sur 5 617 fichiers. Cela répond à la question 4 de Codex.

**Relecture de `e1a5c775`** (pour le coordinateur, qui rend le verdict) :
- **Périmètre tenu** : quatre fichiers (`NoyauBanc.java`, `p3.py`, `p3_rapport.py`, `test_p3.py`), aucun fichier de `solver/` ni `e6_rapport.py`. Tous font moins de 300 lignes, avec un commentaire de rôle. Pas de co-auteur.
- **`NoyauBanc`** :
  - sans `--lns`, le chemin est celui d'avant ;
  - avec `--lns`, il refait la boucle de `Noyau.main` avec `Lns.alterner(execution, reglage)` : même construction, même marge, même relecture finale du témoin ;
  - la sortie copie `Noyau.imprimer`, à la ligne `ACCEPTES` près, qui n'apparaît qu'avec `--stats` ;
  - les types inconnus et les budgets invalides sont refusés.
- **`p3.py`** :
  - graines vérifiées par jeu : 1 à 99 au calibrage, 201 à 203 en développement, 501 à 503 seulement pour `verdict-p3` avec `--accord-chef` et un développement favorable sur la même image, la même révision et le même réglage ;
  - `calibrage.json` doit être commité avant la grille ;
  - les constantes de `Lns` doivent être égales au réglage retenu avant de construire l'image ;
  - l'ordre des bras alterne ;
  - le cœur est réservé (`taskset` et `BENCH_CPUSET`), l'arbre doit être propre hors recette ;
  - un « NON FIABLE » ou une exécution invalide arrête toutes les parties (arrêt partagé).
- **`p3_rapport.py`** :
  - « NON FIABLE » sur une faute nouvelle, une référence inconnue, un résultat invalide ou un invalide annoncé faisable ;
  - la grille complète et la provenance sont vérifiées avant l'appariement ;
  - la médiane de $(C+1)/(C'+1)$ doit être ≤ 0,95 ; Wilcoxon bilatéral, p < 0,01 ; aucune perte de faisabilité ; les sept critères d'E6, avec un pic mémoire sous 640 Mio.
- **Tests** : `test_p3.py`, **16 sur 16**, relancé ici. Les 4 erreurs du premier essai venaient du dossier temporaire de pytest, créé par le compte du bac à sable de Codex ; avec `--basetemp` à part, tout passe.
- **Remarque 1, écart de ma consigne et non de Codex** : la question 8 visée ajoute « **aucune famille au-dessus de 1,02** ». Le § 9.4 de l'étude et ma consigne CX-36 ne l'ont pas repris, et l'outil ne le calcule pas. Proposition : l'ajouter au verdict de développement comme critère bloquant, avant la grille ; ce n'est pas utile au calibrage.
- **Remarque 2** : le calibrage et les ablations passent par `NoyauBanc`, sans arrêt sans progrès, sur les 60 s entières pour tous les bras. La comparaison reste juste, mais elle favorise un peu les réglages qui gagnent tard ; la grille de développement, faite par le service, garde l'arrêt de production. À garder en tête en lisant le calibrage.
- **Verdict proposé** : conforme. Le calibrage peut être lancé ; la remarque 1 est à trancher avant la grille de développement.
- **Questions 1 et 2 de Codex** : je propose d'accepter les graines 1 à 7 et les scénarios S1 à S3 faciles, privé 300 serré et 800 moyen ; c'est au chef de valider le protocole de calibrage.

## Suite de la session (après-midi) : critère de famille, protocole de calibrage validé

- **Branches** : `etude/mot-14-p3-mesure` poussée à `2f1f35fe`, `feat/mot-14-lns-fenetres` à `e8e9f69d` (`git ls-remote`). PR brouillon **#622**, base `feat/mot-14-portefeuille`.
- **CI** : le workflow `ci-cd.yml` ne tourne que pour les PR **vers `main`**. #622 n'aura donc aucune CI ; seule la PR #618 (`feat/mot-14-portefeuille` → `main`) en a une, verte, mais sans le code de P3. Les 2 échecs de durée de `mvn verify` restent à lever autrement (voir plus bas).
- **Remarque 1 tranchée par le chef : critère retenu.** La question 8 visée le 23 déc. exige « aucune famille au-dessus de 1,02 » pour P1 et P3 ; le § 9.4 l'avait omis. Commit `751825bf` sur `etude/mot-14-p3-mesure` (local, **non poussé**) :
  - `p3_rapport.py` : médiane appariée par famille (`bench.analysis.starts.family` : synthétiques, supérieur privé, réelles ITC-2007, comme CX-10), critère `familles` ≤ 1,02 dans le verdict de développement et de confirmation ; les médianes par famille sont écrites dans le rapport. Pas dans le calibrage ni les ablations.
  - `test_p3.py` : nouveau test (gain global, famille privée à 107/101 : seul le critère `familles` échoue, verdict « NON FAVORABLE ») ; **17 sur 17**.
  - `TASK-CX-36` : le critère est ajouté à la liste du point 5, avec son origine.
  - Ajouté **avant toute mesure** : aucun seuil n'est changé après une mesure.
- **Protocole de calibrage validé par le chef** : graines 1 à 7 ; S1, S2, S3 faciles, privé 300 serré, privé 800 moyen ; les 9 réglages (8/16/32 × 5 000/20 000/50 000 coups) ; 350 calculs à 60 s, environ 3 h sur deux cœurs.
- **Le chef laisse à la session coordinatrice** le verdict de relecture de CX-36 (proposé : conforme), le visa de la précision 10 (`Lns.Reglage`) et la confirmation du numéro CX-36.
- **Tests de durée** : le chef demande de relancer seuls `ControleNoyauTest` et `CollegeFictifTest` **à poste libre**. Relancés seuls à 12 h, après la poussée de `751825bf` et `5e99b388`, poste libre (processus `codex` et `java` des extensions au repos, conteneurs sous 3 %), `maven:3.9-eclipse-temurin-21`, révision `5e99b388` : **`ControleNoyauTest` 10 sur 10 (31,2 s)**, **`CollegeFictifTest` 1 sur 1 (20,5 s, pour 31 s permis)**. Les deux échecs du `mvn verify` étaient bien dus à la charge ; avec les 167 autres tests, la suite du solveur est complète.

## Clôture de la mission du coordinateur (12 h 22)

- Fiche de mission [`mot-14-p3-coordination.md`](../plan/missions/mot-14-p3-coordination.md), écrite à la demande du chef et transmise par lui au coordinateur.
- Réponse du coordinateur (`decisions.md` et `suivi.md`, `bd33ce20`, PR #557) : **CX-36 prêt** ; **précision 10 visée** ; questions 1 à 3 acceptées telles que proposées. La remarque 2 (calibrage sans arrêt sans progrès) est notée dans le verdict. Le § 9.4 de l'étude n'est pas retouché. Si le calibrage ne retient pas 16 / 20 000, la session de P3 retouche `Lns.Reglage.DEFAUT` puis la réunit dans le banc, au visa du coordinateur.
- `etude/mot-14-p3-mesure` est maintenant à `aae2d7eb` : le coordinateur y avait poussé son visa (`04133f1d`), puis l'a annulé sans `--force`. Le contenu est identique à `751825bf`, et le dossier local est à jour.
- Fiche de mission close et précision 10 marquée visée dans la conception (ce commit).

## Calibrage lancé sur le serveur (20 h 38)

- Le chef pensait l'avoir lancé ; à 20 h 33, aucune trace sur le serveur (ni `calibrage.json`, ni `cal-1`, charge à 0,08). **À sa demande, l'agent l'a lancé** (autorisation donnée pour cette campagne).
- Installation sur le modèle des mesures précédentes : dossier de travail détaché `~/planner-bench/mesure-p3` à `aae2d7eb` (arbre propre), JDK 21 de `~/planner-bench/jdk` (compilation en `--release 17`), Python 3.13 de `~/planner-bench/venv` (scipy 1.18.1 ; `requirements.lock` inchangé depuis `8dd199cb`), `BENCH_HOST_ID=serveur-1`.
- **Recette** sur le serveur (cœur 2, 20 calculs à 5 s) : code 0, rapport `CALIBRAGE`, arbre resté propre. Son réglage ne compte pas.
- **Campagne** : script `~/planner-bench/mesure-p3-calibrage.sh`, détaché (`setsid nohup`) ; partie 1 sur le cœur 2 (180 calculs), partie 2 sur le cœur 3 (170 calculs), `choom`, `nice -n 10`, arrêt partagé ; rapport `p3_rapport` enchaîné à la fin. Début 20 h 38, fin attendue vers 23 h 45. À 20 h 42 : 3 passages par partie, tous `resolu`.
- Fichiers : journal `~/planner-bench/etat/p3-calibrage.log` (« fin partie 1 code 0 », « fin partie 2 code 0 », « rapport code 0 »), passages dans `~/planner-bench/etat/p3-calibrage/cal-1` et `cal-2`, synthèse `~/planner-bench/etat/p3-calibrage/calibrage.json` ; voisins au départ dans `etat/voisins-p3-calibrage-avant.txt`.

## Résultat du calibrage (23 h 39) et retouche du réglage

- Fin à 23 h 39 : partie 1 code 0 (180 passages), partie 2 code 0 (170), rapport code 0, verdict `CALIBRAGE`. Contrôle des 350 passages : tous `resolu`, 0 faute nouvelle, 0 invalide, une révision (`aae2d7eb`), un hôte (`serveur-1`), 35 paires par bras.
- **Réglage retenu : 16 / 5 000.** Médianes appariées $(C'+1)/(C+1)$ contre le noyau seul : 16/5000 **0,983** ; 8/5000 et 32/5000 0,984 ; 32/20000 0,991 ; 16/20000 (l'ancien défaut), 16/50000, 8/20000, 8/50000 et 32/50000 **1,000**. Aucun ex æquo, aucune instance exclue.
- **Lecture** (sans seuil, le calibrage n'en a pas) : le gain est faible et l'écart entre les trois réglages à 5 000 coups (0,0014) est de l'ordre du bruit ; c'est surtout le budget court qui compte. Le calibrage porte sur des instances faciles ou moyennes et sans l'arrêt sans progrès (remarque 2), donc il ne prédit pas la grille ; mais il annonce que la médiane ≤ 0,95 exigée sur la grille sera difficile à atteindre.
- `calibrage.json` rapatrié à l'identique (SHA-256 `451ac185…` des deux côtés) et commité seul à la racine du banc : **`3ad84f5a`**.
- **Retouche** (question 3 de la mission, au visa du coordinateur) : `Lns.COUPS_MIN_FENETRE` 20 000 → **5 000**, test `leBudgetDUneFenetreEstEnCoups` mis à jour (ajout de `budget(120) = 6 000`), réponse C et précision 10 de la conception : **`6acf7575`**. `mvn test` du solveur : **169 sur 169** (3 min, poste libre). Réunie dans le banc : **`c559a4d9`** ; `p3.py` y lit bien (16, 5 000), `lire_reglage` accepte `calibrage.json` commité, `test_p3` 17 sur 17.
- **Avant la grille** : les instances impaires d'ITC-2007 ne sont sur le serveur qu'en `.json` converti (`~/planner-bench/instances/comp01.json` …) ; `p3.py` exige les sources `.ctt` ou `.ectt` (`--itc-dossier`). Il faut les télécharger sur le serveur, comme les paires d'E6c (`~/planner-bench/itc2007-paires`).

## Grille de développement et ablations lancées (24 déc., 0 h 18)

- **Visa du coordinateur** sur `6acf7575` : 24 déc., 0 h 09 (`decisions.md`, `c3dc50ad`), sans condition. **Accord du chef** pour la grille une fois le visa obtenu.
- **Sources ITC-2007 impaires** : celles que le chef avait téléchargées (`travaux-planner\instances-publiques\itc2007`, 11 fichiers `.ectt`, données publiques) copiées dans `~/planner-bench/itc2007-impaires` ; SHA-256 identiques des deux côtés.
- **Dossier de travail** `~/planner-bench/mesure-p3-grille`, détaché sur `c559a4d9`, arbre propre, `COUPS_MIN_FENETRE = 5_000`. **Image** `planner-solver:p3` construite depuis ce dossier : `sha256:5d8af1ca…` (0 h 15).
- **Recettes** sur le serveur (cœur 2, 5 s) : développement et ablations au code 0, arbre resté propre ; à graine égale, les bras « avant » et « après » donnent des coûts différents (48 et 45, 79 et 80) : la LNS agit bien dans le conteneur.
- **Campagne** : `~/planner-bench/mesure-p3-grille.sh`, détaché ; développement (160 calculs) en deux parties sur les cœurs 2 et 3, puis `verdict-dev.json`, puis ablations (320 calculs) en deux parties, puis `ablations.json`. Les ablations ne partent pas si le développement est « NON FIABLE » ou s'arrête. Écart à la commande de Codex : le développement est coupé en deux parties, comme le calibrage, pour diviser la durée par deux ; `p3_rapport` réunit les parties et vérifie que leurs manifestes sont identiques. Début 0 h 18 ; fin attendue vers 5 h. Journal `~/planner-bench/etat/p3-grille.log`, résultats dans `~/planner-bench/etat/p3-grille/`.
- **Le serveur a redémarré le 23 déc. à 23 h 47** (nouveau noyau Linux 6.1.0-59), après la fin du calibrage (23 h 39) : calibrage intact, production repartie saine (cinq conteneurs, site 200). Aucun redémarrage automatique n'est configuré, et aucun n'est en attente.
- **Données de HESTIM** : le chef les a signalées ; elles ne font pas partie du protocole de P3 (§ 9.4 : grille synthétique, privé 300/800/2 000, ITC-2007 impaires) et ne sont pas utilisées.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-14 P3 → code fait (PR brouillon #622), `SOLVER_LNS=non` par défaut. Outil de mesure CX-36 prêt avec le critère de famille ; protocole de calibrage validé ; calibrage à lancer sur le serveur.
- À reporter dans `decisions.md` (par le coordinateur) : les réponses A à D, les précisions 1 à 9 (visées par le chef), la correction de la précision 6, le critère de famille de la question 8 appliqué à P3 (chef, 23 déc.), la validation du protocole de calibrage (chef, 23 déc.), puis la précision 10 et le verdict de CX-36 quand le coordinateur les aura rendus.
- Chantier MOT : il reste les mesures de M0, P2, P1 et P3, puis l'étude courte de P10 (question 12).

## Reste à faire, dans l'ordre

1. Le chef pousse `etude/mot-14-p3-mesure` (`751825bf`) et cette fiche (`feat/mot-14-lns-fenetres`).
2. ~~Verdict de CX-36, précision 10, numéro~~ : faits par le coordinateur à 12 h 22 (CX-36 prêt).
3. ~~Calibrage~~ : fait (20 h 38 – 23 h 39), réglage 16 / 5 000, `calibrage.json` commité (`3ad84f5a`), réglage par défaut retouché (`6acf7575`) et réuni dans le banc (`c559a4d9`). Visa obtenu (0 h 09), sources et image prêtes ; **grille et ablations lancées le 24 déc. à 0 h 18**, fin vers 5 h : lire `verdict-dev.json` et `ablations.json`.
4. ~~Relancer seuls `ControleNoyauTest` et `CollegeFictifTest`~~ : fait, les deux passent.
5. Grille de développement et ablations (serveur, chef), verdict par `p3_rapport` ; puis confirmation sur 501 à 503 avec l'accord du chef ; activation de `SOLVER_LNS=oui` : décision du chef.
6. Pour tout le chantier : lancer M0 sur le serveur, mesurer le débit de P2, écrire l'outil de mesure de P1 (CX-35).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-p3-mesure" push origin etude/mot-14-p3-mesure
git -C "..\travaux-planner\mot-14-lns-fenetres" push origin feat/mot-14-lns-fenetres
```

Calibrage, sur le serveur, après `git pull` de `etude/mot-14-p3-mesure` ; `CPU1`, `CPU2`, `SORTIE` (nouveau dossier hors dépôt) à renseigner (rapport de Codex, `boites\codex\sortie\2026-12-23-1118-cx-36-p3-rapport.md`) :

```bash
mkdir -p "$SORTIE"
BENCH_CPUSET="$CPU1" taskset -c "$CPU1" python -m bench.runner.p3 calibrage --graines 1 2 3 4 5 6 7 --partie 1/2 --arret-partage "$SORTIE/arret-calibrage" --sortie "$SORTIE/cal-1" &
BENCH_CPUSET="$CPU2" taskset -c "$CPU2" python -m bench.runner.p3 calibrage --graines 1 2 3 4 5 6 7 --partie 2/2 --arret-partage "$SORTIE/arret-calibrage" --sortie "$SORTIE/cal-2" &
wait
python -m bench.runner.p3_rapport "$SORTIE/cal-1" "$SORTIE/cal-2" --sortie "$SORTIE/calibrage.json"
```

La grille et les ablations viennent après `calibrage.json` commité (commandes dans le même rapport).

## Prompt de reprise

```text
Tu reprends MOT-14 (optimisation du noyau), chantier MOT, piste P3 (LNS par fenêtres F2 et F4), au stade
de la mesure. Code de P3 : feat/mot-14-lns-fenetres (dossier ..\travaux-planner\mot-14-lns-fenetres,
PR brouillon #622, base feat/mot-14-portefeuille ; la CI ne tourne que pour les PR vers main). Banc :
etude/mot-14-p3-mesure (dossier ..\travaux-planner\mot-14-p3-mesure), outil CX-36 (e1a5c775), correctif
de M0 (2f1f35fe), critère de famille de la question 8 (751825bf) ; branche à aae2d7eb (aller-retour du
coordinateur, même contenu).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, cette fiche
(docs/sessions/2026-12-23-feat-mot-14-lns-fenetres.md, surtout les deux « Suite de la session »),
docs/conception/moteur-planification/mot-14-lns-fenetres.md, bench/tasks/TASK-CX-36-p3-lns-fenetres.md
et le rapport de Codex (..\travaux-planner\boites\codex\sortie\2026-12-23-1118-cx-36-p3-rapport.md).
État : P3 codée (SOLVER_LNS à non), solveur 169/169 (les 2 tests de durée relancés seuls à poste libre) ; CX-36 prêt, test_p3 17/17 ; critère « aucune famille au-dessus
de 1,02 » confirmé par le chef et codé ; protocole de calibrage validé par le chef (graines 1 à 7, S1 à S3
faciles, privé 300 serré, privé 800 moyen, 9 réglages).
Vérifie d'abord avec git ls-remote l'état des deux branches, et si calibrage.json est commité sur la branche
du banc. CX-36 jugé prêt et précision 10 visée par le coordinateur (decisions.md, bd33ce20).
Calibrage lancé sur le serveur le 23 déc. à 20 h 38 (~/planner-bench/etat/p3-calibrage.log ; fin
vers 23 h 45). Calibrage fini : réglage 16 / 5 000 (calibrage.json, 3ad84f5a) ; Lns.COUPS_MIN_FENETRE passé à 5 000
(6acf7575, 169/169), réuni dans le banc (c559a4d9). Visa du coordinateur (0 h 09). Grille et ablations lancées le 24 déc.
à 0 h 18 (~/planner-bench/etat/p3-grille.log, fin vers 5 h ; résultats verdict-dev.json et ablations.json
dans ~/planner-bench/etat/p3-grille/). Reste : lire et rapatrier ces deux synthèses ; calibrage (chef, serveur) ; retouche de Lns.Reglage.DEFAUT si le calibrage ne retient pas 16 / 20 000 ; grille et ablations (chef) ;
verdict ; confirmation sur 501 à 503 avec l'accord du chef ; activation par le chef. Pour le chantier :
M0, débit de P2, outil CX-35 de P1.
Règles : aucune modification de Controle, de G1 ni de G2 ; un planning annoncé faisable et invalide est
une faute bloquante (NON FIABLE) ; seuils jamais changés après une mesure ; mesures locales seulement sur
données fictives et quand aucun autre agent ne tourne ; rien lancé sur le serveur par l'agent ; données
d'écoles réelles jamais copiées ; fichiers de moins de 300 lignes, noms en français, git add <fichiers> ;
suivi.md non modifié ; pas de git push sans demande du chef ; pas de co-auteur dans les commits ;
fiche de session et prompt de reprise en fin de session.
```
