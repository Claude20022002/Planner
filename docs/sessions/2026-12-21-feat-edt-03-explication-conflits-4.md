# Session du 21 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT, studio de planification, lot A, R-A3 |
| Dossier de travail | `..\travaux-planner\edt-03-codex` |
| Dernier commit | `0bd8fedc`, fusion locale de `origin/main` après R-A2b (`e1312af1`) |

## Objectif et plan

Mesurer le coût du diagnostic de placement et remettre trois budgets au chef avant son raccordement. [Conception EDT-03](../conception/emploi-du-temps/edt-03-explication-conflits.md)

## Fait

Le banc Java prend un problème produit directement à partir du générateur EDT-09, graine 2035. Huit puis cent promotions de 120 étudiants produisent 168 puis 2 100 séances sur 30 créneaux, avec 20 puis 250 salles. Le jeu reprend les CM éventuellement réunis, les TD et les TP emboîtés, le co-enseignement et les réservations de salles. Il ajoute des capacités et types de salles, deux campus et une séance spécialisée difficile par tranche de quatre promotions. Le vacataire spécialisé est indisponible toute la semaine et les deux laboratoires spécialisés sont bloqués. Ces cas contrôlés donnent des candidats à réfuter sur les deux moteurs. Le jeu sert à mesurer leur coût. Les TD à distance du jeu de 960 étudiants sont conservés. À 12 000 étudiants, la comparaison directe utilise le présentiel après le relais observé sur la variante mixte.

Chaque moteur calcule une solution finale par taille, en 8 s ou 15 s de budget de calcul. Le banc Java vérifie le moteur effectivement utilisé et mesure chaque budget sur ce même résultat. Trois tours de chauffe précèdent les répétitions qui alternent les budgets, 21 à 960 étudiants et 11 à 12 000 étudiants pour la comparaison directe. Le chronomètre couvre `RecherchePlacements.verifier` et exclut la sérialisation. Les octets UTF-8 sont ceux du JSON compact Java du résultat et de son diagnostic éventuel, hors enveloppe HTTP et compression. La part indéterminée est calculée sur toutes les séances incomplètes de toutes les répétitions. Le banc vérifie que le placement et le score sont restaurés.

## Mesures Java

Poste AMD Ryzen 5 5500U, OpenJDK 23.0.2, compilation pour Java 21, tas maximal de 768 Mio, quatre processeurs visibles par la JVM. Le p95 est le 20e temps sur 21 ou le 11e sur 11 après tri. La borne de temps est vérifiée entre les analyses. Une analyse entamée peut se terminer après l'échéance.

### 960 étudiants, 168 séances

Le calcul puis la lecture de l'état final ont pris 8 382,10 ms pour Timefold et 162,71 ms pour le Noyau. Les deux résultats avaient deux séances incomplètes. Timefold a terminé à `-4hard/0medium/-237soft`, le Noyau à `0hard/0medium/-2213soft`.

| Moteur | Budget | Médiane / p95 du diagnostic (ms) | Candidats | `motif_non_etabli` | JSON avant → après (octets) |
|---|---|---:|---:|---:|---:|
| Timefold | Actuel | 539,85 / 652,98 | 120 | 0/2 (0 %) | 8 597 → 86 557 |
| Timefold | Prudent | 270,64 / 323,91 | 60 | 1/2 (50 %) | 8 597 → 47 663 |
| Timefold | Moyen | 543,33 / 593,17 | 120 | 0/2 (0 %) | 8 597 → 86 557 |
| Timefold | Large | 549,62 / 642,59 | 120 | 0/2 (0 %) | 8 597 → 86 557 |
| Noyau | Actuel | 522,21 / 627,84 | 120 | 0/2 (0 %) | 7 938 → 85 904 |
| Noyau | Prudent | 266,61 / 308,87 | 60 | 1/2 (50 %) | 7 938 → 47 010 |
| Noyau | Moyen | 512,70 / 604,70 | 120 | 0/2 (0 %) | 7 938 → 85 904 |
| Noyau | Large | 520,57 / 596,75 | 120 | 0/2 (0 %) | 7 938 → 85 904 |

### 12 000 étudiants, 2 100 séances en présentiel

Avec 15 s de calcul, Timefold s'est arrêté après 287 étapes de construction. Le calcul et la lecture finale ont pris 15 781,00 ms et laissé 1 817 séances incomplètes. Le Noyau a rendu un résultat en 641,00 ms avec 25 séances incomplètes. La mesure quantifie le diagnostic des résultats obtenus sous cette durée courte. La qualité du placement avec la durée automatique de production reste à mesurer.

| Moteur | Budget | Médiane / p95 du diagnostic (ms) | Candidats | `motif_non_etabli` | JSON avant → après (octets) |
|---|---|---:|---:|---:|---:|
| Timefold | Actuel | 1 763,37 / 2 139,79 | 200 | 1 814/1 817 (99,83 %) | 99 440 → 374 150 |
| Timefold | Prudent | 503,59 / 509,65 | 51–60 | 1 816–1 817/1 817 (99,99 %) | 99 440 → 257 496–296 365 |
| Timefold | Moyen | 1 506,24 / 1 508,85 | 159–180 | 1 815/1 817 (99,89 %) | 99 440 → 335 258 |
| Timefold | Large | 5 005,23 / 5 011,33 | 500–539 | 1 743–1 755/1 817 (96,41 %) | 99 440 → 415 604–450 733 |
| Noyau | Actuel | 3 038,64 / 3 103,45 | 40–55 | 25/25 (100 %) | 92 068 → 94 220 |
| Noyau | Prudent | 529,91 / 578,32 | 5–8 | 25/25 (100 %) | 92 068 → 94 219 |
| Noyau | Moyen | 1 526,25 / 1 603,23 | 17–25 | 25/25 (100 %) | 92 068 → 94 220 |
| Noyau | Large | 5 040,18 / 5 067,03 | 67–81 | 24/25 (96 %) | 92 068 → 133 091–133 092 |

Le TP spécialisé a 60 candidats. Sur le grand résultat du Noyau, les budgets de 500 ms, 1,5 s et 3 s s'arrêtent avant d'en établir le refus. La borne actuelle a dépassé 3 s de 103,45 ms au plus dans cette série.

### Variante mixte à 12 000 étudiants

Lancée avec le troisième argument de `problemeDiagnostic` à `true`. Timefold a terminé sa construction avec 297 étapes en 15 s, laissant 1 807 séances incomplètes. À 200 essais et 3 s, le diagnostic a examiné les 200 candidats à chaque passage, laissé 1 804 séances sur 1 807 au motif indéterminé (99,83 %) et pris 1 742,44 ms en médiane, 2 108,21 ms au p95. Le JSON est passé de 99 409 à 373 225 octets.

Sur le même jeu, le Noyau a affecté la salle 112 à `S0130`, un TD à distance. Le contrôle Java a rejeté cette salle car seules les valeurs sans salle sont admises pour ce TD. Le moteur a relayé le calcul vers Timefold. Le banc a arrêté la série Noyau de cette variante pour éviter d'attribuer au Noyau les chiffres du relais.

## Budgets soumis au chef

Les plafonds de volume portent sur les octets bruts ajoutés au résultat Java. Ce sont des plafonds proposés pour le raccordement. Le banc a appliqué les bornes d'essais et de temps et mesuré le volume produit.

| Proposition | Essais | Temps | Volume ajouté proposé | Plus grand ajout mesuré | Indéterminés à 960 étudiants, Timefold / Noyau | Indéterminés à 12 000 étudiants, Timefold / Noyau |
|---|---:|---:|---:|---:|---:|---:|
| Prudent | 60 | 500 ms | 256 Kio | 196 925 octets | 50 % / 50 % | 99,99 % / 100 % |
| Moyen | 200 | 1,5 s | 384 Kio | 235 818 octets | 0 % / 0 % | 99,89 % / 100 % |
| Large | 600 | 5 s | 512 Kio | 351 293 octets | 0 % / 0 % | 96,41 % / 96 % |

Proposition au chef pour un premier usage. Retenir le budget moyen pour une recette autour de 960 étudiants. Différer le raccordement à 12 000 étudiants jusqu'à une mesure avec la durée de calcul habituelle. Le grand jeu montre encore au moins 96 % de motifs indéterminés après environ cinq secondes, même sous le budget large.

## Mesure depuis Node

Le service de génération lance un vrai solveur Spring sur la boucle locale via le client HTTP de production. La mesure couvre le lancement et les lectures de suivi espacées de deux secondes jusqu'à la dernière réponse. Le montage simule les accès MySQL, la préparation et le déploiement. La durée de génération simulée inclut le rapport de session. Le diagnostic de candidats est mesuré dans le banc Java.

| Étudiants | Moteur utilisé | Lectures | Calcul vu de Node (ms) | Génération avec persistance simulée (ms) |
|---:|---|---:|---:|---:|
| 960 | Timefold | 6 | 10 815,99 | 10 819,45 |
| 960 | Noyau | 2 | 2 684,70 | 2 685,56 |
| 12 000 | Timefold | 9 | 16 292,28 | 16 307,59 |
| 12 000 | Noyau | 2 | 2 107,74 | 2 111,05 |

## Vérifié

- Compilation complète des sources et des tests avec `javac --release 21`, sur les dépendances du cache local. Suite Java JUnit 6, 105 tests réussis, aucun échec ni interruption.
- Banc R-A2b historique rejoué après réutilisation de la restauration du résultat. Huit candidats examinés et un refus démontré par moteur sur 25 leçons.
- Quatre calculs locaux aboutis via le service Node, avec le moteur demandé à chaque mesure. Deux générations successives du jeu produisent les mêmes données pour chacune des deux tailles. Syntaxe des deux scripts Node, `git diff --check` et règles de détection des fichiers sensibles vérifiées.

## Rejouer

Depuis la racine, avec Java 21 ou supérieur, Maven et une version de Node qui prend en charge `mock.module` (ici 22.23.4). La première commande suppose que les dépendances sont déjà présentes dans le cache Maven.

```powershell
mvn -o -f solver/pom.xml test-compile dependency:build-classpath '-DincludeScope=test' '-Dmdep.outputFile=target/dependances-banc.txt'
$classes = (Resolve-Path solver/target/test-classes).Path
$principales = (Resolve-Path solver/target/classes).Path
$dependances = (Get-Content solver/target/dependances-banc.txt -Raw).Trim()
$classpath = "$classes;$principales;$dependances"
$fichierClasspath = Join-Path $env:TEMP 'edt03-ra3-classpath.txt'
Set-Content -LiteralPath $fichierClasspath -Value $classpath
foreach ($promotions in 8,100) {
    $secondes = if ($promotions -eq 8) { 8 } else { 15 }
    $repetitions = if ($promotions -eq 8) { 21 } else { 11 }
    $fichier = Join-Path $env:TEMP "edt03-ra3-$promotions.json"
    node --input-type=module -e 'import { writeFileSync } from "node:fs"; import { problemeDiagnostic } from "./solver/src/test/js/jeu-diagnostic.mjs"; const [f, p, s] = process.argv.slice(1); writeFileSync(f, JSON.stringify(problemeDiagnostic(Number(p), Number(s))));' $fichier $promotions $secondes
    java -Xms256m -Xmx768m -XX:ActiveProcessorCount=4 -cp $classpath ma.hestim.solver.moteur.BancRechercheStudio $fichier $promotions $repetitions
}
node --experimental-test-module-mocks solver/src/test/js/banc-generation-diagnostic.mjs java $fichierClasspath
```

## État laissé et suite

Le coordinateur relit et commite R-A3. Il rejoue la recette MySQL sur la PR en brouillon après la fusion du correctif d'audit `mysql2` et `papaparse`, conformément à sa réponse R-A3. Le chef arbitre le nombre d'essais, le temps de recherche et le volume avant tout raccordement du diagnostic à la génération.

## Publication par le chef, après relecture

```powershell
git -C "..\travaux-planner\edt-03-codex" push -u origin feat/edt-03-explication-conflits
gh pr create --base main --head feat/edt-03-explication-conflits --title "EDT-03 : expliquer les refus et les conflits" --fill --draft
```

## Prompt de reprise

```text
Reprends EDT-03, lot A du studio, sur feat/edt-03-explication-conflits dans
..\travaux-planner\edt-03-codex. Lis AGENTS.md, la conception EDT-03, cette fiche -4
et le rapport R-A3 dans boites/codex/sortie. Relis et commite les fichiers du banc
et la fiche. Fais arbitrer le budget au chef avant de raccorder le diagnostic.
Après fusion du correctif mysql2 et papaparse, joue la recette MySQL sur la PR en
brouillon. Garde le travail dans le périmètre du lot A. Le coordinateur tient suivi.md.
```
