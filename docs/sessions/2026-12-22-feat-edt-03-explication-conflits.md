# Session du 22 décembre 2026 · EDT-03 · `feat/edt-03-explication-conflits`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT, studio de planification, lot A |
| Dossier de travail | `..\travaux-planner\edt-03-codex` |
| Dernier commit | `d42c8b53`, dépôt de travail remis au coordinateur pour relecture et commit |

## Objectif et plan

Raccorder le budget du diagnostic fixé par le chef les 21 et 22 décembre et traiter la relecture de la PR #592. [Conception EDT-03](../conception/emploi-du-temps/edt-03-explication-conflits.md)

## Fait

- Timefold et le Noyau alimentent le diagnostic après confirmation du résultat. Après un relais, le diagnostic vient du résultat final Timefold. Le plafond s'applique au résultat entier et l'interrupteur `SOLVER_DIAGNOSTIC=non` est documenté.
- Node conserve les preuves du calcul, les motifs et leurs couples créneau/salle attestés, les pistes et les faits d'interruption. Les codes de règle inconnus deviennent `motif_non_etabli` avec `faits.codeSource`.
- Les cas de relecture couvrent le catalogue bilingue des codes bloquants, le conflit d'enseignants et le créneau absent, les droits R188/R189, la préparation vide, l'enseignement déjà planifié et le résultat après relais.

## Écarts de noms acceptés au § 5

- Le solveur utilise `RecherchePlacements.java` pour la recherche prévue dans `RechercheMotifs.java`.
- Le contrôleur reste chargé de la pagination des explications, prévue dans `lectureExplications.js`.
- `preuvesGeneration.js` assemble les explications de la préparation et du calcul. `preuvesDeploiement.js` assemble les preuves datées.
- La recette MySQL des lectures est dans `lecturesExplications.test.js`. Le fichier unitaire `explicationsPlanification.test.js` contient la garde du catalogue.

## Vérifié

- Java 23.0.2, sources compilées pour Java 21 avec le cache Maven local. JUnit 6 a réussi les 118 tests, dont les trois chemins moteurs et les tests des bornes.
- Jest a réussi les 1 478 tests Node répartis sur 114 suites, dont les 59 tests ciblés. Le premier passage a laissé sept suites sans démarrer faute du SDK S3 dans le dossier partagé. Le second passage a ajouté au chemin de résolution Jest les dépendances locales du chantier d'audit, avec les deux paquets AWS à la version verrouillée 3.1164.0.
- ESLint, syntaxe des deux recettes MySQL, `git diff --check` et détection des fichiers sensibles suivis vérifiés. Les cas MySQL attendent l'exécution en CI.

Le banc rejoue le code du budget raccordé sur un résultat final par moteur pour 960 étudiants fictifs et 168 leçons. Trois tours de chauffe précèdent 21 mesures par moteur. La durée inclut la mesure de volume et les octets sont ceux du JSON compact ajouté. Sous R-A3, le chronomètre couvrait la recherche seule.

| Moteur | Médiane / p95 (ms) | Ajout UTF-8 (octets) | Motifs indéterminés | R-A3 moyen, médiane / p95 (ms) et ajout |
|---|---:|---:|---:|---|
| Timefold | 517,39 / 576,75 | 77 996 | 0/42 (0 %) | 543,33 / 593,17 et 77 960 octets |
| Noyau | 543,78 / 593,84 | 78 002 | 0/42 (0 %) | 512,70 / 604,70 et 77 966 octets |

Le second passage, réalisé après les suites Node et Java, sert à la comparaison. Le premier passage en parallèle des tests avait donné 706,87 / 784,45 ms pour Timefold et 751,24 / 1 386,07 ms pour le Noyau, avec les mêmes volumes et taux.

Pour rejouer le banc, reprendre les commandes de [R-A3](2026-12-21-feat-edt-03-explication-conflits-4.md#rejouer) pour huit promotions et passer `--raccorde` en quatrième argument du banc Java.

Une analyse Timefold engagée doit finir avant que le diagnostic reprenne la main. À l'échéance, ses preuves sont écartées et aucun nouvel essai ne démarre. Le statut commun `non_lance` ou `volume` est transporté une fois pour les leçons incomplètes restantes et converti en fait par le serveur. Pour un ancien résultat Java sans diagnostic, `creneau_absent` reste un fait d'état du code `motif_non_etabli`, conformément au catalogue fermé.

## État laissé et suite

EDT-03, étape 2 remise en relecture. Le coordinateur vérifie et commite les fichiers, puis le chef peut publier sur la PR existante. Les cas MySQL passent en CI. L'étape 3 des écrans attend la suite du lot.

## Commande pour le chef après relecture et commit

```powershell
git -C "..\travaux-planner\edt-03-codex" push origin feat/edt-03-explication-conflits
```

## Prompt de reprise

```text
Reprends EDT-03, lot A, sur feat/edt-03-explication-conflits dans
..\travaux-planner\edt-03-codex. Lis AGENTS.md, la conception EDT-03 et cette fiche.
Relis le raccordement et les corrections de la PR #592 avec le rapport déposé
dans boites/codex/sortie. Commits par le coordinateur et publication par le chef.
Vérifie la CI MySQL avant de lancer l'étape 3 des écrans. Le coordinateur tient suivi.md.
```
