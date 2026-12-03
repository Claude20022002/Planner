# MOT-14 · Essai d'OR-Tools (Java) dans le service du solveur : preuve et explication d'infaisabilité

| | |
|---|---|
| Branche | `etude/mot-14-ortools-java`, depuis `fix/mot-14-score-stable` (`17f16d79`) |
| Accord | chef, 3 déc. 2026 : essai **mesuré, sans fusion** (dépendance majeure : la fusion serait une autre décision) |
| Constat visé | M2 de l'audit : le service ne dit jamais « impossible », ni pourquoi |

## Ce que l'essai fait

1. `POST /timetables/preuve` : même corps que `POST /timetables`, réponse synchrone en 10 s au plus. Verdict `INFAISABLE` (prouvé), `PAS_DE_PREUVE` (la relaxation a une
   solution : **ne dit pas** que le problème est faisable) ou `INDETERMINE` (temps écoulé).
2. Relaxation : créneaux et campus, sans salles exactes ; régimes, suivants, indisponibilités, conflits d'enseignants et de groupes, minutes par jour, trajet, condition de Hall sur les
   familles de salles. Les contraintes déclarées sont ignorées : retirer des règles ne peut pas rendre fausse une preuve d'infaisabilité.
3. Raisons immédiates : leçon sans salle recevable, sans créneau recevable.
4. Explication : plus petit ensemble de ressources qui suffit à l'impossibilité (QuickXplain sur des groupes : un enseignant, ses indisponibilités, un groupe, une famille de salles),
   dans le temps restant ; un ensemble non minimal est annoncé comme tel.

## Ce qui change

| Fichier | Changement |
|---|---|
| `solver/pom.xml` | `com.google.ortools:ortools-java`, version de l'oracle Python du banc ; bibliothèques décompressées au démarrage (`requiresUnpack`) |
| `solver/Dockerfile` | image d'exécution `eclipse-temurin:21-jre` (glibc) à la place d'Alpine (musl), que les bibliothèques natives ne prennent pas |
| `solver/.../preuve/` | `Relaxation`, `Explication`, `PreuveController` ; aucune ligne du calcul existant |

Planner n'appelle rien de nouveau. Un calcul de preuve à la fois (429 sinon).

## Mesures qui décideront

Taille de l'image, temps de démarrage, mémoire du conteneur (640 Mio, tas et natif), temps de preuve et d'explication sur les quatre variantes infaisables (S1 à S4), `comp01`, et
**aucune preuve** sur les instances faisables par construction (synthétiques, supérieur privé). Les 60 tests Java restent verts.

## Écarté

Remplacer Timefold par CP-SAT (le noyau Java fait mieux comme départ) ; littéraux d'hypothèse de CP-SAT (les contraintes conditionnelles perdent la propagation des cliques, donc la
preuve rapide).

## Résultats (3 déc. 2026, poste chargé : ordres de grandeur ; image `planner-solver:mot-14-ortools`, 1,5 CPU, 640 Mio)

| Mesure | Résultat |
|---|---|
| Tests Java | 68 verts (60 existants, 8 nouveaux) |
| Image | 349 → 578 Mo (Alpine → Ubuntu, et bibliothèques natives) ; JAR 148 Mo si l'on garde les quatre autres plateformes, 62 Mo sans |
| Infaisables | 17 prouvés sur 17 (quatre variantes de S1 à S4, et `comp01` avec capacité dure) |
| **Par quoi** | **les 17 par des contrôles sans bibliothèque** (`Comptages` et raisons immédiates) : moins de 0,1 s, hors tout premier appel. CP-SAT les prouvait aussi (0,2 à 3 s, 9 s avec l'explication) mais n'en prouve **aucun de plus** |
| Explication | une seule raison à chaque fois ; pour `comp01` : 64 séances ne vont que dans deux salles, 60 places |
| Fausses preuves | 0 sur les instances faisables par construction (synthétiques, supérieur privé de 125 à 930 leçons, un et deux campus) qui ont rendu une réponse |
| Instances faisables | relaxation rarement résolue en 5 s dès 200 leçons : `INDETERMINE`. La limite de temps est dépassée jusqu'à 4 s (présolution) |
| **Mémoire** | 160 Mio au démarrage, puis croissance native d'appel en appel : 440 à 480 Mio après S4, 620 à 640 Mio sur S6, **et le service s'arrête** (tas à 35 %, deux arènes) |

Erreur corrigée en route : la première version disait « minimale » une explication dont un essai avait été coupé par le temps (`comp01`, deux raisons au lieu d'une). Le comptage
indépendant l'a montré ; `minimal` n'est plus vrai que si chaque retrait a rendu la relaxation possible.

## Conclusion proposée (au chef)

1. **Les contrôles de comptage et les raisons immédiates, sans dépendance**, sont le vrai gain sur M2 : à porter dans le service ou dans Planner, avec leurs phrases.
2. **OR-Tools n'est pas justifié par les cas connus.** Toutes nos variantes infaisables sont des tiroirs trop pleins ; il faut d'abord un corpus d'infaisables que les comptages ne voient pas
   (conflits croisés, trajets, plafonds). Tant qu'il n'existe pas, garder CP-SAT comme oracle du banc, hors produit.
3. S'il se justifie un jour : **jamais dans le processus de Timefold** (un grand problème ferait tomber les calculs en cours), et **seulement si le noyau échoue** à trouver un planning valide.

Limites : variantes fabriquées, un seul tirage par cellule, machine partagée avec un agent ; contraintes déclarées ignorées ; les instances situées après l'arrêt du service ont été
reprises dans un conteneur neuf ; `S6-tight` à deux campus n'a pas de mesure.
