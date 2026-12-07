# PLA-03b · Schéma de départ — conception

| | |
|---|---|
| Module | [PLA](../../plan/modules/PLA-plateforme.md) · chantier ouvert le 2026-11-09 |
| Branche | `doc/pla-03b-schema-depart` (ce document) ; `feat/pla-03b-schema-depart` pour le code |
| Rédigé par | Qoder, le 2026-12-07, à partir de la mission [pla-03b.md](../../plan/missions/pla-03b.md) et de ses onze réponses du 2026-11-15 |
| **Validé** | en attente |

## 1. Objet et critère de « terminé »

Une base neuve rejoue aujourd'hui les **83 migrations** du dépôt (0001 à 0109) pour arriver au schéma courant : 15 s sur le banc de PLA-06, et ce temps est payé à chaque réinitialisation des tests d'intégration, soit une quarantaine de fois par passage de la suite. PLA-03b livre un **schéma de départ** : un fichier SQL figé, produit par un script, qui amène une base sans aucune table au même état que les migrations — structure, lignes et historique `SequelizeMeta` compris.

Terminé quand :

1. une base sans aucune table se crée du fichier, en moins de 2 s, sans rejouer les migrations ;
2. un test strict prouve que le résultat est **identique** à celui des migrations (structure, lignes de chaque table, historique) ;
3. une base qui a déjà des tables n'est **jamais** touchée par le fichier : elle suit les migrations, comme aujourd'hui ;
4. la suite d'intégration complète passe en employant le fichier, sauf `baseNeuve.test.js` et le test d'équivalence.

## 2. Ce qui existe

- **`backend/migrations/migrator.js`** : Umzug, glob `[0-9][0-9][0-9][0-9]-*.js`, `SequelizeStorage`. Trois exports : `migrateurPour(connexion)` (mêmes migrations pour la base d'une autre école), `migrator` (sur la connexion de l'application) et `runMigrations()` (`migrator.up()`). **Aucun point d'ancrage « base vide » aujourd'hui.**
- **Appelants de `runMigrations()`** : `backend/server.js` (ligne 59, au démarrage) et `backend/tests/integration/helpers/testApp.js` (ligne 50, dans `resetDatabase`, après avoir supprimé toutes les tables).
- **Appelants de `migrateurPour()`** : `baseNeuve.test.js` (reprise d'une base ancienne, avec `up({ to })`) et huit tests « deux écoles » qui montent une seconde base (`contexteEtablissement`, `documentsDeuxEcoles`, `bibliothequeDeuxEcoles`, `avisStage`, `poidsSupports`, `lecturesSupportsDeuxEcoles`, `questionsClasseDeuxEcoles`, `bibliothequeApiDeuxEcoles`). Ceux-là doivent rester sur Umzug : ils testent la reprise et les migrations, pas le démarrage.
- **`backend/migrations/cli.js`** : `npm run migrate` (`up`), `pending`, `executed`. Aucune commande de schéma de départ.
- **`backend/config/db.js`** : connexion Sequelize unique, `logging: false`, **sans `multipleStatements`**. Un fichier SQL de plusieurs instructions ne peut donc pas passer par elle telle quelle.
- **`backend/tests/integration/helpers/testApp.js`** : `resetDatabase({ neuve = false })` supprime toutes les tables puis appelle `runMigrations()`, crée les campus N et S, allume ClassQuiz et la Bibliothèque.
- **`backend/tests/integration/baseNeuve.test.js`** : prouve qu'une base neuve ne contient que `SequelizeMeta` et la ligne d'identité neutre. Il **doit** rester sur les migrations, sinon il ne prouverait plus rien.
- **Fichiers SQL existants** : `backend/migrations/sql/0001-baseline.sql` seulement. `backend/tests/schema/` n'existe pas. Aucune commande `schema:depart` dans `backend/package.json`.
- **`.gitattributes`** (racine) : règle `*.sh text eol=lf` uniquement.
- **`backend/demo/ecolePilote.js`** (`installerEcolePilote`) : campus et identité de la démonstration, appelé par `seed.js`. Sans effet ici : il travaille après les migrations.

## 3. Questions et réponses

Les onze réponses du chef du 15 novembre ([fiche de mission](../../plan/missions/pla-03b.md), § « Ce qui est déjà décidé ») sont reprises telles quelles :

| N° | Question | Réponse | Où elle s'applique |
|---|---|---|---|
| 1 | Forme du fichier | un fichier SQL généré par un script Node, `backend/migrations/sql/schema-depart.sql` | § 4, § 5 |
| 2 | Quand il se charge | automatiquement quand la base n'a **aucune** table | § 4 |
| 3 | Son cycle de vie | figé, régénéré à la demande du chef ; toute PR qui ajoute une migration le régénère (C-1) | § 9, § 10 |
| 4 | Qui l'emploie | les tests, sauf le test d'équivalence et `baseNeuve.test.js` | § 8 |
| 5 | Test d'équivalence | strict : structure, lignes, historique (`SequelizeMeta`) | § 8 |
| 6 | Branche | créée après la fusion de #173 (fait) | en-tête |
| 7 | Plan à part | ce document | — |
| 8 | `Filiere.annees_a_hestim` et la valeur `hestim` du modèle d'emploi du temps | à **UIX-01** ; à écrire dans `decisions.md` et dans le fichier du module UIX | § 11 |
| 9 | Exceptions du test d'équivalence | deux dates de la ligne d'identité, en plus d'`AUTO_INCREMENT` | § 8 |
| 10 | Bases jetables | `planner_migrations_test` et `planner_depart_test` | § 8 |
| 11 | Commande | `npm run schema:depart` | § 5, § 9 |

Questions de mise en œuvre que ce document tranche, sans attendre d'accord supplémentaire (aucune ne change une réponse ci-dessus) :

| N° | Question | Décision | Pourquoi |
|---|---|---|---|
| Q-1 | Générer avec `mysqldump` ou en Node ? | **en Node**, par `SHOW CREATE TABLE` et `SELECT`, avec `sequelize.escape` pour les valeurs | `mysqldump` n'est pas garanti sur un poste Windows ; le script doit tourner partout, y compris en CI |
| Q-2 | Comment jouer un fichier de plusieurs instructions sans armer `multipleStatements` sur la connexion de l'application ? | le chargeur ouvre **sa propre connexion** (`multipleStatements: true`), joue le fichier, la referme | ne pas élargir la surface de la connexion qui sert les requêtes de l'école |
| Q-3 | Que contient le fichier ? | les `CREATE TABLE`, les `INSERT` de `SequelizeMeta` (une ligne par migration) et la ligne d'identité neutre | sans `SequelizeMeta` rempli, Umzug rejouerait tout : le fichier ne servirait à rien |
| Q-4 | Valeur des deux dates de la ligne d'identité | `NOW()`, écrit dans le fichier | tranché par le coordinateur le 15 nov. : une école neuve porte sa date de création |
| Q-5 | Où se partage la lecture d'une base (générateur et test) ? | `backend/tests/schema/photographie.mjs` | une seule lecture des deux côtés : le test ne peut pas diverger du générateur |
| Q-6 | Le chargeur écrit-il le message de démarrage ? | non : `runMigrations()` retourne `{ charge, tables, appliquees }`, `server.js` écrit la ligne | un seul endroit écrit les journaux de démarrage |

## 4. Solution

Au démarrage et dans `resetDatabase`, `runMigrations()` commence par une question : **la base a-t-elle au moins une table ?**

- **Non** → le chargeur joue `schema-depart.sql` sur une connexion dédiée ; puis `migrator.up()` ne trouve plus rien à faire, puisque le fichier a noté les 83 migrations dans `SequelizeMeta`.
- **Oui** → le chargeur ne fait rien ; `migrator.up()` applique les migrations en attente, comme aujourd'hui.

Le fichier est enveloppé dans `SET FOREIGN_KEY_CHECKS = 0;` … `= 1;` : les tables peuvent ainsi être créées dans n'importe quel ordre, sans dépendre du tri des contraintes.

```mermaid
flowchart TD
    A[Démarrage du serveur<br/>ou resetDatabase] --> B{La base a-t-elle<br/>au moins une table ?}
    B -- non : installation neuve --> C[Charger schema-depart.sql<br/>CREATE TABLE + INSERT SequelizeMeta<br/>+ ligne d'identité neutre]
    B -- oui : école en service --> D[Rien à charger]
    C --> E[migrator.up :<br/>aucune migration en attente]
    D --> F[migrator.up :<br/>applique ce qui manque]
    E --> G[Schéma courant, identique<br/>à celui des migrations]
    F --> G
```

Le générateur suit le même chemin, sur une base jetable, puis photographie le résultat :

```mermaid
sequenceDiagram
    participant S as generer-schema-depart.mjs
    participant M as MySQL
    participant F as schema-depart.sql
    S->>M: CREATE DATABASE planner_migrations_test
    S->>M: migrations 0001 → 0109 (Umzug)
    S->>M: SHOW CREATE TABLE, SELECT * (photographie.mjs)
    S->>F: CREATE TABLE + INSERT (LF)
    S->>M: DROP DATABASE planner_migrations_test
    Note over F: fichier figé, commité
```

Le test d'équivalence rejoue les deux chemins et compare :

```mermaid
flowchart LR
    A[planner_migrations_test] -->|Umzug| C[Photographie A]
    B[planner_depart_test] -->|schema-depart.sql| D[Photographie B]
    C --> E{Égales ?}
    D --> E
    E -- non --> F[Échec : lister les tables<br/>et les colonnes qui diffèrent]
    E -- oui --> G[Vert]
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/plateforme/pla-03b-schema-depart.md` | créé | ce document | environ 200 lignes |
| `docs/conception/README.md` | modifié | le lien, dans la ligne du dossier `plateforme/` | 1 ligne |
| `backend/migrations/sql/schema-depart.sql` | créé, **généré** | le schéma de départ : `CREATE TABLE`, `INSERT` de `SequelizeMeta` et de la ligne d'identité | environ 3 000 lignes, mesurées à la génération |
| `backend/migrations/depart.js` | créé | `baseSansTable()`, `chargerSchemaDeDepart()`, `assurerSchema()` | moins de 90 lignes |
| `backend/migrations/migrator.js` | modifié | `runMigrations()` assure le schéma puis applique les migrations ; retourne `{ charge, tables, appliquees }` | moins de 10 lignes changées |
| `backend/migrations/cli.js` | modifié | sous-commande `depart` : charge le fichier sur une base vide, refuse si des tables existent | environ 10 lignes |
| `backend/tests/schema/photographie.mjs` | créé | lit une base : collation, `SHOW CREATE TABLE`, lignes de chaque table (partagé par le générateur et le test) | environ 120 lignes |
| `backend/tests/schema/generer-schema-depart.mjs` | créé | le générateur (base `planner_migrations_test`) | environ 120 lignes |
| `backend/tests/integration/schemaDepart.test.js` | créé | le test d'équivalence strict (bases `planner_migrations_test` et `planner_depart_test`) | environ 150 lignes |
| `backend/tests/integration/helpers/testApp.js` | modifié | `resetDatabase({ migrations = false })` : le fichier par défaut, Umzug sur demande | environ 6 lignes |
| `backend/tests/integration/baseNeuve.test.js` | modifié | passe `{ migrations: true }` : il continue de prouver ce que font les migrations | 3 lignes |
| `backend/server.js` | modifié | message de chargement | 3 lignes |
| `backend/package.json` | modifié | `"schema:depart": "node tests/schema/generer-schema-depart.mjs"` | 1 ligne |
| `.gitattributes` | modifié | `backend/migrations/sql/*.sql text eol=lf` | 2 lignes |
| `DEPLOIEMENT.md` | modifié | ce que contient une base neuve, et la règle C-1 (toute migration régénère le fichier) | environ 20 lignes |
| `docs/plan/modules/PLA-plateforme.md` | modifié | état de PLA-03b | 2 lignes |
| `docs/sessions/2026-12-07-doc-pla-03b-schema-depart.md` | créé | fiche de session | — |

`backend/tests/integration/contexteEtablissement.test.js` ne change qu'à une condition : si la ligne qui crée la seconde base a besoin de forcer les migrations (`{ migrations: true }`), une ligne suffit. Aucun autre test n'est touché.

## 6. Données et migration

- **Aucune migration nouvelle, aucun numéro réservé.** Le fichier n'est pas une migration : Umzug ne le voit pas (glob `[0-9][0-9][0-9][0-9]-*.js`), et il ne porte pas de numéro.
- **Base neuve** : elle reçoit exactement ce que les 83 migrations produisent — 78 tables (comptées à la génération), `SequelizeMeta` rempli, `ConfigurationEtablissement` avec la ligne neutre de PLA-03a (`Planner`, `#1D4ED8`, `#0E7490`, modèle `planner`, sans logo), ClassQuiz et la Bibliothèque éteints. Aucune donnée d'école.
- **Base qui a des tables** : le fichier n'est jamais joué. Production, postes, sauvegardes et bases de test déjà migrées sont hors de portée.
- **Base à moitié créée** (des tables, pas de `SequelizeMeta`) : ce cas n'est pas traité par le fichier ; les migrations échoueront comme aujourd'hui, avec leur message. Ce n'est pas une régression, et c'est écrit dans `DEPLOIEMENT.md`.
- **Fraîcheur** : le fichier est figé. Toute PR qui ajoute une migration le régénère et le commite ; le test d'équivalence échoue sinon, avec le message « lancer `npm run schema:depart` » (C-1, validé le 15 nov.).

## 7. Sécurité, isolation et exigences produit

- **EP-12 (les données restent à l'école)** : le fichier ne contient aucune donnée d'école, aucun nom, aucun logo, aucune adresse. Il ne peut rien faire fuiter d'une école vers une autre.
- **EP-9 (retour arrière)** : le fichier ne modifie aucune base existante ; retirer la PR rend le démarrage identique à aujourd'hui.
- **EP-1 (mise en route légère)** : une installation neuve passe de 15 s à moins de 2 s de schéma, et la suite de tests redevient utilisable pendant le développement.
- **Surface de sécurité** : le fichier est exécuté par le serveur au démarrage. Il vient du dépôt, comme les migrations ; il ne lit aucune valeur de l'environnement. La connexion dédiée du chargeur est refermée juste après, et elle n'existe qu'à ce moment-là.
- Aucun droit, aucune route, aucun rôle ne change. `verifier-neutre.mjs` reste vert : le fichier n'ajoute aucun nom d'école (le générateur et le test lisent une base vide, et le seul `INSERT` de données est la ligne neutre, plus `SequelizeMeta`).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **M7** | une mise en route lourde, avec intégrateur payant (Odoo, OpenEduCat, Classter, Fedena) | appliquée | la base neuve se crée d'un fichier, sans rejouer l'histoire du schéma ; c'est un des coûts de la mise en route (EP-1) |
| **M8** | des mises à jour qui cassent (Frappe, OpenEduCat, Odoo) | appliquée, sans la changer | les bases existantes ne sont pas concernées : elles suivent les migrations versionnées, qui restent la seule voie de mise à jour |
| M5, § 4.3 | l'isolation se prouve à chaque version (EP-12) | appliquée | le schéma de départ ne porte aucune donnée d'école : il ne peut pas en transporter d'une école à l'autre |

Public : cette fonction sert d'abord **l'installation d'une école** (le supérieur, étape 3), et elle reste neutre pour la suite — elle ne nomme aucune école, aucun pays, aucun niveau.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : fonction de serveur, aucun écran | — |
| **B. Connexion lente ou coupée** | sans objet pendant l'usage ; au démarrage, aucun téléchargement, aucun appel sortant | — |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | sans objet : la fonction ne s'affiche pas | — |

## 8. Tests

- **`schemaDepart.test.js` — équivalence stricte** (réponse 5). Deux bases créées de la même façon (`CREATE DATABASE` sans option, donc même collation par défaut du serveur) : `planner_migrations_test` par Umzug, `planner_depart_test` par le fichier. Comparaison, table par table :
  - **structure** : `SHOW CREATE TABLE`, `AUTO_INCREMENT=\d+ ` retiré (réponse 9), comparaison stricte du reste — colonnes, types, index, contraintes, `ENGINE`, collation ;
  - **lignes** : pour chaque table, `SELECT *` trié sur toutes les colonnes comparé ligne à ligne ; pour `ConfigurationEtablissement`, `createdAt` et `updatedAt` retirés avant comparaison (réponse 9) ;
  - **historique** : `SequelizeMeta` comparé dans l'ordre des noms ;
  - **liste des tables** identique, dans le même ordre alphabétique ;
  - les deux bases sont supprimées à la fin (`afterAll`), même en cas d'échec.
- **Fraîcheur du fichier** : le test lit les noms de `backend/migrations/*.js` et exige que `SequelizeMeta` du fichier les contienne tous ; sinon il échoue en nommant les manquantes et la commande à lancer (C-1).
- **`baseNeuve.test.js`** : inchangé dans son intention, passe `{ migrations: true }` (réponse 4).
- **Suite d'intégration complète** : elle emploie le fichier par défaut, donc elle vérifie le fichier en le pratiquant une quarantaine de fois.
- **`npm run test` et `npm run test:integration`** en local sur une base jetable, puis la CI de la PR (Backend et Parcours).

## 9. Étapes de livraison

1. Conception (ce document), lien dans `docs/conception/README.md`, fiche de session, `PLA-03b` à « en cours » dans `suivi.md` (ligne posée par le coordinateur).
2. `backend/tests/schema/photographie.mjs` et `generer-schema-depart.mjs` ; génération du fichier ; `npm run schema:depart`.
3. `backend/migrations/depart.js` et `migrator.js` : chargement conditionnel ; `cli.js -- depart`.
4. `schemaDepart.test.js`, puis `baseNeuve.test.js` et `testApp.js` sur le nouveau défaut.
5. `backend/server.js`, `.gitattributes`, `DEPLOIEMENT.md`. La ligne UIX-01 (réponse 8) est fournie au chef et au coordinateur, qui l'inscrivent dans `decisions.md`, `docs/plan/modules/UIX-interface.md` et `suivi.md`.
6. Relecture par le coordinateur, puis PR. Rappel de la règle : seule la PR qui n'ajoute aucune migration laisse le fichier tel quel ; toute autre le régénère et le commite.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Le fichier est périmé après une migration | le test de fraîcheur échoue et nomme `npm run schema:depart` (C-1) |
| Une différence invisible s'installe (collation, `AUTO_INCREMENT`, index) | comparaison de `SHOW CREATE TABLE` normalisé et de toutes les lignes ; deux bases créées par le même `CREATE DATABASE` |
| Le fichier se charge sur une base en service | condition stricte : **zéro table**. Une base à une seule table ne le reçoit jamais |
| Un poste a une version de MySQL plus ancienne que celle qui a généré le fichier | la CI et le serveur tournent sur la même image ; `DEPLOIEMENT.md` dit la version exigée, et le fichier ne contient rien de spécifique à une version récente |
| Le fichier grossit et rend les diffs lourds | il est figé : on ne le touche que par régénération, dans la PR qui l'exige |
| Le chargeur casse le démarrage | il ne fait que jouer un fichier du dépôt sur une base vide ; en cas d'échec, le serveur s'arrête avec le message MySQL exact, comme aujourd'hui |

**Retour arrière** : annuler la PR. Les bases existantes n'ont pas changé ; une base neuve créée par le fichier reste identique à ce que les migrations auraient produit.

## 11. Hors périmètre

- **Réduire ou fusionner les migrations.** Elles restent la seule voie de mise à jour d'une base en service, et l'histoire du schéma reste lisible.
- **`Filiere.annees_a_hestim` et la valeur `hestim` du modèle d'emploi du temps** : UIX-01 (réponse 8). Texte à inscrire par le chef et le coordinateur, dans leurs fichiers : « UIX-01 · la valeur `hestim` du modèle d'emploi du temps et `Filiere.annees_a_hestim` sont des restes de l'école d'origine : ils quittent le code et le schéma au profit de la configuration de l'école, traitée par UIX-01. Décision du 15 novembre, prise avec PLA-03b. »
- **Le registre des écoles et la commande `creer-ecole`** : PLA-05. **Le premier administrateur** : EXP-06.
- **Les migrations antérieures à 0001** et `0001-baseline.sql` : ils ne changent pas.
- **Le schéma d'une base restaurée** : EXP-04 (essai de restauration), qui travaille sur des sauvegardes, pas sur des bases neuves.
