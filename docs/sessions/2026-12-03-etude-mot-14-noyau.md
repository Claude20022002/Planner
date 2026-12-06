# Session du 3 décembre 2026 · MOT-14 · CX-09

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, étude demandée par le chef |
| Branche | `etude/mot-14-noyau` |
| Dossier | `..\travaux-planner\mot-14-noyau` |
| Dernier commit de code | `4082f9d4` |

## Objectif et plan

Implémenter le noyau Java 17, contrôler son score, puis mesurer la faisabilité et le coût. Le plan de départ `fd6f1508` fixe le périmètre dans [TASK-CX-09](../../bench/tasks/TASK-CX-09-java-kernel.md) et [l’étude des solveurs](../REFERENCE_SOLVERS_STUDY.md).

## Fait

`4082f9d4` ajoute les données denses, le delta, le recalcul indépendant, la construction IFS et le recuit à dur nul. Les voisinages couvrent le déplacement, l’échange, la chaîne de Kempe, le changement de salle et le couplage. L’adaptateur accepte un indice de départ, publie la trajectoire et vérifie les profils core et full.

## Vérifié

- 21 tests réussis en 30,92 s avec `..\bench-venv\Scripts\python.exe -Bm pytest bench/kernel -q`. Le recalcul complet a contrôlé 360 000 coups sur les 18 parcours S1/S2 à deux campus. Les 300 affectations aléatoires concordent avec les 23 compteurs du vérificateur, chacun exercé avec une valeur non nulle.
- Les 24 essais sans indice initial ont chacun rendu un témoin faisable. Le noyau, le recalcul complet Java et le vérificateur Python se sont accordés sur leurs coûts. Les coûts sont ceux du profil core. La limite de 60 s s’applique au calcul supervisé. La vérification finale porte le total au plus à 60,24 s sur ces essais.
- Débit mesuré sur un poste partagé de 6 cœurs et 12 processeurs logiques, à un fil de recherche. La charge CPU globale moyenne par essai s’étend de 59,9 à 76,0 %. S4-tight graine 101, 234 971 évaluations/s · S4-tight graine 102, 237 344 évaluations/s · S3-medium graine 101, 303 681 évaluations/s · S3-medium graine 102, 281 042 évaluations/s. La référence de 8 000 évaluations/s de Timefold provient de l’audit antérieur. Elle n’a pas été remesurée dans la même campagne.

| Instance | C, graine 101 | C, graine 102 | Premier témoin 101 / 102 (s) | Timefold corrigé, C publié |
|---|---:|---:|---:|---:|
| S3-tight | 364 | 367 | 0,183 / 0,176 | 1 412 / 1 399 |
| S4-tight | 582 | 642 | 0,159 / 0,160 | aucun |
| S5-tight | 1 154 | 1 238 | 0,253 / 0,253 | — |
| S6-tight | 2 342 | 2 466 | 0,431 / 0,503 | — |
| comp03 | 1 199 | 1 183 | 0,135 / 0,165 | 3 533 |
| comp05 | 1 418 | 1 521 | 0,121 / 0,129 | aucun |
| comp07 | 2 631 | 2 623 | 0,154 / 0,306 | 4 641 |
| comp13 | 2 054 | 2 038 | 0,138 / 0,131 | 3 352 |
| comp17 | 1 653 | 1 666 | 0,125 / 0,203 | 3 995 |
| S3-easy | 103 | 119 | 0,117 / 0,194 | 163 |
| S4-easy | 209 | 219 | 0,132 / 0,137 | 390 |
| S3-medium | 206 | 224 | 0,165 / 0,119 | — |

## État, écarts et suite

CX-09 est livré pour relecture et recette par le coordinateur. Les métadonnées Git du dépôt partagé sont en lecture seule dans le bac à sable. Le bundle a été constitué et vérifié depuis un dépôt isolé disposant de la même base. Le delta traite seulement les compteurs touchés. Le travail par mutation varie avec les ressources et les relations CM/TD/TP de la leçon, les intervalles qui se chevauchent et la longueur de ses agendas journaliers. Les contraintes déclarées sont refusées. Le noyau rend un témoin et son coût vérifié lorsque la recherche en trouve un. Il ne produit pas de borne d’optimalité ni de preuve d’infaisabilité. Les comparaisons Timefold reprennent les chiffres publiés dans la mission, sur le jeu de développement.

1. Filtrer et guider les coups à partir des occupations et des pénalités les plus coûteuses, en priorité sur S5/S6 où le débit descend à environ 111 000–117 000 évaluations/s.
2. Concentrer les chaînes et les couplages sur un voisinage de leçons pénalisées et évaluer le gain de coût à budget égal.
3. Comparer plusieurs départs sur des graines neuves à budget constant avant de régler une règle de sélection.

## Rejouer ou intégrer

Depuis le dossier d’intégration, importer le bundle dans le dépôt et relancer la recette avant de fusionner le lot.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx09.bundle" refs/heads/etude/mot-14-noyau
..\bench-venv\Scripts\python.exe -Bm pytest bench/kernel -q
..\bench-venv\Scripts\python.exe -B -m bench.kernel.mesures S3-tight S4-tight S5-tight S6-tight comp03 comp05 comp07 comp13 comp17 S3-easy S4-easy S3-medium --seconds 60 --cbctt '..\instances-publiques\cbctt' --sortie 'bench/.local/kernel/cx09-relecture.jsonl'
```

Une fois les lots relus, le chef publie la branche d’intégration.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

Reprends MOT-14 après CX-09. Lis AGENTS.md, la mission d’équipe MOT-14, le contrat du banc, TASK-CX-09 et cette fiche. Importe le bundle CX-09 sur la branche d’intégration et relance la recette Java. Compare les coûts et débits sur les graines de développement, puis réserve les graines de verdict à une campagne distincte. Évalue le prochain essai avec le coordinateur. Une seule mesure lourde à la fois. Les instances CB-CTT paires restent scellées.
