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

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-14 P3 → code fait, sans PR, réglage à `non` par défaut. Mesure à outiller (CX-36), puis à lancer sur le serveur.
- À reporter dans `decisions.md` (par le coordinateur) : les réponses A à D, les précisions 1 à 9 (visées par le chef), la correction de la précision 6 (acceptée par le chef), et la précision 10 si elle est visée.
- Chantier MOT : il reste les mesures de M0, P2, P1 et P3, puis l'étude courte de P10 (question 12).

## Reste à faire, dans l'ordre

1. Le chef pousse `etude/mot-14-p3-mesure` (commits locaux `e1a5c775` et `2f1f35fe`), puis cette fiche (`feat/mot-14-lns-fenetres`).
2. Le coordinateur rend le verdict de relecture de CX-36, vise la précision 10, confirme le numéro CX-36 et tranche la remarque 1 (famille ≤ 1,02).
3. Le chef valide le protocole de calibrage (graines 1 à 7, cinq scénarios), puis le lance sur le serveur avec les commandes du rapport de Codex (environ 3 h sur deux cœurs) ; il commite `calibrage.json`.
4. Si le critère de famille est retenu, il s'ajoute à `p3_rapport.py` avant la grille. Ensuite : la grille de développement et les ablations, le verdict, puis la confirmation sur 501 à 503 avec l'accord du chef.
5. L'activation de `SOLVER_LNS=oui` : décision du chef.
6. En parallèle, pour tout le chantier : lancer M0 sur le serveur (première mesure qui manque à P1, P2 et P3), mesurer le débit de P2, écrire l'outil de mesure de P1 (CX-35).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-p3-mesure" push origin etude/mot-14-p3-mesure
git -C "..\travaux-planner\mot-14-lns-fenetres" push origin feat/mot-14-lns-fenetres
```

Commandes du serveur (calibrage, puis grille et ablations) : dans `boites\codex\sortie\2026-12-23-1118-cx-36-p3-rapport.md`, à lancer après la validation du protocole.

## Prompt de reprise

```text
Tu reprends MOT-14 (optimisation du noyau), chantier MOT, piste P3 (LNS par fenêtres F2 et F4), au stade
de la mesure. Code de P3 : feat/mot-14-lns-fenetres (dossier ..\travaux-planner\mot-14-lns-fenetres,
PR brouillon de base feat/mot-14-portefeuille). Banc : etude/mot-14-p3-mesure (dossier
..\travaux-planner\mot-14-p3-mesure), outil CX-36 livré par Codex (e1a5c775) et correctif de M0 fusionné
(2f1f35fe).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, cette fiche
(docs/sessions/2026-12-23-feat-mot-14-lns-fenetres.md, surtout « Suite de la session »),
docs/conception/moteur-planification/mot-14-lns-fenetres.md, bench/tasks/TASK-CX-36-p3-lns-fenetres.md,
l'étude mot-14-optimisation-noyau.md (branche origin/etude/mot-14-optimisation-noyau, § 9.1, 9.4,
question 8) et le rapport de Codex (..\travaux-planner\boites\codex\sortie\2026-12-23-1118-cx-36-p3-rapport.md).
État : P3 codée (SOLVER_LNS à non), 5 mutants tués, mvn verify 167/169 (2 échecs de durée sous charge,
à confirmer par la CI) ; CX-36 relu, conforme ; test_p3 16/16.
Vérifie d'abord avec git ls-remote si le chef a poussé etude/mot-14-p3-mesure, et l'état de la CI de la PR.
Reste, dans l'ordre : verdict du coordinateur sur CX-36, visa de la précision 10 et du numéro CX-36 ;
remarque 1 (critère « aucune famille au-dessus de 1,02 » de la question 8, absent de l'outil) à trancher,
puis à ajouter à p3_rapport.py avant la grille si elle est retenue ; validation du protocole de calibrage
par le chef (graines 1 à 7, S1 à S3 faciles, privé 300 serré et 800 moyen) ; calibrage sur le serveur
(chef seulement), calibrage.json commité ; grille de développement et ablations ; verdict ;
confirmation sur 501 à 503 avec l'accord du chef ; activation par le chef. Pour le chantier : M0 à lancer,
débit de P2, outil CX-35 de P1.
Règles : aucune modification de Controle, de G1 ni de G2 ; un planning annoncé faisable et invalide est
une faute bloquante (NON FIABLE) ; seuils jamais changés après une mesure ; mesures locales seulement sur
données fictives et quand aucun autre agent ne tourne ; rien lancé sur le serveur par l'agent ; données
d'écoles réelles jamais copiées ; fichiers de moins de 300 lignes, noms en français, git add <fichiers> ;
suivi.md non modifié ; pas de git push sans demande du chef ; pas de co-auteur dans les commits ;
fiche de session et prompt de reprise en fin de session.
```
