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
