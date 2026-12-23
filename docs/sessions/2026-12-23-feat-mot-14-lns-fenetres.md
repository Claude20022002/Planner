# Session du 2026-12-23 · MOT-14 (P3) · `feat/mot-14-lns-fenetres`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | MOT |
| Dossiers de travail | `..\travaux-planner\mot-14-lns-fenetres` (P3) et `..\travaux-planner\mot-14-p3-mesure` (banc) |
| Dernier commit | P3 : fiche commitée après `0b3ea6a2` ; banc : `8bbb9651` |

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

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-14 P3 → code fait, sans PR, réglage à `non` par défaut. Mesure à outiller (CX-36), puis à lancer sur le serveur.
- À reporter dans `decisions.md` (par le coordinateur) : les réponses A à D, les précisions 1 à 9 (visées par le chef), la correction de la précision 6 (acceptée par le chef), et la précision 10 si elle est visée.
- Chantier MOT : il reste les mesures de M0, P2, P1 et P3, puis l'étude courte de P10 (question 12).

## Reste à faire, dans l'ordre

1. Le chef pousse `feat/mot-14-lns-fenetres` et `etude/mot-14-p3-mesure`. Il ouvre la PR de P3 en brouillon, **base `feat/mot-14-portefeuille`** tant que #618 n'est pas fusionnée.
2. Le coordinateur vise la précision 10 et confirme le numéro CX-36.
3. CX-36 : l'outil de mesure (Codex). Puis le calibrage et la grille sur le serveur, lancés par le chef, puis le verdict.
4. L'activation de `SOLVER_LNS=oui` : décision du chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-lns-fenetres" push -u origin feat/mot-14-lns-fenetres
git -C "..\travaux-planner\mot-14-p3-mesure" push -u origin etude/mot-14-p3-mesure
gh pr create --draft --base feat/mot-14-portefeuille --head feat/mot-14-lns-fenetres --title "MOT-14 P3 : LNS par fenêtres F2 et F4 (SOLVER_LNS, non par défaut)" --fill
```

## Prompt de reprise

```text
Tu reprends MOT-14 (optimisation du noyau), piste P3 (LNS par fenêtres F2 et F4), chantier MOT,
sur feat/mot-14-lns-fenetres (dossier ..\travaux-planner\mot-14-lns-fenetres, partie de
feat/mot-14-portefeuille), avec le banc sur etude/mot-14-p3-mesure (dossier
..\travaux-planner\mot-14-p3-mesure).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/moteur-planification/mot-14-lns-fenetres.md, l'étude mot-14-optimisation-noyau.md
(branche etude/mot-14-optimisation-noyau, § 9.4), bench/tasks/TASK-CX-36-p3-lns-fenetres.md et cette fiche
(docs/sessions/2026-12-23-feat-mot-14-lns-fenetres.md).
Fait : Fenetres, Lns, Recuit à limite locale, réglage SOLVER_LNS (non par défaut), tests Java
(FenetresTest, LnsTest, MoteurNoyauLnsTest), 5 mutants tués, mvn verify 167/169 (2 échecs de durée
sous charge : ControleNoyauTest 10/10 seul, CollegeFictifTest Timefold seul, à confirmer par la CI) ; adaptateur du banc avec
lns=True/False ; tâche CX-36 écrite.
Reste : visa du coordinateur sur la précision 10 et le numéro CX-36 ; outil CX-36 ; calibrage, grille et
verdict sur le serveur (chef seulement) ; PR ; activation par le chef.
Règles : aucune modification de Controle, de G1 ni de G2 ; un planning annoncé faisable et invalide est
une faute bloquante ; données fictives seulement sur le poste, et seulement quand aucun autre agent ne
tourne ; rien lancé sur le serveur par l'agent ; données d'écoles réelles jamais copiées ; suivi.md non
modifié ; pas de git push sans demande du chef ; pas de co-auteur dans les commits.
```
