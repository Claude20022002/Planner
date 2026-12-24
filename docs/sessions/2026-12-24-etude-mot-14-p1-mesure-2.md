# Session du 2026-12-24 (matin) · MOT-14 P1, relecture de CX-35 · `etude/mot-14-p1-mesure`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 3 « Solveur », sous « Coordination Cursor » (second coordinateur), qui relaie au coordinateur de jour |
| Chantier | MOT |
| Dossiers de travail | `..\travaux-planner\mot-14-p1-mesure` ; `mot-14-p3-mesure` pour la ligne du module |
| Départ | `a9e79ea0` (outil CX-35 livré par Codex, avec sa fiche) |
| Derniers commits | `184e0c05`, `06287de4`, puis cette fiche ; `2d222954` sur `etude/mot-14-p3-mesure` |

## Objectif

Tâche T1, avec le feu vert de « Coordination Cursor » : relire sur le fond l'outil CX-35 de Codex et le comparer à la consigne de l'équipe 3 (24 déc., 4 h 37). La tâche comprend aussi la retouche R2 qu'il a acceptée. Viennent s'y ajouter deux demandes nées des décisions du chef vers 10 h 20 :
- la ligne « P3 mesurée, non retenue » dans le fichier du module ;
- les commandes du débit de P2 et de M0 pour le chef.

## Fait

- **`184e0c05`** : retouche R2 de `bench/runner/p1.py`.
  - `charge --recette` n'est plus refusé. Il lance une paire à 5 s (`budget_charge`).
  - La mesure ne change pas : 10 paires à 60 s.
  - Un test est ajouté dans `bench/tests/test_p1.py`.
- **`06287de4`** : la note de relecture `bench/tasks/TASK-CX-35-relecture.md`.
  - Verdict proposé : conforme.
  - R1 : le pic et l'OOM se lisent sur le conteneur entier ; c'est à écrire tel quel.
  - R2 : la recette courte, faite.
  - R3 : P1 attend M0.
  - La note donne aussi la commande de la recette courte, que le chef lance sur le serveur.
- **`2d222954`** sur `etude/mot-14-p3-mesure` : une ligne dans `docs/plan/modules/MOT-moteur.md`, « P3 mesurée, non retenue (décision du chef, 24 déc.) ». #622 reste en brouillon, et `SOLVER_LNS` n'entre pas dans `main`.
- Les commandes du débit de P2 puis de M0 sont envoyées à « Coordination Cursor » par message. Elles comprennent la connexion, la révision, l'image, la durée, ce qu'il faut regarder à la fin et l'emplacement des sorties.
- Le serveur a seulement été lu (`ssh -o BatchMode=yes`) :
  - `ls` de `~/planner-bench` et de ses instances ;
  - `grep` des scripts de CX-17 ;
  - `find` du profil ;
  - `git rev-parse` et `git worktree list` dans le dépôt du banc ;
  - `docker images` ;
  - `nproc` et `uptime`.

  Rien n'y a été lancé.

## Vérifié

- J'ai pris le verrou de tests à 10 h 20 : celui du coordinateur de jour, posé à 9 h 40, avait plus de 40 minutes. Je l'ai rendu à 10 h 25.
- `pytest bench/tests -k "e6 or p1 or m0"`, avec un `--basetemp` à part : **45 réussis**, dont `test_p1.py` **29 sur 29**.
- Le nouveau test échoue sur le `p1.py` d'avant la retouche, et passe après.
- Tailles : `p1.py` 277 lignes, `test_p1.py` 300 lignes (pile à la limite).
- `verifier-sensible` n'a rien signalé à chaque commit.

## Écarts

- **Le profil préparé du supérieur privé n'est pas sur le serveur.** CX-17 y avait tourné sur des instances déjà générées. Or le débit de P2 et l'expérience `profil` de M0 exigent ce fichier. Il n'existe que sur le poste, dans `donnees-terrain\prepared\private_higher_ed.json`, et il est tiré des données terrain. Le copier sur le serveur revient au chef ; la proposition et les commandes de copie sont dans le message à « Coordination Cursor ».

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Copier le profil préparé sur le serveur pour le débit de P2 et M0 ? | Oui, dans un dossier `~/planner-bench/prive` en 700, en vérifiant le SHA-256 des deux côtés, puis le supprimer à la fin des deux mesures | au chef, via « Coordination Cursor » |
| 2 | Verdict de la relecture de CX-35 | Conforme, avec R1 à R3 | à « Coordination Cursor » |

## État laissé

- **CX-35** : relu ; recette courte de l'épreuve de charge ajoutée. La mesure de P1 attend M0, puis la prédiction, puis le lancement par le chef.
- **P3** : non retenue, ce qui est écrit dans le module.
- **P2 et M0** : le chef les lance aujourd'hui, une fois le profil copié.

## Reste à faire, dans l'ordre

1. Pousser `etude/mot-14-p1-mesure` (`184e0c05`, `06287de4`, cette fiche) et `etude/mot-14-p3-mesure` (`2d222954`).
2. Le chef décide de la copie du profil, puis lance le débit de P2 et M0 (commandes dans le message).
3. Après M0 : écrire `prediction.json` à partir de `meilleur_de_2` dans `rapport.md`, et le commiter avant toute mesure de P1.
4. Sur le serveur, par le chef : la recette courte de la charge, puis le développement de P1, l'épreuve de charge et le verdict.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-p1-mesure" push origin etude/mot-14-p1-mesure
git -C "..\travaux-planner\mot-14-p3-mesure" push origin etude/mot-14-p3-mesure
```

## Prompt de reprise

```text
Tu reprends MOT-14, chantier MOT, piste P1 (portefeuille de graines), au stade de la mesure.
Lis AGENTS.md, docs/plan/suivi.md, puis sur etude/mot-14-p1-mesure (dossier ..\travaux-planner\mot-14-p1-mesure) :
bench/tasks/TASK-CX-35-p1-portefeuille.md, bench/tasks/TASK-CX-35-relecture.md, les fiches
docs/sessions/2026-12-24-etude-mot-14-p1-mesure.md (Codex) et -2.md (cette relecture).
État : outil CX-35 (Codex, a9e79ea0) relu conforme ; recette courte de l'épreuve de charge (184e0c05) ;
test_p1 29/29. P3 non retenue (chef, 24 déc. ; 2d222954 sur etude/mot-14-p3-mesure). Le chef lance le débit
de P2 (c1b0b8c9) puis M0 (f71cc176, image planner-solver:m0) ; le profil préparé du supérieur privé doit
d'abord être copié sur le serveur (décision du chef ; il n'est que sur le poste, donnees-terrain\prepared).
Suite : lire ~/planner-bench/etat/m0/rapport.md (lecture seule), écrire prediction.json (médiane et q75 de
meilleur_de_2), le commiter seul ; le chef lance la recette courte de charge, puis développement, charge et
verdict de P1. Activation de SOLVER_RECHERCHES=2 : décision du chef.
Règles : aucun seuil changé après une mesure ; rien de réel dans le dépôt (ni adresse du serveur, ni profil,
ni donnée d'école) ; serveur en ssh -o BatchMode=yes depuis PowerShell, lecture seule sauf délégation ;
verrou de tests ; git add <fichiers> ; pas de push ; pas de co-auteur ; suivi.md non modifié.
```
