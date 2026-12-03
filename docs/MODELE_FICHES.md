# MOT-14 · Modèle : noyau, modules, fiches de contraintes, traçabilité

3 décembre 2026. Suite de [MODELE_MATHEMATIQUE.md](MODELE_MATHEMATIQUE.md) (équations, bornes, écarts). Prototype : `proto/`. Questions citées : `docs/enquete/QUESTIONNAIRE.md` (branche `etude/mot-14-enquete`).
**Source** : C = contrat (code de règle), D = décision du chef, H = **hypothèse provisoire** (aucune réponse de terrain à ce jour), Q = question du questionnaire qui la confirmera.
Discipline : une règle nouvelle entre **ici**, puis dans `proto/`, puis seulement en ticket pour le solveur (décision du 3 déc.). La démarche par étapes fixes suit les articles OptiMUS ([2402.10172](https://arxiv.org/abs/2402.10172), lu en partie : préparation, formulation, code, exécution, corrections) ;
leurs causes d'échec, **modélisation fausse 43 à 63 %** puis contraintes oubliées 13 à 36 %, justifient les contrôles par énumération plutôt que par relecture. Le modèle écrit par un modèle de langage n'est jamais tenu pour juste sur sa seule relecture.

## 1. Ensembles et indices

| Symbole | Sens | Noyau ou module | Dans le prototype |
|---|---|---|---|
| $E$, $G$ (feuilles), $U=E\cup G$ | enseignants, groupes les plus fins | noyau | `U`, `NG`, `de[u]` |
| $M$ (cours), $e$ (enseignement), $L$ (séances) | modules, composantes d'un groupe, séances | noyau | `seances[e]`, `cm_puis` |
| $R$, $T_R$ (types), $K$ (sites) | salles, types de salle, campus | noyau | `salles_possibles`, `campus` |
| $J$, pas de temps $S$ (créneaux de la grille) | jours, départs possibles | noyau (pas fin : module **horaires**) | `jour`, `debut`, `fin` |
| $W$, périodes $\pi$, masques $A$ | semaines, périodes, semaines actives | module **calendrier** (validé, non codé) | — |
| contraintes déclarées | règles ajoutées par l'école | module **règles déclarées** | refusées |
| marge $(\rho,p,\kappa)$ | tolérance de capacité | module **marge** (codé) | `limite`, `cout_salle` |

Paramètres (volumes, durées, capacités, marge, disponibilités, dates, coûts) : [MODELE_MATHEMATIQUE.md](MODELE_MATHEMATIQUE.md) § 2 et § 5.

## 2. Variables : choix justifié

Binaires $y_{\ell s}$ (créneau), $z_{\ell r}$ (salle), $x_{\ell sr}$ (les deux), reliées par des sommes, et entiers $c_\ell, r_\ell$ pour relire la solution (`proto/modele/base.mzn`). Conflits par **cases** (intervalles élémentaires) : au plus une séance par personne, par salle et par case.
**Mesuré** : une première écriture à intervalles et tables (`element`, `disjunctive`) n'avait aucune relaxation utile (S1-easy : 430, borne 0) ; l'écriture binaire **prouve l'optimum 72** de S1-easy en 62 s sur 4 fils (`proto/ECARTS.md`, E2). Un seul jeu de contraintes pour CP-SAT, Chuffed, Gecode et HiGHS ; h04 à h10 sont dans les domaines.
Prix : $x_{\ell sr}$ croît comme séances × créneaux × salles (2,3 millions à S6). Écriture **indépendante** de `bench/adapters/cpsat` (intervalles optionnels) et de `bench/adapters/milp_model.py` (affectation seule), pour que les modèles se contrôlent entre eux.

## 3. Objectif

Lexicographique : dur, puis moyen (indispensable), puis $C$ (somme pondérée). Le prototype ne tient que dur et $C$ : sans contrainte déclarée, le moyen est nul. Les poids sont des **hypothèses** (défauts de Planner) ; E1 et E2 les mesureront.

## 4. Fiches

« Vérif. » : règle du vérificateur indépendant (`bench/verifier`) ; « Test » : ce qui l'a confirmée pour le **prototype**.

| Id | Contrainte | Formule | Nature, poids | Source | Vérif. | Prototype | Test |
|---|---|---|---|---|---|---|---|
| H01 | une salle, une séance à la fois | $r_\ell = r_{\ell'} \ne\varnothing \Rightarrow \neg\,\mathrm{ov}$ | dur | C, Q D2 | h01 | `h_salles` | énumération, 4 solveurs |
| H02, H03 | une personne, une séance à la fois | `disjunctive`$_u$ | dur | C, Q D1 | h02, h03 | `h_personnes` | idem |
| H04 | effectif ≤ limite | $n_\ell\le\bar q_{r_\ell}$ | dur | C § 3.6, D, Q D3, D4 | h04 | domaine | idem, marge comprise |
| H05 à H07 | type, équipements, salle en présentiel | domaine de $r_\ell$ | dur | C, Q D2 | h05 à h07 | domaine | idem |
| H08 à H10 | régime, deux créneaux, indisponibilité | domaine de $s_\ell$ | dur | C, Q D1 | h08 à h10 | domaine | idem |
| H11 | minutes par jour et par personne | $\sum du_\ell [j_\ell=j]\le M_u$ | dur | C, Q D1 | h11 | `h_journee` | idem |
| H12 | trajet entre campus | $[k\ne k', j=j'] \Rightarrow a_{\ell'}-b_\ell\ge\tau$ | dur | C, Q D1 | h12 | `h_trajet` | idem, deux campus |
| S01 | un campus par jour | $(\lvert\{k\}\rvert-1)^+$ | souple 10 (H) | C, Q E1 | s01 | `s_campus` | idem |
| S02 | jours distincts | $\binom m2$ | souple 20 (H) | C, Q D2, E1 | s02 | `s_jours` | idem |
| S03 | CM avant TD | paires inversées | souple 5 (H) | C, Q D2 | s03 | `s_cm` | idem |
| S04 | peu de trous, étudiants | rangs vides | souple 5 (H) | C, Q D1, E1 | s04 | `s_trous` | idem |
| S05, S06 | vœux | éviter 3, préférer 1 | souple (H) | C, Q D1, E2 | s05, s06 | `cout_creneau` | idem |
| S07, S08 | salle utile, taille | 5, 1 par 10 places | souple (H) | C, Q E2 | s07, s08 | `cout_salle` | idem |
| S09 | même salle à la suite (profil `full`) | voisines ≤ 30 min | souple 2 (H) | C, Q D2 | s09 | `s_changement` | idem |
| S10 | marge de capacité | convexe 2, 6, 18 | souple (D) | D, Q D3 | s10 | `cout_salle` | idem |
| M1 | plages, plafonds, répartition, ensemble (règles déclarées) | contrat § 3.4 | dur, **moyen** ou souple | C, Q G1 | d_* | refus | à écrire |
| M2 | dates par groupe et par cours | § 5.2 | dur | D, Q P1, C5, C6 | contrat v1.3 | — | à écrire |
| M3 | heures tenues | manque $m_e$ | **moyen** | D, Q P1 | v1.3 | — | à écrire |
| M4 | plafond hebdomadaire | $\sum du\le H_u$ | à décider | H, Q D1 | — | — | à écrire |
| M5 | trous des enseignants | comme S04 | souple, poids inconnu | H, Q D1, E1 | — | — | à écrire |
| M6 | pause déjeuner | jamais de séance couvrant toute la plage | dur ou souple | H, Q D1 | — | — | à écrire |
| M7 | heures à la suite | plafond de suite (d_plafond) | dur ou souple | H, Q D2 | d_plafond | — | à écrire |
| M8 | stabilité | coût de changement | souple, poids inconnu | H, Q D5, E1 | — | — | à écrire |
| M9 | conflits par étudiant (options) | seuil de conflits | dur ou souple | H, Q P4 | — | — | à écrire |
| M10 | choix de l'enseignant (F-2) | $t_\ell$ variable | à décider | H, entretien | — | — | à écrire |
| M11 | examens | séances de plus | à décider | H, Q P4 | — | — | à écrire |

## 5. Taille estimée, S1 à S6 (tension moyenne, graine 1, *fait*)

| | Séances | Créneaux | Salles | $\lvert U\rvert$ | $x_{\ell sr}$ | $y+z$ (variables hybrides) | Arêtes du graphe | Paires à salle commune | Compteurs du noyau |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 | 44 | 40 | 5 | 9 | 2 807 | 1 702 | 724 | 310 | 1 120 |
| S2 | 125 | 40 | 10 | 27 | 15 682 | 5 045 | 2 234 | 2 558 | 2 960 |
| S3 | 244 | 40 | 20 | 54 | 60 232 | 10 622 | 4 449 | 9 807 | 5 920 |
| S4 | 403 | 40 | 30 | 90 | 148 176 | 18 827 | 7 380 | 26 873 | 9 600 |
| S5 | 787 | 40 | 60 | 180 | 574 260 | 44 466 | 14 206 | 102 837 | 19 200 |
| S6 | 1 548 | 40 | 120 | 360 | 2 250 456 | 118 176 | 27 454 | 398 611 | 38 400 |

Le prototype crée $x_{\ell sr}$ : **au-delà de S3, la mémoire de la traduction MiniZinc est à mesurer**. Il n'est pas destiné à S5 et S6 (étape 3, point 3 : meilleure solution et borne, sans optimum).

## 6. Traçabilité : questionnaire → modèle → test

| Question | Élément du modèle | Test qui le vérifie | État |
|---|---|---|---|
| D1, D2 (règles) | H01 à H12, S01 à S09, M4 à M7 : dur ou souple | `proto/tests`, énumération | **hypothèse provisoire** (dur et souple actuels) |
| D3, D4 | H04, S10 | `test_limit`, `test_surplus_matches_contract_examples`, énumération avec marge | décision du chef, à confronter |
| E1, E2 | poids $w_k$ | `bench/analysis` (relation métamorphique, à écrire) | hypothèse provisoire |
| P1, C5, C6, P5 | M2, M3 | à écrire (contrat v1.3) | **décision du chef** pour les dates, hypothèse pour le reste |
| C2, C3 | $S$, $d_\ell$ | domaine, `test_empty_domain_is_infeasible` | hypothèse |
| P4 | M9, M11, feuilles, sites | à écrire | hypothèse |
| B1, C4 | horizon, modèle A | à écrire | hypothèse |
| A3, F2 | tailles et tensions des instances | générateur (profil 94 % supposé, CX-07) | hypothèse |
| D5 | M8 | à écrire | hypothèse |
| B2, B3, F4 | temps cibles, stabilité | protocole | hypothèse |

Tant qu'une ligne est « hypothèse provisoire », aucune performance n'est annoncée comme validée pour une école.
