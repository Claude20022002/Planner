# QUA-15 · Dates et mémoire des tests d’intégration

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md), santé de la CI |
| Branche | `fix/qua-15-tests-dates-memoire` |
| Rédigé par | Codex, le 2026-12-10 |
| Validé | En attente du visa prévu par la mission |

## Objet

La suite d’intégration du serveur doit passer sur une base de test en un seul lancement avant et après le 5 janvier 2027. Le diagnostic doit expliquer ce qui retient la mémoire entre les suites et montrer l’effet de la correction ou de la limite retenue. Les assertions existantes restent en place. Les trois lots de CI de #434 restent pendant le diagnostic.

## Constat sur la branche

- [Jeu d’essai commun](../../../backend/tests/integration/helpers/testApp.js#L131). Deux groupes utilisent l’année 2026-2027 et la séance est fixée au lundi 4 janvier 2027. Dix fichiers sous `backend/tests/integration` contiennent cette date, assistant de test compris.
- [Correctif #449](../../../backend/tests/integration/margeActivation.test.js#L9). Le prochain lundi est calculé à partir du jour de l’école. Le test décale encore d’une semaine lorsque ce lundi coïncide avec la séance du jeu d’essai.
- [Configuration Jest](../../../backend/jest.integration.config.js#L5) et [job Test Backend](../../../.github/workflows/ci-cd.yml#L73). Une seule base est partagée par les suites. La configuration impose un worker et la CI lance trois processus successifs. Selon la décision du 7 décembre, un lancement sans lots a dépassé 4 Go. La cause reste à mesurer.

## Questions à valider

| N° | Question | Proposition | Bloque |
|---|---|---|---|
| 1 | Quelle référence annuelle donner aux groupes du jeu d’essai ? | Employer la convention du calendrier scolaire de Planner si le scénario en dépend. Pour les scénarios qui vérifient une année précise, garder l’année explicite et fixer leur horloge de test. | Modification du jeu d’essai |
| 2 | Quelle preuve mémoire accepter si la rétention reste dans Jest ou une dépendance ? | Identifier les objets retenus et leurs chemins de rétention. Si cette cause ne peut pas être corrigée dans le périmètre, proposer un plafond mesuré pour un worker séquentiel et comparer deux lancements complets, avant et après. Soumettre le plafond au visa avant de le fixer. | Choix du réglage éventuel |

## Intervention

1. Établir le relevé de départ sur la même version de Node que la CI, avec la base MySQL de test et les protections de réinitialisation en place. Relever l’ordre, les résultats et le tas par fichier avec `npm run test:integration -- --runInBand --logHeapUsage` et `--expose-gc` transmis au processus Node. Si le processus s’arrête, conserver la dernière suite terminée et le code de sortie.
2. Prendre un instantané tôt et un autre après la hausse, lors d’un lancement séparé. Comparer les objets dominants et leurs chemins de rétention. Rejouer les suites suspectes seules puis en séquence. Relever les ressources effectivement ouvertes par les tests. Si les mesures désignent un objet retenu par le code applicatif, relever son chemin de rétention, le fichier et la ligne, puis signaler le correctif applicatif au coordinateur. Garder les instantanés hors du dépôt et de la boîte.
3. Calculer des dates civiles à partir du jour dans le fuseau configuré de l’école, selon le principe de #449. Donner aux suites qui travaillent sur la même séance sa date ou une date dérivée. Passer en revue les dates explicites et conserver les dates historiques pertinentes pour un scénario dont l’horloge est contrôlée. Vérifier les éventuels usages de l’horloge SQL avant de choisir le mécanisme de test. Fixer le jour de JavaScript dès l’initialisation du processus de test, en gardant les minuteries et les entrées-sorties réelles. Le jeu d’essai et le code testé doivent voir le même jour.
4. Corriger la rétention si elle provient du dispositif de test. Si le relevé justifie un plafond de mémoire, vérifier que Jest lance réellement un processus de travail recyclable et qu’une seule suite accède à la base à la fois. Une limite de worker ne suffit pas dans un lancement `--runInBand`. Garder provisoirement le découpage CI.

## Preuves attendues

- Rejouer la suite complète en un lancement au jour courant et avec le jour fixé au 5 janvier 2027 dans le fuseau de l’école. Vérifier dans un test de régression que ce jour produit une séance datée du lundi 11 janvier. Couvrir aussi le cas où le jour courant est un lundi, et le passage du jour dans un fuseau différent de celui du processus.
- Comparer la série des tailles du tas avant et après, le pic de mémoire, la fin de l’exécution et les éventuels recyclages de worker. Garder le nombre de suites et de tests par lancement dans la fiche de session. Contrôler le résultat des trois lots du job Test Backend sur la PR.
- Modifier les fichiers concernés sous `backend/tests/**`. Si la mesure le justifie, ajuster `backend/jest.integration.config.js`, les scripts de test de `backend/package.json` ou le seul job Test Backend. Le code applicatif, les migrations et les tests introduits par les PR signalées dans la mission restent hors du correctif.

Cette intervention concerne la CI et les tests sur données fictives. Les droits, le schéma, les études produit et les contextes d’usage d’EP-18 sont hors sujet. Les changements de dates et de mémoire seront livrés séparément pour que chaque correctif puisse être annulé seul.
