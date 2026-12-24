# QUA-20 · Accélérer la remise à zéro de la base d’intégration

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · correctif de test demandé par le chef le 23 décembre 2026 |
| Branche | `test/qua-20-reset-base`, départ `4a27f5cc` |
| Rédigé par | Codex, le 2026-12-23 |
| **Validé** | par le coordinateur le 2026-12-23 (correctif de test S, sans migration ni code applicatif ; délégation du chef, `AGENTS.md`), réponses 1 à 6 selon les propositions, avec les précisions V1 à V5 du § 9 |

## 1. Objet et critère de « terminé »

Construire le schéma MySQL par les migrations une fois au démarrage de chaque lot Jest. Les remises à zéro ordinaires vident ensuite les tables et rétablissent l’état de départ. Le test de garde prouve l’égalité du schéma et des données avec une reconstruction complète. Les deux suites touchées sur `main` passent avec leurs délais actuels et le relevé avant/après montre le gain des remises à zéro et du lancement groupé.

## 2. Ce qui existe

[`resetDatabase`](../../../backend/tests/integration/helpers/testApp.js#L38) supprime les tables, rejoue les migrations, réinitialise les caches et recrée le jeu de départ des tests. À `4a27f5cc`, 96 fichiers correspondent au glob du [migrateur](../../../backend/migrations/migrator.js#L14). La consigne signale 1 589 s pour l’intégration et des hooks en dépassement à 30 s dans `habilitations/socle.test.js` (`beforeEach`), `importClassQuiz.test.js` et, sur #609, `rateLimiterBase.test.js` (`beforeAll`). Le relevé de CI sera à rapprocher du comptage local des fichiers. [Jest](../../../backend/jest.integration.config.js) utilise un worker et la [CI](../../../.github/workflows/ci-cd.yml#L146) lance trois lots successifs.

## 3. Questions à valider

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Comment garder les données ajoutées par les migrations actuelles et futures ? | Photographier toutes les tables de la base tout juste migrée dans un dossier temporaire propre au lancement Jest. | En attente | Implémentation |
| 2 | Comment reconnaître un schéma réutilisable ? | Comparer les noms de `SequelizeMeta` avec tous les fichiers attendus et vérifier la structure de la base avant le vidage. | En attente | Implémentation |
| 3 | Comment signaler un test de migration ou de DDL ? | Ajouter `reconstruire: true` aux appels concernés qui ont besoin du jeu de test courant. Garder `neuve: true` pour l’état livré par les migrations. | En attente | Périmètre des tests existants |
| 4 | Quels états rétablir au reset ? | Retrouver les prochains identifiants du schéma fraîchement migré, rétablir les contrôles de clés étrangères et appliquer le jeu de départ ainsi que les invalidations de cache actuelles. | En attente | Implémentation |
| 5 | Comment prouver que la garde détecte une omission ? | Comparer avec une lecture indépendante de toutes les tables et faire l’essai en retirant `ConfigurationEtablissement` de la photo. | En attente | Recette |
| 6 | Quels fichiers mesurer ? | `habilitations/socle.test.js` et `importClassQuiz.test.js`, chacun seul puis dans un même lancement. Vérifier aussi `rateLimiterBase.test.js`. | En attente | Recette |

## 4. Solution

1. La préparation globale de Jest crée un dossier temporaire propre au lancement. Elle initialise les mêmes variables et la même horloge que les suites, reconstruit la base et prend la photo avant les fixtures, hors du délai des hooks. Elle ferme sa connexion. Chaque fichier Jest peut lire la photo malgré l’isolation des modules. Le nettoyage global enlève le dossier. Hors Jest, les appels existants gardent la reconstruction complète, sauf quand le dossier temporaire est fourni explicitement pour la mesure.
2. La photo contient l’identité de la base de test, la liste ordonnée des migrations, le relevé du schéma, la liste de toutes les tables ordinaires, leurs prochains `AUTO_INCREMENT` et les lignes des tables remplies. Les tables se découvrent à chaque reconstruction. `SequelizeMeta` sert à la vérification et est conservée au vidage. Les vues sont exclues du `TRUNCATE`. Écrire la photo après la réussite des migrations, par remplacement atomique. Insérer les valeurs avec paramètres, en préservant `NULL`, JSON, binaires, dates et nombres exacts. Exclure les colonnes générées de l’insertion. Une table qu’on ne sait pas restituer entraîne le chemin complet.
3. Comparer le dernier nom appliqué et l’ensemble des noms ordonnés de `SequelizeMeta` au glob `NNNN-*.js` du migrateur. Contrôler aussi les tables, colonnes, index et contraintes de `information_schema`, car un test peut faire du DDL sans modifier `SequelizeMeta`. Ignorer les statistiques et les compteurs courants dans cette comparaison du schéma. S’il manque la photo ou si un contrôle diffère, reprendre `DROP` puis migrations, et refaire la photo. En cas d’échec pendant le vidage ou la restauration, invalider la photo et remonter l’erreur. Le prochain appel repartira d’une reconstruction complète.
4. Sur le chemin rapide, `TRUNCATE` enlève les données de toutes les tables ordinaires sauf `SequelizeMeta`. Remettre les lignes de la photo puis, si nécessaire, les prochains `AUTO_INCREMENT` relevés après migration. Le vidage seul remet les compteurs à leur valeur initiale, qui peut différer de celle laissée par des insertions et suppressions des migrations. Sur les deux chemins, faire le DDL avec une connexion dédiée. Vérifier la base active avant toute opération destructive et limiter `FOREIGN_KEY_CHECKS = 0` à cette session. Rétablir la valeur initiale dans `finally`, ou fermer la connexion si le rétablissement échoue. Le DDL MySQL implique des validations implicites, donc une transaction ne fournit pas de retour arrière pour ce vidage.
5. Appeler `oublierIdentite` et `resetRateLimiters` comme aujourd’hui après la remise à zéro des données, puis après les fixtures si elles sont demandées. Par défaut, créer les campus `N` et `S` et mettre `classquiz_actif` et `bibliotheque_active` à `1` sur `ConfigurationEtablissement.id = 1`. Avec `neuve: true`, reconstruire et laisser l’état d’installation livré par les migrations, sans ces ajouts.

```mermaid
flowchart LR
    A[Préparation de Jest] --> B[Construire par les migrations et photographier]
    C[resetDatabase] --> D{Reconstruction demandée ou état différent ?}
    D -- Oui --> G[Reconstruire et renouveler la photo]
    D -- Non --> E[Tronquer puis restaurer lignes et compteurs]
    G --> F[Réinitialiser les caches et poser les fixtures selon le mode]
    E --> F
```

## 5. Périmètre des fichiers

| Fichiers | Changement prévu |
|---|---|
| `backend/tests/integration/helpers/testApp.js` et aides dans le même dossier | Séparer la remise à zéro SQL de la préparation des fixtures et du cycle de vie de la photo. Viser moins de 300 lignes par fichier. |
| `backend/jest.integration.config.js` | Brancher la préparation et le nettoyage globaux, garder un worker et les délais actuels. |
| `backend/tests/integration/resetDatabase.test.js` | Comparer les deux chemins et vérifier les retours à la reconstruction complète. |
| Tests de migration ayant un reset ordinaire sur la base commune | Remplacer uniquement l’appel d’initialisation par `resetDatabase({ reconstruire: true })` dans `justificatifsMigration`, `habilitations/migration`, `bibliothequeEteinte`, `classQuizEteint`, `devoirsFichier`, `evenementsFichiers`, `lecturesSupports`, `liensBibliotheque`, `plagesReprises`, `projetsFiliere`, `repriseParametres` et `valeursMoteur`. `evaluationsMigration` et les autres appels déjà en `neuve: true` gardent ce mode. Les tests de bases secondaires gardent leur propre migrateur. |
| [Module QUA](../../plan/modules/QUA-qualite-docs.md) et fiche de session | Inscrire la mise en œuvre et les preuves dans la documentation de livraison. |

## 6. Données et isolation

Les deux chemins conservent le refus hors d’une base `*_test` et vérifient aussi `NODE_ENV=test`, déjà forcé par Jest. Vérifier ce mode pour les appels depuis les parcours avant d’introduire le contrôle. Chaque lancement doit disposer d’une base jetable à lui seul. Photographier uniquement les données de migrations sur cette base fraîchement reconstruite. Le fichier temporaire reste hors dépôt et n’est jamais journalisé. Aucun schéma produit ni migration à livrer. Le [registre des études](../../etude-marche/14-reprendre-et-depasser.md), les parcours du pilote et les contextes A, B et C d’EP-18 sont sans objet pour cette aide de test sans interface.

## 7. Tests et mesures

- Sur la même base, forcer une reconstruction avec les fixtures ordinaires. Lire séparément les tables, colonnes, index, clés et règles de référence dans `information_schema`, ainsi que les lignes et les prochains identifiants de toutes les tables. Ajouter des lignes de test, modifier la configuration, avancer un compteur, puis appeler le reset rapide. Comparer à l’état relevé, avec ordre déterministe et valeurs exactes. Les horodatages viennent d’une seule reconstruction, ce qui permet de comparer leurs valeurs sans approximation. Vérifier que le chemin rapide n’a pas relancé les migrations. Pour la preuve rouge, retirer `ConfigurationEtablissement` de la capture tout en gardant la restauration sur le chemin rapide. L’oracle doit alors faire échouer le test. Vérifier aussi les défauts détectés avant le vidage, par exemple un ancien nom manquant dans `SequelizeMeta` et une colonne changée sans modifier cet historique.
- Vérifier que `neuve: true` laisse les campus absents et les deux modules fermés. Rejouer les suites de migration concernées, `rateLimiterBase.test.js` et les trois lots CI. Dans la fiche de session, relever durées, suites et tests réussis, échoués ou sautés. Garder le délai de 30 s pour les hooks ordinaires.

### Protocole pour le coordinateur

Utiliser MySQL 8.4.13 sur une instance jetable locale dédiée. Dans le shell de mesure, renseigner `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` et `APP_TIMEZONE` pour cette instance, avec une base vide `qua20_mesure_test` déjà créée et la même configuration aux deux révisions. Exécuter depuis `backend` de `4a27f5cc`, puis depuis `backend` du correctif, avec la même version de Node et les dépendances installées. Vider la base de mesure entre les révisions et lancer les mesures sans autre tâche sur cette instance. La commande ci-dessous reproduit une initialisation à froid puis cinq resets ordinaires dans le même processus. Sur `4a27f5cc`, la variable de photo est ignorée.

```powershell
if ($env:DB_NAME -ne 'qua20_mesure_test') { throw 'Sélectionner la base jetable qua20_mesure_test.' }
$env:QUA20_DOSSIER_PHOTO = [IO.Directory]::CreateTempSubdirectory('planner-qua20-').FullName
try {
    @'
import "./tests/integration/setupEnv.js";
import "./tests/integration/setupHorloge.js";
import { performance } from "node:perf_hooks";
const { resetDatabase, closeDatabase } = await import("./tests/integration/helpers/testApp.js");
try {
    for (let essai = 0; essai < 6; essai += 1) {
        const debut = performance.now();
        await resetDatabase();
        console.log(`essai ${essai} : ${(performance.now() - debut).toFixed(0)} ms`);
    }
} finally {
    await closeDatabase();
}
'@ | node --input-type=module
    if ($LASTEXITCODE -ne 0) { throw 'Échec de la mesure de resetDatabase.' }
} finally {
    Remove-Item -LiteralPath (Join-Path $env:QUA20_DOSSIER_PHOTO 'base.v8') -ErrorAction SilentlyContinue
    [IO.Directory]::Delete($env:QUA20_DOSSIER_PHOTO)
    Remove-Item Env:QUA20_DOSSIER_PHOTO
}
```

```powershell
$socle = 'tests/integration/habilitations/socle.test.js'
$import = 'tests/integration/importClassQuiz.test.js'
function Mesurer-Suites {
    $chronometre = [Diagnostics.Stopwatch]::StartNew()
    npm run test:integration -- --runInBand --runTestsByPath @args
    $code = $LASTEXITCODE
    $chronometre.Stop()
    Write-Output "Temps total $($chronometre.Elapsed.TotalSeconds) s, code de sortie $code"
}
Mesurer-Suites $socle
Mesurer-Suites $import
Mesurer-Suites $socle $import
```

Relever le premier reset séparément et la médiane des cinq suivants. Pour chaque commande Jest, relever le temps par fichier, le verdict et le temps total mesuré par PowerShell, préparation globale comprise. Comparer les temps isolés et groupés pour rendre visible le coût initial des migrations.

## 8. Livraison et retour arrière

Faire valider et commiter ce plan seul. Ensuite, coder, démontrer la garde rouge puis verte, et faire mesurer les deux révisions par le coordinateur avant le bilan. En cas de retour arrière, retirer le correctif de test pour rétablir la reconstruction à chaque appel. Le flux CI, `docs/plan/suivi.md`, le code applicatif et les migrations restent hors du correctif.

## 9. Précisions du coordinateur (validation du 23 déc.)

- **V1, préparation globale.** `globalSetup` ne passe pas par `setupFiles` : il importe lui-même `setupEnv.js` et `setupHorloge.js` avant `config/db.js`, et ferme sa connexion Sequelize avant de rendre la main. Sinon Jest garde une poignée ouverte.
- **V2, `TRUNCATE` de toutes les tables.** C'est la décision du chef. Si la médiane des cinq remises à zéro dépasse 3 s sur MySQL 8.4.13, le dire dans la fiche avant d'essayer autre chose : ne vider que les tables non vides changerait les compteurs, et ce choix reviendra au coordinateur.
- **V3, liste des tests de migration.** La liste du § 5 se revérifie au moment du code (`grep` des fichiers qui font du DDL ou appellent `runMigrations`). Un test oublié n'est pas dangereux, car le contrôle du schéma repasse par la reconstruction complète, mais la fiche doit le nommer.
- **V4, Codex n'a pas MySQL.** Codex écrit le code, les tests et la preuve rouge. Le coordinateur les lance sur la base jetable (port 3313), un fichier à la fois, et fait les mesures du protocole aux deux révisions. Codex ne déclare pas « vert » ce qu'il n'a pas vu passer.
- **V5, garde-fou.** Le contrôle `NODE_ENV=test` s'ajoute à celui du nom `*_test`, sans le remplacer. Avant de l'ajouter, relever dans la fiche les appels de `resetDatabase` depuis les parcours (`frontend/tests/parcours`, scripts de `backend/scripts`).
