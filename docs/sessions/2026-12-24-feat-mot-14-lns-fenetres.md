# Session du 2026-12-24 · MOT-14 P3 · `feat/mot-14-lns-fenetres`

| | |
|---|---|
| Fait par | session Claude Code (Claude Opus 5.5), suite de la session du 23 déc. |
| Chantier | MOT (MOT-14, optimisation du noyau, piste P3 : LNS par fenêtres F2 et F4) |
| Dossiers de travail | `..\travaux-planner\mot-14-lns-fenetres` (code) et `..\travaux-planner\mot-14-p3-mesure` (banc) |
| Dernier commit | celui de cette fiche, sur `feat/mot-14-lns-fenetres` |

La session a commencé le 23 déc. : sa première partie (critère de famille, mission du coordinateur, tests de durée, calibrage) est dans [2026-12-23-feat-mot-14-lns-fenetres.md](2026-12-23-feat-mot-14-lns-fenetres.md). Cette fiche-ci couvre la nuit du 24 déc. et donne la reprise.

## Objectif de la session

Mesurer P3 selon le § 9.4 de l'étude : calibrage, réglage par défaut, grille de développement et ablations sur le serveur, puis verdict.

## Plan

[`mot-14-lns-fenetres.md`](../conception/moteur-planification/mot-14-lns-fenetres.md) (validé), [`TASK-CX-36`](../../bench/tasks/TASK-CX-36-p3-lns-fenetres.md) (sur `etude/mot-14-p3-mesure`), étude `mot-14-optimisation-noyau.md` § 9.1 et 9.4, question 8.

## Fait

Sur `etude/mot-14-p3-mesure` (poussée, tête `c559a4d9`) :
- `3ad84f5a` : `calibrage.json` du serveur, commité seul (réglage retenu 16 / 5 000).
- `c559a4d9` : fusion de `feat/mot-14-lns-fenetres` (retouche du réglage) dans le banc.

Sur `feat/mot-14-lns-fenetres` (poussée jusqu'à `1d4d6ac0`) :
- `6acf7575` : `Lns.COUPS_MIN_FENETRE` 20 000 → 5 000, test `leBudgetDUneFenetreEstEnCoups`, réponse C et précision 10 de la conception. **Visé par le coordinateur** le 24 déc. à 0 h 09 (`decisions.md`, `c3dc50ad`).
- `abe36835`, `b2cf041c`, `1d4d6ac0` : fiche du 23 déc. (résultat du calibrage, lancement de la grille).
- cette fiche.

Sur le serveur (accord du chef, lancé par l'agent) :
- **Calibrage** du 23 déc., 20 h 38 – 23 h 39 : 350 passages (180 + 170), tous `resolu`, 0 faute nouvelle, 0 invalide, une révision (`aae2d7eb`), un hôte. Médianes appariées $(C'+1)/(C+1)$ : 16/5000 **0,983** ; 8/5000 et 32/5000 0,984 ; 32/20000 0,991 ; les cinq autres réglages 1,000. Aucun ex æquo, aucun exclu.
- **Préparation de la grille** :
  - sources ITC-2007 impaires (11 `.ectt`, déjà téléchargées par le chef dans `travaux-planner\instances-publiques\itc2007`) copiées dans `~/planner-bench/itc2007-impaires`, SHA-256 identiques ;
  - dossier `~/planner-bench/mesure-p3-grille`, détaché sur `c559a4d9`, arbre propre ;
  - image `planner-solver:p3` construite depuis ce dossier : `sha256:5d8af1ca…`.
- **Recettes** (5 s, cœur 2) : développement et ablations au code 0, arbre resté propre ; à graine égale, les bras « avant » et « après » donnent des coûts différents (48 et 45, 79 et 80) : la LNS agit dans le conteneur.
- **Campagne lancée le 24 déc. à 0 h 18** : script `~/planner-bench/mesure-p3-grille.sh`, détaché. Développement (160 calculs) en deux parties sur les cœurs 2 et 3, puis `verdict-dev.json` ; ensuite ablations (320 calculs) en deux parties, puis `ablations.json`. Les ablations ne partent pas si le développement est « NON FIABLE » ou s'arrête.

## Vérifié

- `mvn test` du solveur après la retouche, `maven:3.9-eclipse-temurin-21`, poste libre : **169 sur 169** (3 min).
- `test_p3.py` sur le banc à `c559a4d9` : **17 sur 17** ; `p3.py` lit (16, 5 000) dans `Lns.java`, et `lire_reglage` accepte `calibrage.json` commité.
- `calibrage.json` : même SHA-256 sur le serveur et dans le dépôt (`451ac185…`).
- **État de la grille à 0 h 58** : développement à **36 sur 80** dans chaque partie, tous `resolu`, aucun arrêt. Environ un calcul par minute et par partie : fin du développement vers 1 h 40, des ablations vers 4 h 30. **Aucun résultat de la grille n'est encore disponible.**
- Production : le serveur a redémarré le 23 déc. à 23 h 47 (nouveau noyau Linux), à la main (aucun redémarrage automatique configuré, aucun en attente) ; conteneurs de production sains, site 200. Le calibrage était fini avant.
- `node scripts/verifier-sensible.mjs` sur chaque fichier commité : aucune alerte.

## Écarts avec le plan

- **Développement en deux parties** (cœurs 2 et 3) au lieu d'une seule comme dans la commande de Codex : la durée est divisée par deux ; `p3_rapport` réunit les parties et refuse des manifestes différents. Même choix que pour le calibrage.
- **Mesures lancées par l'agent** et non par le chef : à sa demande explicite (calibrage le 23 déc. au soir, grille le 24 déc. une fois le visa obtenu).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Données de l'école signalées par le chef pour la mesure | Hors protocole de P3 (§ 9.4) ; données réelles jamais copiées. Une mesure de P3 sur le cas réel serait une autre campagne, comme CX-33 | au chef, s'il la veut |

## État de la fonction (pour `suivi.md`, que le coordinateur tient)

MOT-14 P3 → code fait (PR brouillon #622), `SOLVER_LNS=non` par défaut, réglage 16 / 5 000 (visé). Calibrage fait. **Grille de développement et ablations en cours sur le serveur** depuis le 24 déc., 0 h 18.

## Reste à faire, dans l'ordre

1. Attendre la fin de la campagne (journal `~/planner-bench/etat/p3-grille.log` : « rapport developpement code … », puis « rapport ablations code 0 » et « fin »).
2. Lire `~/planner-bench/etat/p3-grille/verdict-dev.json` et `ablations.json` ; contrôler les passages (verdicts, fautes nouvelles, invalides, une révision, un hôte, une image) ; rapatrier les deux synthèses à l'identique (SHA-256) et les commiter sur `etude/mot-14-p3-mesure` (les passages bruts restent sur le serveur).
3. Rendre le verdict de développement critère par critère (médiane ≤ 0,95, Wilcoxon p < 0,01, aucune perte de faisabilité, familles ≤ 1,02, sept critères d'E6) et la part de F2 et de F4 (ablations). Seuils jamais changés.
4. Si **FAVORABLE** : confirmation sur les graines 501 à 503 (`verdict-p3`, `--accord-chef`), **seulement avec l'accord du chef**. Si **NON FAVORABLE** : la piste est refusée telle quelle ; rapport au chef et au coordinateur, `SOLVER_LNS` reste à `non`. Si **NON FIABLE** : refus, sans nouvel essai sur les mêmes critères.
5. Activation de `SOLVER_LNS=oui` : décision du chef seulement.
6. Pour le chantier : M0 (CX-34, #607) jamais lancé ; débit de P2 ; outil CX-35 de P1.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-lns-fenetres" push origin feat/mot-14-lns-fenetres
```

## Prompt de reprise

```text
Tu reprends MOT-14 (optimisation du noyau), chantier MOT, piste P3 (LNS par fenêtres F2 et F4), au stade
de la grille de développement. Code : feat/mot-14-lns-fenetres (dossier ..\travaux-planner\mot-14-lns-fenetres,
PR brouillon #622, base feat/mot-14-portefeuille ; la CI ne tourne que pour les PR vers main). Banc :
etude/mot-14-p3-mesure (dossier ..\travaux-planner\mot-14-p3-mesure, tête c559a4d9).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la fiche
docs/sessions/2026-12-24-feat-mot-14-lns-fenetres.md (puis, au besoin, celle du 23 déc.),
docs/conception/moteur-planification/mot-14-lns-fenetres.md et bench/tasks/TASK-CX-36-p3-lns-fenetres.md.
État : réglage 16 / 5 000 retenu par le calibrage (calibrage.json, 3ad84f5a), Lns.COUPS_MIN_FENETRE à 5 000
(6acf7575, visé par le coordinateur le 24 déc. à 0 h 09) ; solveur 169/169, test_p3 17/17. Grille de
développement (160 calculs) puis ablations (320) lancées sur le serveur le 24 déc. à 0 h 18 par
~/planner-bench/mesure-p3-grille.sh (dossier ~/planner-bench/mesure-p3-grille à c559a4d9, image
planner-solver:p3 sha256:5d8af1ca, ITC impaires dans ~/planner-bench/itc2007-impaires) ; à 0 h 58,
36/80 passages par partie, tous résolus ; fin attendue vers 4 h 30.
Accès au serveur : ssh -o BatchMode=yes vers le serveur habituel, depuis PowerShell (le ssh de Git Bash n'a
pas la clé) ; le chef a autorisé l'agent à y lire et rapatrier les résultats de P3. Ne rien lancer d'autre sur
le serveur sans sa demande.
Fais : lire ~/planner-bench/etat/p3-grille.log ; quand la campagne est finie, lire verdict-dev.json et
ablations.json dans ~/planner-bench/etat/p3-grille/, contrôler les passages, rapatrier les deux synthèses à
l'identique (SHA-256) et les commiter sur etude/mot-14-p3-mesure ; rendre le verdict critère par critère
(médiane <= 0,95, Wilcoxon p < 0,01, aucune perte de faisabilité, familles <= 1,02, sept critères d'E6) et la
part de F2 et F4. Si FAVORABLE : confirmation 501 à 503 seulement avec l'accord du chef. Si NON FAVORABLE ou
NON FIABLE : piste refusée, SOLVER_LNS reste à non, rapport au chef et au coordinateur. Activation : chef seul.
Pour le chantier : M0 (CX-34, #607) jamais lancé, débit de P2, outil CX-35 de P1.
Règles : aucune modification de Controle, de G1 ni de G2 ; un planning annoncé faisable et invalide est une
faute bloquante (NON FIABLE) ; seuils jamais changés après une mesure ; données d'écoles réelles jamais
copiées ; pas de code hors du plan validé ; fichiers de moins de 300 lignes, noms en français,
git add <fichiers> ; suivi.md non modifié ; pas de git push sans demande du chef ; pas de co-auteur dans
les commits ; fiche de session et prompt de reprise en fin de session.
```
