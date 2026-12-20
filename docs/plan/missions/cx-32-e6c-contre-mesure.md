# Mission · CX-32 · E6c, contre-mesure scellée du noyau (MOT-14)

| | |
|---|---|
| État | en mesure sur le serveur (depuis le 20 déc., 17 h 27) |
| Agent | Codex (sans éditeur, par sa boîte) |
| Modèle recommandé | le plus fort de Codex, effort élevé : une erreur d'appariement rendrait la mesure inexploitable (14 h de serveur) |
| Attribuée le | 2026-12-20, par le coordinateur ; accord du chef : oui, le 2026-12-20 (16 h 45 : « lance la contre-mesure sur les graines 301 à 303 », avec le jeu public ITC-2007) |
| Module | [MOT](../modules/MOT-moteur.md) · MOT-14, suite d'E6b |
| Fonction | CX-32 : rejouer E6 sur les données scellées (graines 301 à 303 et ITC-2007 paires), avec les **mêmes seuils**, et rendre le verdict rejouable par un outil du banc · taille M |
| Branche | `etude/mot-14-e6c`, depuis `e2a37cba` (révision exacte d'E6b) |
| Dossier de travail | `..\travaux-planner\mot-14-e6c` |
| Plan de conception | ci-dessous (plan court) · **validé par le coordinateur le 20 déc.** (outil d'étude du banc, sans migration, sans sécurité ; seuils inchangés, acceptés par le chef) |

## Plan court

1. **Même protocole, autres données.** `bench/tasks/E6C-PROTOCOLE.md` renvoie à `bench/tasks/E6-PROTOCOLE.md` (`e2a37cba`) pour tout ce qui ne change pas : moteurs, image `planner-solver:cx27`, 1 fil, 60 s, 3 répétitions, ordre alterné, conteneur neuf plafonné à 2 processeurs et 1 Gio, verdicts, exécutions invalides, **les sept seuils mot pour mot**. Il ne dit que ce qui change : les jeux, et le repère ITC.
2. **Partie A, synthétique scellée** : la grille d'E6b avec les graines **301, 302, 303** au lieu de 201 à 203 (4 scénarios × 3 graines × 2 profils × 5 variantes = 120 instances, 720 calculs). `bench/runner/e6.py` prend `--jeu scelle` ; sans cette option, `paires()` et `instance_de()` rendent **exactement** la grille d'E6b (test qui le prouve) et refusent toujours les graines 301 à 303.
3. **Partie B, ITC-2007 paires** : `comp02`, `comp04`, … `comp20` (10 instances, CB-CTT), converties par `bench/public/cbctt.py` (lecture du format `.ectt` si le convertisseur ne lit que `.ctt`). `--jeu itc2007 --itc-dossier <dossier des .ectt>`. Variante : aucune (pas d'épinglage défini sur ITC). Profils : `core` et `full` (question 1). 10 × 2 × 3 répétitions × 2 moteurs = **120 calculs**. Le runner écrit dans `environnement.json` l'empreinte SHA-256 de chaque fichier source. Une instance que la conversion rend infaisable (capacité dure, champ `clipped`) est mesurée quand même et signalée.
4. **Repère ITC** (pas un critère) : pour chaque témoin d'ITC, le coût officiel UD2 (`itc_cost`) à côté de la borne et du meilleur coût publiés (`KNOWN`), dans la ligne de `passages.jsonl` (`cout_itc`, `itc_borne`, `itc_meilleur`).
5. **Outil de verdict** : `python -m bench.runner.e6_rapport <dossier>` calcule, par profil et par variante, les sept critères du protocole (complétude, planning utilisable, fautes nouvelles avec `c02`, relais, mémoire, PAR10 médian avec 600 s imputés hors `resolu`, niveau moyen et ratio médian `(C_noyau+1)/(C_Timefold+1)` à niveau égal), plus les contrôles d'exécution invalide, la cause des « invalide » (score dur annoncé contre fautes recomptées) et, pour ITC, le repère du point 4. Sortie : un Markdown lisible et un JSON. Il doit retrouver sur les données d'E6b les chiffres du verdict du 20 déc. (`decisions.md`) : le coordinateur le vérifie.
6. **Tests** : comptage des grilles (720, 120, recette inchangée) ; refus des graines scellées hors `--jeu scelle` ; conversion d'un `.ectt` **fictif** écrit dans les tests (aucune instance réelle dans le dépôt) ; `e6_rapport` sur un petit `passages.jsonl` fictif dont les sept verdicts sont connus, y compris un cas qui échoue à chaque seuil ; au moins un mutant par seuil tué. Toute la suite du banc reste verte.

## Critère de « terminé »

Les six points faits et testés ; suite du banc verte ; `--estimate` rend 720 et 120 ; recette sur ce poste en 5 s par calcul si la mémoire le permet (sinon, le dire) ; aucune instance ITC ni graine scellée générée ou ouverte sur le poste (seulement les fictives des tests) ; bundle et rapport dans la boîte.

## Périmètre d'écriture

L'agent peut modifier : `bench/runner/e6.py`, `bench/runner/e6_rapport.py` (nouveau), `bench/public/cbctt.py` (lecture `.ectt` seulement), leurs tests sous `bench/`, `bench/tasks/E6C-PROTOCOLE.md` et `bench/tasks/TASK-CX-32-e6c.md` (nouveaux), sa fiche de session.

L'agent ne touche pas : `bench/tasks/E6-PROTOCOLE.md`, le vérificateur, les adaptateurs, le service du solveur, tout ce qui est hors de `bench/`. Pas de réseau : il ne télécharge rien.

## Ce qui est déjà décidé

- Seuils d'E6 inchangés (chef, 20 déc.). Le passage du noyau en production attend le verdict d'E6c (proposition 7 du coordinateur, acceptée le 20 déc.).
- Les instances paires d'ITC-2007 et les graines 301 à 303 ne sont téléchargées ou générées que **sur le serveur**, par le coordinateur, pour la mesure.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | ITC-2007 en `core` et en `full` ? | Oui, les deux, comme E6b ; si le convertisseur ne porte pas une règle de `full`, le dire dans le protocole | coordinateur |

## Prompt à donner à l'agent

Le message déposé dans `boites\codex\entree\` le 20 déc. (sujet `cx-32-e6c`).

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | mission remise par la boîte | — |
| 2026-12-20, 17 h 30 | relue : seuils identiques, 42 tests, e6_rapport fidèle sur E6b ; recette serveur conforme ; E6c lancée | acceptée |
