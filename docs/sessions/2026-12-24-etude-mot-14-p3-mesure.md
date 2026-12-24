# Session du 2026-12-24 · MOT-14 (P3, P1, P2) · `etude/mot-14-p3-mesure`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 3 « Solveur » de la nuit du 24 déc. (fiche d'équipe `equipe-nuit-2026-12-24.md`, sur la branche du coordinateur) |
| Chantier | MOT |
| Dossiers de travail | `..\travaux-planner\mot-14-p3-mesure`, `mot-14-portefeuille`, et en lecture `mot-14-lns-fenetres`, `mot-14-p1-mesure` |
| Départ | `feat/mot-14-lns-fenetres` à `5cac3242`, `etude/mot-14-p3-mesure` à `c559a4d9` (local = distant, 1 h 08) |
| Derniers commits | `7d2c5a68` (compte rendu de P3), `e21e46ba` (visa de P1, sur `feat/mot-14-portefeuille`), puis cette fiche |

## Objectif

La liste de l'équipe 3 :
1. dire ce qui reste à pousser sur #622 ;
2. l'image, les instances ITC-2007 impaires et la grille de P3 sur le serveur ;
3. le compte rendu de la grille ;
4. l'état de P1 (#618) et de P2 (#609), et ce qui les mène à « prête ».

## Fait

1. **#622** : rien à pousser. Les deux branches de P3 étaient à jour sur le dépôt distant.
2. **Serveur** : déjà fait par la session d'avant le 24 déc. à 0 h 18 (image `planner-solver:p3` depuis `c559a4d9`, `.ectt` impaires, grille lancée), donc rien de relancé. J'ai suivi la grille jusqu'à sa fin, à 4 h 31.
3. **Compte rendu**, `7d2c5a68` :
   - le fichier `docs/conception/moteur-planification/mot-14-p3-mesure.md` ;
   - `verdict-dev.json` et `ablations.json`, à côté de `calibrage.json`, rapatriés avec des SHA-256 identiques (`68cfa823…` et `121a962d…`).
   - **Verdict de développement NON FAVORABLE** : médiane appariée **0,977** pour 0,95 exigé. Tous les autres critères sont tenus :
     - Wilcoxon p = 0,0008 ;
     - familles 0,976, 0,978 et 0,993 ;
     - aucune perte de faisabilité ni faute nouvelle ;
     - pic à 216 Mio.
   - Ablations : F2 0,991, F4 0,985, F2 et F4 0,987.
   - Pas de confirmation sur les graines 501 à 503. Aucun seuil changé. `SOLVER_LNS` reste à `non`.
4. **P1 et P2** : état envoyé au coordinateur (voir « État laissé »).
   - Le coordinateur a visé les six précisions de P1 à 1 h 29. Le visa est noté dans la fiche de conception de P1 : `e21e46ba`, sur `feat/mot-14-portefeuille`.
   - La consigne de CX-35 (outil de mesure de P1) est écrite pour Codex. Elle est déposée dans `boites\coordinateur\entree\`, et le coordinateur la transmet.

**Commandes lancées sur le serveur** (`ssh -o BatchMode=yes`, lecture seule) :
- `date`, `uptime` ;
- `tail` et `cat` de `~/planner-bench/etat/p3-grille.log` et des journaux des parties ;
- `ls`, `wc -l` et `pgrep` sur le dossier de la grille ;
- `cat` du script `mesure-p3-grille.sh` ;
- `ls` de `~/planner-bench/etat` et des dossiers `mesure-*` ;
- `sha256sum` et `cat` des deux synthèses ;
- `git status` et `rev-parse` du dossier `mesure-p3-grille` (propre, `c559a4d9`) ;
- `scp` des deux synthèses vers `travaux-planner\resultats-bench\p3-grille\`.

Rien n'a été lancé, arrêté ni supprimé.

## Vérifié

- Contrôle de la grille : 160 passages de développement, dont 158 résolus et 2 partiels (comp01, graine 201, un par bras), et 320 passages d'ablation, dont 316 résolus et 4 inconnus (comp01, un par bras). Aucun « NON FIABLE ». Le rapport de développement sort avec le code 1 (verdict défavorable) ; les ablations sont parties comme le prévoit le script, puisque le verdict n'est pas « NON FIABLE ».
- `verifier-neutre` et `verifier-sensible` sont passés sur le commit, et l'adresse du serveur a été cherchée à la main : elle n'apparaît nulle part.
- **Pas lancé** : aucun test lourd, ni `mvn test`, ni pytest, puisque je n'ai modifié aucun code. Le verrou de tests n'a donc pas été pris.

## Écarts

- **Silence de 1 h 14 à 4 h 34.** Ma surveillance lancée en arrière-plan passait par le `ssh` de Git Bash, qui échouait sans rien dire : elle a attendu jusqu'à son délai. La grille n'en a pas souffert. Le coordinateur a relancé à 2 h 57. **Leçon** : sur ce poste, interroger le serveur depuis PowerShell.
- Mon message de 1 h 12 disait que le débit de P2 ne portait que sur des instances synthétiques. C'est faux : il prend aussi le profil préparé. Je l'ai corrigé par un message à 1 h 14.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| Q-P3 | Que faire de P3 (#622) après le verdict défavorable ? | Garder #622 en brouillon, sans la fusionner, et garder les branches. Noter dans le fichier du module « P3 mesurée, non retenue (médiane 0,977 pour 0,95) ». Une suite, comme « F4 seul » ou « P1 + P3 », demanderait une nouvelle étude avec des seuils fixés avant la mesure. | au chef (via le coordinateur, 4 h 39) |
| M0 et P2 | Lancer M0 et le débit de P2 cette nuit ? | Non : tous deux prennent le profil préparé du supérieur privé. Ils reviennent au chef, le débit de P2 d'abord (environ 30 min), puis M0 (environ 3 h 50). | tranchée par le coordinateur (1 h 29) |
| CX-35 | Qui écrit l'outil de mesure de P1 ? | Codex, après ses lots 3 et 5 de QUA-19. L'équipe 3 relit. | tranchée par le coordinateur (1 h 29) ; consigne déposée à 4 h 37 |

## État laissé

- **MOT-14 P3** : mesuré, **NON FAVORABLE** (médiane 0,977). PR brouillon #622. `SOLVER_LNS=non`. Le sort de la piste attend le chef.
- **MOT-14 P1** (#618) :
  - brouillon vers `main`, CI verte, 13 commits de retard sur `main`, sans conflit ;
  - précisions visées (`e21e46ba`, à pousser).
  - Pour passer à « prête », il manque, dans l'ordre :
    - M0 ;
    - la prédiction écrite ;
    - l'outil CX-35 (Codex) ;
    - la mesure sur le serveur et son verdict ;
    - la mise à jour depuis `main`.
- **MOT-14 P2** (#609) :
  - brouillon vers `main`, CI verte, 13 commits de retard sur `main`, sans conflit ;
  - empreintes identiques (14 sur 14 sur les semaines fictives, 378 sur 378 sur les semaines réelles).
  - Pour passer à « prête », il manque, dans l'ordre :
    - le débit sur le serveur ;
    - la mise à jour depuis `main`.
- **Fichier du module** : inchangé, puisque rien n'a changé dans ce qui existe. La ligne « P3 mesurée, non retenue » attend la réponse à Q-P3.

## Reste à faire, dans l'ordre

1. Le coordinateur pousse `etude/mot-14-p3-mesure` (`7d2c5a68` et cette fiche) et `feat/mot-14-portefeuille` (`e21e46ba`).
2. Le chef répond à Q-P3.
3. Le chef lance le **débit de P2** (`bench/tasks/TASK-MOT-14-P2-index-positions.md`, § 2, sur `etude/mot-14-p2-mesure`, `c1b0b8c9`), puis **M0** (`bench/tasks/TASK-CX-34-m0.md`, « Commandes », sur `etude/mot-14-m0`). Les dossiers `~/planner-bench/p2` et `~/planner-bench/m0` n'existent pas encore sur le serveur : il faut créer deux dossiers de travail détachés depuis `~/planner-bench/depot`, comme pour `mesure-p3-grille`. Le profil préparé est celui de CX-17. Les cœurs 2 et 3 sont libres depuis 4 h 31.
4. Codex écrit CX-35. L'équipe 3 relit, puis la prédiction s'écrit d'après M0. Ensuite la mesure de P1 (chef), puis le verdict.
5. P2, puis P1 : mise à jour depuis `main`, sortie du brouillon, fusion par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-p3-mesure" push origin etude/mot-14-p3-mesure
git -C "..\travaux-planner\mot-14-portefeuille" push origin feat/mot-14-portefeuille
```

## Prompt de reprise

```text
Tu reprends MOT-14 (optimisation du noyau), chantier MOT, après la nuit du 24 déc. (équipe 3, Solveur).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, puis cette fiche
(docs/sessions/2026-12-24-etude-mot-14-p3-mesure.md, branche etude/mot-14-p3-mesure, dossier
..\travaux-planner\mot-14-p3-mesure) et docs/conception/moteur-planification/mot-14-p3-mesure.md.
État : P3 (LNS par fenêtres, #622, brouillon) mesurée sur le serveur : NON FAVORABLE (médiane 0,977 pour
0,95 ; Wilcoxon p = 0,0008 ; familles ≤ 1,02 ; ablations F2 0,991, F4 0,985, F2+F4 0,987) ; SOLVER_LNS=non ;
synthèses commitées (7d2c5a68). P1 (#618, feat/mot-14-portefeuille) : précisions visées (e21e46ba) ;
manquent M0, la prédiction, l'outil CX-35 (confié à Codex, consigne du 24 déc. 4 h 37), la mesure et le
verdict. P2 (#609) : manque le débit sur le serveur. #618 et #609 : CI verte, 13 commits de retard sur
main, sans conflit.
Questions en attente : Q-P3 (sort de #622 ; proposition : brouillon gardé, pas de fusion, « mesurée, non
retenue » dans le fichier du module).
Suite : vérifier git ls-remote des branches ; lire la réponse à Q-P3 ; relire CX-35 quand Codex le rend ;
le débit de P2 puis M0 sont lancés par le chef (profil préparé, hors dépôt).
Règles : aucun seuil changé après une mesure ; aucune modification de Controle, G1, G2 ; rien de réel
dans le dépôt (ni adresse du serveur, ni donnée d'école) ; serveur en ssh -o BatchMode=yes depuis
PowerShell (le ssh de Git Bash échoue sans rien dire) ; verrou de tests avant mvn test ; git add
<fichiers> ; pas de push, pas de co-auteur ; suivi.md non modifié ; pas de code hors d'un plan validé ;
fiche de session en fin de session.
```
