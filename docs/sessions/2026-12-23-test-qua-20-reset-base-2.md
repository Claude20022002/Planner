# Session du 23 décembre 2026 · QUA-20 · `test/qua-20-reset-base`

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA, correctif de test demandé par le chef |
| Dossier de travail | `..\travaux-planner\test-qua-20-reset-base` |
| Dernier commit | code commité par le coordinateur, un fichier à la fois (`7b8ac1c2` à `2a083bce`), puis main fusionnée (`7793ad1e`) |

## Objectif et plan

Appliquer le [plan validé, § 9 compris](../conception/qualite/qua-20-reset-base.md) et préparer les tests et mesures du coordinateur.

## Appels hors Jest relevés avant le garde-fou

- `frontend/tests/parcours/donnees.mjs` appelle `resetDatabase()` depuis `serveur.mjs`. Ce point d'entrée charge `setupEnv.js` avant `preparerDonnees`.
- `frontend/tests/premier-admin/serveur.mjs` appelle `resetDatabase({ neuve: true })` après avoir chargé `setupEnv.js`.
- `setupEnv.js` force `NODE_ENV=test`. Aucun appel de `resetDatabase` sous `backend/scripts` ou `backend/outils` à cette révision. Le protocole de mesure du plan charge lui aussi `setupEnv.js`.

## Fait

- Jest migre la base avant les suites, capture la photo dans un dossier temporaire et ferme la connexion Sequelize de la préparation. Le nettoyage du lot retire le dossier.
- Le reset vérifie la base active, l’ensemble des 96 noms de migration attendus et le schéma. Il tronque les tables ordinaires en conservant `SequelizeMeta`, puis restaure les lignes et les compteurs. Le contrôle des clés étrangères est rétabli sur la session dédiée. Une photo absente ou un schéma divergent entraîne une reconstruction. Une restauration en échec invalide la photo.
- Les invalidations de cache et le jeu de départ de `testApp.js` sont conservés. Les modes `neuve` et `reconstruire` rejouent les migrations. La capture exclut les colonnes générées de la réinsertion et laisse la reconstruction complète prendre le relais en présence de déclencheurs ou de types de colonnes non couverts.
- V3, douze suites prévues converties à `reconstruire: true` et deux suites ajoutées après revue des usages. `appelHorsLigne` descend et remonte 0089 sur la connexion commune et `questionnairesNature` fait de même avec 0084. Aucune suite retirée. Les appels déjà en `neuve: true` et les migrateurs des bases secondaires gardent leur mode.
- Six cas dans le test de garde, dont l’égalité des données et du schéma avec ou sans reconstruction, les replis en cas d’historique ou de schéma modifié, la photo absente, l’invalidation après un échec de restauration et la base neuve.

## Vérifié

- Syntaxe Node et ESLint ciblé validés sur 23 fichiers JavaScript. `git diff --check` sans erreur.
- Les deux refus hors du périmètre ont été vérifiés sans connexion MySQL. Le premier portait sur un `NODE_ENV` différent de `test` et le second sur un nom sans suffixe `_test`.
- 22 chemins de suites reconnus par Jest avec `--listTests`. Un premier appel via npm sous PowerShell a perdu les options de listage et a été interrompu pendant la préparation globale. Le listage a été repris avec le binaire Jest et le dossier temporaire vide du premier essai a été retiré.
- À lancer par le coordinateur sur MySQL 8.4.13, port 3313. Les six cas de garde, les suites d’intégration, la preuve rouge et les temps avant/après restent à relever.

### Preuve rouge à lancer par le coordinateur

Depuis `backend`, avec la base MySQL jetable configurée, lancer cette commande. Elle retire les lignes de `ConfigurationEtablissement` de la photo temporaire après le reset complet. Le résultat attendu est un échec de comparaison des lignes de cette table, après l’assertion que le migrateur n’a pas été relancé.

```powershell
$env:QUA20_PREUVE_ROUGE = '1'
try {
    node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.integration.config.js --runInBand --runTestsByPath tests/integration/resetDatabase.test.js --testNamePattern 'le reset rapide restitue'
} finally {
    Remove-Item Env:QUA20_PREUVE_ROUGE
}
node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.integration.config.js --runInBand --runTestsByPath tests/integration/resetDatabase.test.js
```

## Recette du coordinateur (23 décembre)

MySQL 8.4.13 jetable (`planner_jetable_7a`, port 3313), `--runInBand --testTimeout=400000`, un fichier à la fois.

- **Garde** `resetDatabase.test.js` : 6 tests sur 6 verts. **Preuve rouge** (`QUA20_PREUVE_ROUGE=1`) : échec sur l'égalité des lignes de `ConfigurationEtablissement`, les 5 autres cas sont ignorés. Le test mord.
- **Mesure**, six remises à zéro par révision (`mesure-qua20.mjs`, après `setupEnv.js`) :

  | | Avant (`4a27f5cc`) | Après |
  |---|---|---|
  | Six remises à zéro (ms) | 41 086 · 38 995 · 43 632 · 42 585 · 40 545 · 33 374 | 81 184 (la première : migrations et photo) · 12 056 · 11 375 · 12 816 · 10 427 · 11 267 |
  | Médiane | 40,5 s | 11,3 s (11,4 s en comptant la première) |

  La remise à zéro est 3,6 fois plus rapide. La médiane dépasse le repère de 3 s (V2) : c'est relevé ici, sans changer la méthode. Le temps restant se passe à vider les tables et à les recharger ligne par ligne ; ce qui suivra se discutera à part.
- **Suites d'intégration**, avant la fusion de main, toutes vertes : `habilitations/socle` et `importClassQuiz` lancés ensemble (17), puis chacun seul (11 et 6), `rateLimiterBase` (5), `appelHorsLigne` (10), `baseNeuve` (10), `bibliothequeEteinte` (4), `classQuizEteint` (6), `demandesFrais` (8), `devoirsFichier` (10), `evaluationsMigration` (8), `evenementsFichiers` (14), `habilitations/migration` (6), `justificatifsMigration` (3), `lecturesSupports` (16), `liensBibliotheque` (6), `plagesReprises` (6), `projetsFiliere` (7), `questionnairesNature` (7), `questionsClasse` (13), `repriseParametres` (7), `valeursMoteur` (22). Soit 22 lancements sur 22, tous verts.
- **Après la fusion de main** (`7793ad1e`, sans nouvelle migration) : `preparation.test.js` 9 sur 9 en 79 s (une des suites qui dépassaient 30 s dans les hooks sur main), le nouveau `lecturesEnseignantPublication.test.js` 3 sur 3, et la garde 6 sur 6 en 443 s. Une première relance de la garde, faite pendant qu'une autre suite Jest occupait le poste, avait échoué sur un cas (« une photo absente déclenche une reconstruction… ») après 1 294 s au total. Le message n'a pas été gardé ; la cause la plus probable est le délai de 400 s de la reconstruction, sous la charge. Relancée seule, la garde passe.

## Questions et état laissé

QUA-20 est en cours sur `test/qua-20-reset-base`, correctif remis au coordinateur pour relecture, commits et recette. Aucune question d’implémentation en attente. Si la médiane dépasse 3 s, relever la mesure et soumettre la suite au coordinateur conformément à V2.

## Reste à faire

1. Le coordinateur relit, lance la preuve rouge et les suites un fichier à la fois, puis rejoue les trois lots CI.
2. Le coordinateur relève les temps et les résultats aux deux révisions selon le § 7 du plan, met à jour la fiche et commite les fichiers conformément à la consigne.
3. Après la recette, le chef publie les commits et ouvre la PR.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\test-qua-20-reset-base" push -u origin test/qua-20-reset-base
gh pr create --base main --head test/qua-20-reset-base --title "QUA-20 · Accélérer la remise à zéro de la base d’intégration" --fill
```

## Prompt de reprise

```text
Tu reprends QUA-20 sur test/qua-20-reset-base dans ..\travaux-planner\test-qua-20-reset-base.
Lis AGENTS.md, la boîte Codex, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/qualite/qua-20-reset-base.md (§ 7 et § 9) et cette fiche.
Le code et la garde sont remis au coordinateur pour relecture et commits locaux.
Sur MySQL 8.4.13 jetable (port 3313), lance la preuve rouge, la garde complète,
les suites ciblées et les trois lots. Effectue les mesures avant/après avec 4a27f5cc.
Relève les résultats et toute médiane supérieure à 3 s. Le coordinateur tient suivi.md.
La publication de la branche et l’ouverture de la PR reviennent au chef.
```
