# MOT-14 · Protocole expérimental

| | |
|---|---|
| État | **BROUILLON, non figé** (3 décembre 2026). Le gel est un commit à part, avant toute campagne de verdict ; toute modification après le gel est datée au § 9 |
| Contrat | [BENCHMARK_CONTRACT.md](../bench/BENCHMARK_CONTRACT.md) v1.1 |
| Audit | [SOLVER_AUDIT.md](SOLVER_AUDIT.md) |

## 1. Question et versions mesurées

Évaluer le solveur de Planner en rapidité, précision, complexité, stabilité et qualité de décision. Deux versions, mêmes instances, mêmes réglages :
`planner` (`main`, `dd5401c8`) et `planner-fix` (`fix/mot-14-score-stable`, `17f16d79`). **La note porte sur `planner-fix`** (chef, 3 déc.) ;
l'écart avec `planner` est publié.

## 2. Hypothèses falsifiables

| N° | Énoncé | Réfutée si |
|---|---|---|
| H1 | `t_total ≈ a·n^b` avec b ≤ 2, n = leçons × créneaux × salles | l'IC à 95 % de b est entièrement au-dessus de 2 |
| H1 bis | le temps jusqu'à la première solution faisable suit la même loi | idem, sur `t_first` (`t_total` est en partie imposé par les règles d'arrêt, constat M1) |
| H2 | zéro violation dure ni leçon non placée sur toute réponse **annoncée faisable** | une seule exécution `invalid` |
| H3 | gap unifié ≤ 3 % (médiane) à la limite de temps, S1 à S5 | médiane > 3 % sur un scénario où la borne est **informative** (§ 5) |
| H4 | une instance infaisable est déclarée infaisable, jamais faisable, en moins de 30 s | une déclarée faisable, ou aucune preuve rendue |
| H5 | une réoptimisation coûte ≤ 20 % d'une résolution à froid et change ≤ 10 % des affectations non touchées | médiane au-dessus de l'un des deux seuils |
| H6 | sous permutation des données : CV du temps < 10 %, dispersion (IQR / médiane) de l'objectif < 1 % | l'une des deux dépassée sur plus d'un quart des instances |

## 3. Instances

Scénarios S1 à S6 et tensions du contrat. **Calibration** : graines 1 à 99, jamais dans le verdict. **Verdict** : graines 1 000 à 1 009 (dix par cellule).
Un campus partout, plus deux campus sur S2 et S3 (constat C1). Profil `core` pour toute comparaison ; `full` pour `planner*` et CP-SAT, en annexe.

## 4. Machine et réglages

- Machine du chef, une mesure à la fois, aucun agent actif, charge relevée avant chaque campagne. **Une campagne ne démarre pas si la charge dépasse 10 %** pendant 60 s.
- Solveur de Planner : conteneur neuf par calcul, profil `vps` (1,5 CPU, 640 Mio, sans échange), un calcul d'échauffement écarté, un fil (le service n'en a qu'un).
- Oracles : 1 fil (comparaison équitable) et 8 fils (borne). Ils tournent hors conteneur : leur temps n'est comparé à celui de Planner qu'à titre indicatif.
- Limites : S1 30 s, S2 45 s, S3 à S6 60 s. Temps imposé de l'extérieur. Le temps de lecture de la trajectoire (200 ms) borne la précision de `t_first` et `t_best`.

## 5. Bornes

B = la plus grande borne inférieure valide obtenue pour l'instance et le profil, toutes exécutions confondues, plus une **longue résolution CP-SAT** (600 s, 8 fils) sur S1 à S3.
Une borne est dite **informative** si le meilleur objectif connu et elle sont à moins de 25 % l'un de l'autre. Sinon le gap est publié avec la mention « borne faible » et
n'entre ni dans H3 ni dans la note de qualité : il est remplacé par l'écart au meilleur objectif connu (`S / S_best − 1`), présenté comme tel.

## 6. Campagnes

| N° | Plan | Exécutions (Planner) |
|---|---|---|
| E1 | micro-instances à optimum énuméré, 20 cas, deux versions | 40 |
| E2 | S1 à S6 × 3 tensions × 10 graines, deux versions ; oracles 1 fil jusqu'à S4 | 360 + 240 |
| E3 | un facteur à la fois autour de S3, puis hypercube latin de 40 points, `planner-fix` | 100 |
| E4 | trajectoires d'E2 ; points à 1, 2, 5, 10, 30, 60 s ; intégrale primale | 0 de plus |
| E5 | 4 variantes infaisables × 2 tailles × 5 graines, cas limites, entrées malformées, deux versions | 110 |
| E6 | 30 répétitions et 20 permutations sur S1-tight, S2-medium, S3-medium, `planner-fix` | 150 |
| E7 | 4 perturbations × S2, S3 × 5 graines, à froid et à chaud | 80 |
| E8 | relations métamorphiques sur S1 et S2, 10 graines (ajout et relâche de contrainte, poids × λ, renommage, permutation) | 120 |

La durée est estimée par `python -m bench.runner <campagne> --estimate` et annoncée au chef avant chaque lancement.

**E8, lecture.** Les relations portent sur l'**optimum**. Le solveur étant heuristique, une relation violée par ses valeurs n'est une faute que si elle dépasse la dispersion
mesurée en E6 ; les relations sont aussi vérifiées exactement sur l'oracle, aux tailles où il prouve l'optimum.

## 7. Agrégation

Formules du contrat, § 4 et § 6. Comparaisons : Wilcoxon apparié sur les mêmes instances, delta de Cliff, correction de Holm ; profils de Dolan et Moré. Aucun gap n'est moyenné
entre statuts différents ; aucun échec n'est écarté.

## 8. Note sur 100

**Porte** : une exécution annoncée faisable et INVALIDE met son scénario à 0 et le verdict à « NON FIABLE ».

| Critère | Poids | Formule |
|---|---|---|
| Temps | 20 | par scénario S1 à S5 : `max(0, 1 − max(0, P95 / cible − 1) / 4)`, moyenne ; cibles 1, 3, 10, 30, 60 s |
| Qualité | 25 | par exécution : gap ≤ 1 % : 100, ≤ 3 % : 80, ≤ 5 % : 60, ≤ 10 % : 30, au-delà : 0 ; sans solution : 0 ; moyenne sur S1 à S5 (borne informative, sinon § 5) |
| Contraintes | 20 | part des réponses annoncées faisables sans violation × part des infaisables **prouvées** (E5) |
| Scalabilité | 15 | 10 × (rang du plus grand scénario tenant sa cible) / 6 + 5 × `max(0, min(1, 3 − b))` |
| Robustesse | 10 | moyenne de : part d'E5 sans plantage ni 500, part d'E6 dans les seuils de H6 |
| Réoptimisation | 10 | moyenne de : `max(0, 1 − rapport chaud/froid)`, `max(0, 1 − part d'affectations changées / 0,5)` |

Chaque note porte son IC et son nombre d'exécutions.

**Avertissement écrit d'avance.** M1 (plancher de temps) et M2 (aucune preuve) rendent deux notes basses **par conception** : le rapport montrera, à côté de la note, ce que chacune devient si
le défaut est corrigé (temps : `t_best` au lieu de `t_total` ; contraintes : sans le facteur infaisable).

## 9. Journal des modifications

- 3 déc. : version notée tranchée ; exécution sur le serveur partagé ([SERVER_PROFILE.md](SERVER_PROFILE.md)) ; prompt v2 reçu : contextes, tableaux couvrants et H7 à ajouter avant le gel.
- 3 déc. : brouillon. En attente du pilote (graines 1 à 3) et de la réponse du chef sur la version notée et les créneaux de machine libre.

## 10. Limites connues

Instances synthétiques ; semaine type, pas de semestre ; conflits par groupe et non par élève ; une seule machine, portable ; le verdict vaut pour le service, pas pour toute la chaîne
(Planner revérifie chaque séance au déploiement) ; pas de contraintes déclarées dans la comparaison aux oracles.
