# Fiche de session : etude/mot-14-p2-mesure, 24 déc. 2026 (après-midi)

| | |
|---|---|
| Fonction | MOT-14, chantier MOT : P2 (index des séances par position), puis M0 et P1 |
| Branche | `etude/mot-14-p2-mesure` (dossier `..\travaux-planner\mot-14-p2-mesure`), mesure à `c1b0b8c9` |
| Équipe | équipe 3 (Solveur), session Claude Code (Claude Opus 5.5). Consignes de « Coordination Cursor, équipes 2, 3, 7 » (le chef a confirmé lui avoir donné l'autorisation du serveur et des pushes) |
| État de la fonction | **P2 mesurée, non retenue** (décision du chef, 24 déc. vers 14 h 35). #609 reste en brouillon, sans fusion, et la branche `refactor/mot-14-index-positions` est gardée. **M0 en cours** sur le serveur. **P1 en attente** de M0. |

## Fait

- `ec6d3d4d` : compte rendu du débit de P2, `docs/conception/moteur-planification/mot-14-p2-mesure.md`. Il contient le verdict, la lecture de la cause, la durée et la proposition pour #609.
- `3673c8f2` : la décision du chef, écrite dans ce compte rendu et dans `docs/plan/modules/MOT-moteur.md` (ligne « P2 : mesuré, non retenu »). Poussé par le coordinateur.
- Cette fiche.

Plus tôt le même jour, sur les autres branches de mesure (toutes poussées par un coordinateur) :
- `etude/mot-14-p3-mesure` : grille de P3, à `2d222954` ;
- `etude/mot-14-p1-mesure` : relecture de CX-35, à `825552b4`.

## Vérifié

- **Débit de P2**, lancé par le coordinateur avec l'accord du chef, de 13 h 21 à 13 h 29 UTC. La mesure rend le code 0, le rapport le code 1.
  - Médianes appariées des coups/s : 300 serré 1,0556 ; **800 moyen 0,9416** (IC [0,898 ; 1,012]) ; 2 000 serré 1,1728.
  - 45 paires sur 45 ont des empreintes identiques.
  - **Verdict : NON TENU.**
- **Lecture de la cause**, sans nouveau calcul :
  - Le serveur a été 1,5 à 1,64 fois plus lent que le 3 déc. (CX-17), sur le même travail, et la dispersion entre blocs a presque doublé.
  - Le code de P2 n'explique pas une perte de 6 % (compte rendu, § 3).
- **Sorties** : elles sont restées hors du dépôt, dans `travaux-planner\resultats-bench\p2\`. Leurs sha256 figurent dans le compte rendu.
- **Commandes lancées sur le serveur, en lecture seule** (ssh -o BatchMode=yes depuis PowerShell, adresse non écrite) :
  - `ls ~/planner-bench/etat/`, `cat ~/planner-bench/etat/voisins-p2-avant.txt`, `uptime`, `nproc` ;
  - `vmstat 1 5`, `grep MHz /proc/cpuinfo`, `grep -m1 "model name" /proc/cpuinfo`.
- **Contrôles** :
  - `verifier-neutre` passe.
  - `verifier-sensible` signale une ligne de `docs/sessions/2026-12-03-etude-mot-14-generateur-3.md`. C'est un faux positif : le numéro de version de Java 17 cité dans cette fiche est lu comme une adresse.
  - L'adresse du serveur a été cherchée à la main dans les fichiers commités : absente.
- **Non lancé** : aucun test, ni Java ni Python, parce qu'aucun code n'a été modifié. Je n'ai pas vu la sortie du contrôle d'empreintes du § 1 de la consigne de P2 (147 exécutions, `--reel`).

## Écarts avec le plan

- Le plan prévoyait 15 à 30 min de débit. La mesure a pris 8 min, ce qui est normal : 387 s de recherche, le reste pour les JVM et l'export.
- Aucun autre écart.

## Questions

Aucune en attente pour P2. Pour P1, l'activation de `SOLVER_RECHERCHES=2` sera une décision du chef, après la mesure.

## Reste à faire, dans l'ordre

1. **Fin de M0**, vers 17 h 20 UTC (lancé à 13 h 31 UTC, à `f71cc176`, image `91d187fd…`, cœurs 2 et 3). La coordination Cursor préviendra de la fin et supprimera le profil préparé du serveur.
2. **Lire le rapport de M0** en lecture seule (`~/planner-bench/etat/m0/rapport.md`, expérience `graines`). Y relever la médiane et le q75 de `meilleur_de_2`.
3. **Écrire `prediction.json`** pour P1 sur `etude/mot-14-p1-mesure` (format : `bench/tasks/TASK-CX-35-p1-portefeuille.md`, point 3), puis le commiter seul, **avant** toute mesure de P1.
4. **Avec l'accord du chef, faire mesurer P1** : la recette courte de la charge d'abord (`bench/tasks/TASK-CX-35-relecture.md`), puis le développement, la charge et le verdict.

## Prompt de reprise

```text
Tu reprends MOT-14 (chantier MOT), équipe 3 Solveur, au stade : M0 en cours sur le serveur, puis prediction.json, puis mesure de P1.
Lis AGENTS.md, docs/plan/suivi.md, puis :
- etude/mot-14-p2-mesure (..\travaux-planner\mot-14-p2-mesure) : docs/sessions/2026-12-24-etude-mot-14-p2-mesure.md (cette fiche)
  et docs/conception/moteur-planification/mot-14-p2-mesure.md.
- etude/mot-14-p1-mesure (..\travaux-planner\mot-14-p1-mesure) : bench/tasks/TASK-CX-35-p1-portefeuille.md,
  bench/tasks/TASK-CX-35-relecture.md, docs/sessions/2026-12-24-etude-mot-14-p1-mesure-2.md.
État :
- P2 mesurée, NON TENUE (800 moyen 0,9416 pour 1,03), non retenue par le chef le 24 déc. ; #609 en brouillon,
  branche refactor/mot-14-index-positions gardée.
- P3 non retenue (chef, 24 déc.) ; #622 en brouillon, SOLVER_LNS hors de main.
- P1 : outil CX-35 relu conforme (825552b4), test_p1 29/29.
- M0 lancé le 24 déc. à 13 h 31 UTC (f71cc176, image 91d187fd…), fin vers 17 h 20 UTC. Le profil préparé du
  supérieur privé est sur le serveur pour M0 ; la coordination Cursor le supprime à la fin.
Suite, dans l'ordre :
(1) attendre le signal de fin de M0 du coordinateur ;
(2) lire ~/planner-bench/etat/m0/rapport.md en lecture seule (expérience graines, meilleur_de_2 : médiane et q75) ;
(3) écrire prediction.json pour P1 sur etude/mot-14-p1-mesure et le commiter seul, avant toute mesure ;
(4) avec l'accord du chef : recette courte de la charge, puis mesure de P1 (développement, charge, verdict).
Activer SOLVER_RECHERCHES=2 relève du chef.
Règles :
- aucun seuil changé après une mesure ; pas de code hors du plan validé ;
- rien de réel dans le dépôt : ni adresse du serveur, ni profil, ni donnée d'école ;
- serveur en ssh -o BatchMode=yes depuis PowerShell (le ssh de Git Bash échoue sans rien dire), en lecture seule sauf délégation ;
- verrou de tests avant une suite lourde ;
- git add <fichiers>, jamais de push, aucun co-auteur, suivi.md non modifié.
```
