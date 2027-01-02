# Session du 2026-12-03 (soir) · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Suite de | `2026-12-03-etude-mot-14-banc-solveur-4.md` (matinée et après-midi) |
| État | **en cours** |

## Rapport de reprise (19 h 10)

1. Le poste a redémarré à 18 h 43 ; le serveur n'a **pas** redémarré (28 jours). Aucun processus du banc n'y tournait à 19 h 08.
2. `starts` n'était **pas** interrompue : finie à 12 h 45 (340 sur 340, `noise` complet avant `confirm`), lue et commitée à 13 h 50 (`46f0bc21`), quatre critères d'échec non atteints.
3. `improve` s'est terminée seule à 18 h 32 : 408 sur 408, 0 invalide, archive à empreinte vérifiée, voisins inchangés. Rien à relancer.
4. Dossiers de travail propres, bundles de Codex archivés, aucun message en attente dans les boîtes ; aucune mission Codex en cours.
5. **Perdu** : rien. Deux guets locaux seulement, remplacés.
6. **Décision** : aucune relance. `improve` lue contre ses critères ; CX-16 mesurée sur le serveur libre ; puis `reconfirm` lancée (132 calculs, 136 min estimées).
7. Intitulé de vos réponses : dernière fiche, « 1 oublie la suite », « 2 fais une proposition », puis « oui, j'ai envoyé le formulaire » ; l'interprétation donnée (trois personnes, version actuelle, point 3 validé) est suivie.

## Fait

| Objet | Où |
|---|---|
| `improve` lue : `etalonnage` remplit les cinq critères (médiane 0,923), marge sans échec | `REFERENCE_SOLVERS_STUDY.md` § 1 quater |
| `reconfirm` préparée, critères écrits avant, lancée | § 1 quinquies, `bench/runner/reconfirm.py` |
| CX-16 mesurée sur le serveur libre (5 répétitions) | `results/audit/2026-12-03-cx16-debits.serveur-1.jsonl` |

## Mesuré : CX-16, serveur libre, 600 000 coups, un fil

| Segments | privé 300 serré, éval./s (rapport à 1 segment) | privé 800 moyen |
|---|---:|---:|
| base `3d19840f`, sans calendrier | 53 791 | 102 664 |
| CX-16, sans calendrier | 56 149 (104,4 % de la base) | 88 550 (**86,3 %** de la base) |
| 1 | 44 706 (100 %) | 63 033 (100 %) |
| 4 | 32 587 (72,9 %) | 39 669 (62,9 %) |
| **8** | 24 553 (**54,9 %**) | 29 947 (**47,5 %**) |
| 16 | 18 068 (40,4 %) | 19 625 (31,1 %) |

**Point d'arrêt du plan franchi sur une instance sur deux** (perte de 52,5 %, seuil 50 %), et le critère « à 5 % près sans calendrier » n'est **pas tenu** sur le privé 800 (−13,7 %). CX-16 **n'est pas fusionnée**. Décision du chef : question 1.

## Recherche (branche `etude/mot-14-recherche`)

| Objet | Où |
|---|---|
| Fiches R1 à R6 et bibliographie (30 entrées : 19 vérifiées, souvent par passages, 10 en résumé, 1 à vérifier) | `docs/recherche/` |
| Compilateur de modèle (§ 10) et réoptimisation (§ 11), équations, **sans code** | `docs/MODELE_MATHEMATIQUE.md` |
| Brief de Claude n° 2 | `..oites\claude-2\BRIEF-MOT-14-recherche.md` (hors dépôt) |
| CX-17, CX-18, CU-03 préparées et déposées **« ne pas commencer »** | `bench/tasks/`, boîtes |

Mesure de graphe (aucun code nouveau) : voisinage à 1 saut ≈ 40 séances ; à 2 sauts **48 à 97 %** de l'instance (médiane).

## À faire à la reprise

1. `reconfirm` (serveur, 132 calculs ; lue contre le § 1 quinquies ; archive `resultats-reconfirm.tar.gz`). 2. Décision du chef sur CX-16/CX-17 et sur les feux verts. 3. Relire les livrables de Claude n° 2.


## Clôture (19 h 30) : feux verts et répartition

Le chef : « Je valide ta proposition » (CX-17), et demande la répartition entre deux abonnements Claude, Codex et Cursor. CX-17 lancée à 19 h 24. Pour CX-18, CU-03 et les § 10 et § 11 du modèle, la confirmation est dans le prompt que le chef colle : il l'efface s'il n'est pas d'accord.

| Agent | Maintenant | Ensuite | Écrit seulement dans |
|---|---|---|---|
| **Claude n° 1** (coordinateur) | recette de CX-17, `reconfirm`, serveur | pilote le banc, mesure CX-17, protocole | banc, contrat, fiches |
| **Claude n° 2** | brief `..\boites\claude-2\` : R3, R2, R4, R6, puis R1, R5, modèle | — | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` (branche `etude/mot-14-recherche`) |
| **Codex** | CX-17 (`etude/mot-14-segments`) | CX-18 (`bench/moves/`), puis CX-19 (réparation) | `bench/kernel/`, `bench/moves/` |
| **Cursor** | CU-03 (maquette d'interaction) | CU-02 (page méthodologie) | `dashboard/` |

Prompt de reprise : `docs/sessions/PROMPT-REPRISE-2026-12-04.md`.
