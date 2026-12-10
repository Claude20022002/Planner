# Session du 2026-12-10 · QUA-15

| | |
|---|---|
| Fait par | Codex |
| Module | QUA, santé de la CI |
| Branche | `fix/qua-15-tests-dates-memoire` |
| Dossier de travail | `..\travaux-planner\qua-15-tests-dates-memoire` |
| Plan | `e3bb0106`, visé le 10 déc. à 10 h 48 avec réserves |
| Dates | `432562c9 et 8f94bae8` |

## Fait

Le jeu commun place sa séance le premier lundi strictement futur dans le fuseau de l’école. Les deux groupes prennent l’année scolaire de cette séance, avec bascule en septembre. Les scénarios qui utilisent cette séance dérivent leurs dates du même calendrier. `JOUR_TEST_INTEGRATION=2027-01-05` décale l’horloge JavaScript de chaque fichier dès son démarrage et conserve les minuteries réelles. Le jour simulé est transmis aux sous-processus Node. Les scénarios qui fournissent leur propre date ou leur propre instant, par exemple la vue mensuelle de préparation et la purge des questions de cours, gardent leur jeu d’essai.

## Mesure de départ, avant correction

Node 22.23.4 et MySQL 8.4.13 sur des bases locales dédiées. Avec `--runInBand --logHeapUsage` et `--expose-gc`, les six premiers relevés ont donné 88, 127, 158, 189, 219 et 249 Mio, malgré les échecs de certains hooks de préparation. Un relevé séparé en six fichiers d’intégration a donné 86, 130, 164, 197, 234 et 268 Mio. Deux fichiers réussissent et quatre expirent pendant la préparation de la base. Les instantanés ont été pris après les fichiers 2 et 6 de ce deuxième relevé.

Les instantanés passent de 1 134 429 à 2 247 715 objets, de 4 à 7 contextes natifs et de 1 616 à 4 038 objets `ModuleWrap`. Les chemins inspectés passent par `Node / Environment → PrincipalRealm → BaseObjectList → Node / ModuleWrap → ModuleWrap`. Le seul chargement ESM de l’application, sans requête MySQL, reproduit une hausse avant la capture, avec 97 puis 213 Mio de tas et 203 puis 350 Mio de RSS après 2 puis 8 fichiers. Le portrait de ce dernier essai après la capture revient à deux contextes natifs pour chaque instantané. L’expérience sur les tests d’intégration désigne donc les contextes et enveloppes ESM de Node parmi les objets retenus. Elle ne localise pas une ligne du code applicatif responsable.

Sur huit fichiers qui chargent uniquement l’application, le réglage expérimental `--maxWorkers=1 --workerIdleMemoryLimit=170MB` sans `--runInBand` donne deux PID successifs de quatre fichiers chacun. Les huit tests passent, avec un avertissement de fermeture forcée d’un processus. Ce seuil sert à vérifier le recyclage. Le plafond de la suite complète reste à mesurer et à soumettre au visa avant commit.

## Horloge MySQL

La recherche des appels SQL directs sur cette branche distingue `Date.now()` de `NOW()`. `backend/migrations/0108-roles-habilitations.js:58` date les rôles repris avec MySQL. `backend/tests/integration/baseNeuve.test.js:52` et `:55` datent des données d’une base ancienne. Les assertions de cette suite portent sur le contenu et la reprise du schéma, et la preuve du 5 janvier conserve les horodatages SQL réels. Elle n’avance pas l’horloge de MySQL, ni la date d’attribution produite par cette migration.

## Vérifications et état

- Les quatre régressions du calendrier passent au jour courant et au 5 janvier 2027 simulé. Le lint ciblé et `git diff --cached --check` passent.
- Les essais complets ont rencontré des expirations des hooks de préparation MySQL. Des processus issus des premiers essais Linux étaient encore actifs lors des échecs. Ils ont été arrêtés avant de relancer un seul diagnostic ciblé.
- Au 5 janvier simulé, 8 suites ciblées et 66 tests réussissent sous Node 22 Linux, avec un seul Jest sur la base dédiée et `--testTimeout=180000` fourni en ligne de commande. Ce lot couvre le calendrier, le campus, les droits d’accès, la marge, les classes, le rappel d’appel, les tâches périodiques et la reprise de base neuve. Le tas passe de 89 à 305 Mio entre les fichiers et retombe à 286 Mio sur le calendrier.
- À 320 MB, avec un seul worker et un délai de diagnostic de 180 s en ligne de commande, le passage complet au jour courant a donné 102 suites réussies et 1 ignorée, soit 1 029 tests réussis et 2 ignorés. Ce passage précède la correction propre au jour simulé. La régression des sous-processus passe depuis au jour courant et au 5 janvier.
- Le premier passage complet du 5 janvier après remise des sources Java a donné 100 suites réussies, 2 en échec et 1 ignorée. Un échec venait de l’horloge réelle du processus Node de premier administrateur. L’autre venait du délai de préparation MySQL du test des étudiants. Le correctif de l’horloge et le rejeu isolé du calendrier, de la commande, de la migration et du test des étudiants sont verts, soit 4 suites et 19 tests.
- Le nouveau passage complet a été interrompu après un échec de préparation MySQL dans `lecturesSupports.test.js`, avec une interruption du suivi et plus de 20 minutes sans sortie de Jest. Le rejeu isolé de cette suite a réussi ses 16 tests au 5 janvier simulé. La vérification au 5 janvier en un seul lancement reste ouverte.
- Le chef a accepté le seuil de 320 MB si les deux passages complets sont verts. Le recyclage a été constaté avec 14 PID de worker au jour courant et, par exemple, de 353 à 84 Mio de tas entre deux fichiers au 5 janvier. Le seuil demeure un paramètre de diagnostic.

## Commandes pour le chef après validation du passage complet

```powershell
git -C "..\travaux-planner\qua-15-tests-dates-memoire" push -u origin fix/qua-15-tests-dates-memoire
gh pr create --base main --head fix/qua-15-tests-dates-memoire --title "QUA-15 : dates et mémoire des tests d’intégration" --fill
```

## Prompt de reprise

```text
Reprends QUA-15 dans ..\travaux-planner\qua-15-tests-dates-memoire, sur fix/qua-15-tests-dates-memoire.
Lis AGENTS.md, la boîte Codex, le visa du 10 décembre, le plan et cette fiche.
Le lot dates est commité. Termine la preuve au 5 janvier 2027 et valide la version finale au jour courant sur un environnement MySQL stable, une base dédiée par exécution et un seul Jest par base. Les traces locales sont dans planner-qua15-mesure sous le dossier temporaire Windows.
Établis le plafond mémoire sur la suite réelle et obtiens son visa avant de le commiter. Les tests ne doivent pas partager la base entre plusieurs fichiers à la fois.
Mets à jour la fiche et le module, puis transmets le résultat au coordinateur. Laisse suivi.md au coordinateur et le push au chef.
```
