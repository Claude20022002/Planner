# PLA-03b · Schéma de départ d'une base neuve

| | |
|---|---|
| Module | [PLA](../../plan/modules/PLA-plateforme.md), bloc A « Héberger une école seule » |
| Références | [Mission PLA-03b](../../plan/missions/pla-03b.md), [réponses du chef](../../sessions/2026-11-15-feat-pla-03-base-neuve.md#reprise-du-même-jour--pr-173-et-conception-de-pla-03b), décision du 9 décembre dans [decisions.md](../../plan/decisions.md) |
| Branche du plan | `doc/pla-03b-schema-depart`, PR #446, relevé de conception |
| Code du 15 novembre | `feat/pla-03b-schema-depart`, branche locale conservée par le chef |
| Révision | 25 décembre 2026, Codex, à partir du plan du 15 novembre et du code de `main` à `2d596c35` |
| **Validé** | **15 nov. par le chef (R-3) ; mise à jour du 25 déc. en attente du chef** |

## 1. Résultat attendu

[PLA-03a](pla-03-base-neuve.md), fusionnée par #173, a établi qu'une école neuve reçoit une identité neutre et qu'une école en service garde ses données. PLA-03b accélère la création d'une base vide avec un fichier SQL généré à partir des migrations. Umzug joue ensuite les migrations absentes de ce fichier. Sur une base qui contient déjà des tables métier, Umzug applique les migrations en attente directement. Le test d'équivalence compare les deux chemins sur le schéma, les lignes et l'historique des migrations.

R-3 est la règle en vigueur. Le fichier est figé et le chef décide de sa régénération. La décision du 9 décembre confirme l'abandon de C-1. La ligne C-1 de la fiche de mission et celle de la version du 7 décembre sont des traces historiques contredites par cette décision. La PR #446 sert de relevé pour le visa de cette mise à jour.

## 2. État du code au 25 décembre

### Migrations et données d'une base vide

Le premier fichier du 15 novembre avait 89 tables et 62 migrations. La version du 7 décembre comptait 83 migrations jusqu'à 0109. Le glob du migrateur comptait déjà 100 fichiers sur la tête annoncée `73aa3286`. Le commit suivant, #679, ne touche pas aux migrations. Le glob compte donc **100 fichiers `NNNN-*.js` jusqu'à `0129-demandes-documents-enseignants.js`**, soit 38 fichiers supplémentaires depuis le premier fichier. Parmi eux, 0064 se classe avant 0080 et 0081 déjà présentes en novembre. L'historique du fichier doit donc se lire comme une liste de noms. Le dernier numéro seul ne permet pas de calculer les migrations manquantes. Le nombre de tables actuel est à relever lors de la génération.

| Migrations | Écritures repérées dans `up` | Résultat attendu sur une base neuve |
|---|---|---|
| 0055 | Identité selon la présence de comptes | Une ligne `ConfigurationEtablissement` (`id = 1`, Planner, sans logo, modèle `planner`). Les migrations suivantes ajoutent ou modifient des champs. ClassQuiz et la Bibliothèque restent éteints (0057 et 0092). |
| 0003, 0006 à 0009, 0054 | Campus, maquette, groupes, enseignements, rattachements et années repris de données existantes | Aucune ligne de ces reprises sur une base vide. |
| 0061, 0081, 0088 | Versions de réglages, valeurs et contraintes reprises des comptes ou des anciens paramètres | 0061 et 0081 sortent en l'absence de comptes. 0088 sort si les anciens réglages à convertir sont absents. Aucune ligne attendue dans ces tables. |
| 0108, 0112 | Reprise des rôles et portées, journal et, pour 0108, notifications selon les comptes présents | Tables créées, sans ligne de reprise ou de journal sur une base neuve. |
| Umzug | Enregistrement des migrations exécutées | 100 lignes dans `SequelizeMeta` pour un rejeu complet à ce point de départ. |

Le test compare toutes les lignes, y compris les tables vides. Le relevé statique et le test actuel `baseNeuve.test.js` désignent deux tables peuplées après un rejeu complet, `ConfigurationEtablissement` et `SequelizeMeta`. La photographie de la base jetable sera la preuve à la reprise. La commande de génération passera par Umzug et exclura le jeu de démonstration et la création du premier administrateur.

Les 100 entrées sont des modules JavaScript, avec `up` et `down`, et non 100 scripts SQL autonomes. 0001 lit et découpe `sql/0001-baseline.sql`, avec un traitement distinct pour une base qui a déjà des tables. De nombreuses migrations passent par le `queryInterface` de Sequelize ou mêlent SQL et JavaScript. 0003 et 0006 à 0009 normalisent ou reprennent des données, 0055 peut lire un logo sur disque sur le chemin de reprise, 0088 lit le fuseau et transforme des paramètres JSON, 0096 importe les champs des documents et 0108/0112 exécutent des requêtes conditionnelles et des contrôles dans des transactions. Des migrations récentes, dont 0118, 0124, 0126 et 0128, produisent des DDL SQL depuis leur module. Le générateur photographie le résultat de ce code exécuté.

### MySQL et collations

Le passage à MySQL 8.4 (ME-0e, #127, `fc297bb9`, 29 octobre) précède le plan du 15 novembre. Il reste le socle du plan. Le compose, la CI et l'environnement d'intégration indiquent tous **MySQL 8.4.13**. Les 21 tables du SQL initial fixent InnoDB et `utf8mb4_unicode_ci`. Les tables ajoutées sans collation explicite héritent de celle de la base, `utf8mb4_0900_ai_ci` par défaut sur ce MySQL. Le moteur attendu est InnoDB, par défaut ou explicite selon la migration. 0108 et 0112 fixent aussi `utf8mb4_unicode_ci` sur leurs colonnes de rôle. `SequelizeMeta` garde la définition propre à Umzug, photographiée telle qu'elle se présente.

Le générateur et le test créent leurs bases avec le même `CREATE DATABASE` sans option, comme le service MySQL de la CI. Le parcours fixe `CHARACTER SET utf8mb4`, le banc SQL fixe `utf8mb4_unicode_ci`. Le fichier porte les collations propres à ses tables. Sur une autre collation de base, le fichier et un rejeu complet peuvent différer. La recette doit vérifier les valeurs de `@@version`, `@@collation_database` et `@@default_storage_engine` ainsi que le résultat du test du § 5. Le mélange fait partie du résultat à préserver. [ME-0e dans DEPLOIEMENT.md](../../../DEPLOIEMENT.md#passer-à-mysql-84-lot-me-0e), [étude des collations](etude-architecture-donnees.md).

**Question 23, amendement visé le 15 novembre (`824b52f2`).** Quand `SHOW CREATE TABLE` écrit `COLLATE x` sans `CHARACTER SET` sur une colonne qui hérite de sa table, le générateur retire ce `COLLATE x` si `x` est la collation de la table. La colonne hérite à nouveau au chargement. Une collation propre à une colonne est conservée. Le test compare toujours le DDL obtenu sans tolérance supplémentaire.

### Une base par école

D-01 et D-03 gardent une base par école. Le contexte d'établissement (`backend/contexte/etablissement.js`) porte la connexion et les modèles via `AsyncLocalStorage`. `migrateurPour(connexion)` existe déjà et vise la base de cette connexion. Le chargeur prend lui aussi la connexion de l'école visée, explicitement. `runMigrations()` reste l'entrée de la base configurée au démarrage ou dans le CLI. `migrerBase(connexion)` sert à une autre base, notamment l'école B des tests et, plus tard, la commande PLA-05. Le chargeur ne choisit ni ne crée une école. Le registre et le premier administrateur relèvent de PLA-05 et EXP-06. [Décisions d'architecture](02-decisions.md), [essai du contexte](17-essai-contexte.md).

### Intégration et CI

- La CI « Test Backend » utilise un service MySQL 8.4.13 avec `MYSQL_DATABASE`, puis passe l'intégration en trois lots séquentiels. Elle lance aussi le banc SQL sur sa propre base. Les parcours créent une base jetable et préparent les données via `resetDatabase`. Le parcours du premier administrateur utilise sa propre base neuve.
- Depuis QUA-20 (#639, `f8fcf2cb`), le `globalSetup` de Jest prépare la base de chaque lot. `testApp.js` délègue à `remiseAZeroBase.js`. Le reset vérifie la base et son historique, puis restaure une photographie si elle est valide. Il reconstruit avec `runMigrations()` au démarrage, sur les chemins forcés et si la photographie manque ou ne correspond plus. Les fixtures de campus et les réglages de test sont ajoutés ensuite. Le mode `neuve` les omet. [Fiche QUA-20](../../sessions/2026-12-23-test-qua-20-reset-base-2.md).
- `baseNeuve.test.js` a gagné les contrôles de la Bibliothèque et de la migration 0100. Ses cas de reprise créent leur propre base et s'arrêtent à 0002 avant de poursuivre. `contexteEtablissement.test.js` migre toujours sa base B directement et vérifie désormais que l'identité est propre à chaque école. Le relevé trouve 26 fichiers d'intégration qui appellent `migrateurPour`. Il comprend des créations d'une deuxième base et des tests de montée ou descente d'une migration. Il faut distinguer ces deux usages au lot 3/4.

## 3. Décisions du 15 novembre

| N° | Réponse du chef |
|---|---|
| R-1 | Un fichier SQL généré par un script Node, `backend/migrations/sql/schema-depart.sql`. |
| R-2 | Chargement automatique quand la base n'a aucune table. Le plan visé traite aussi `SequelizeMeta` seule et vide comme une base vide. |
| R-3 | Fichier figé, régénéré à la demande du chef. |
| R-4 | Les tests emploient le fichier, avec le rejeu de référence dans le test d'équivalence et les migrations dans `baseNeuve.test.js`. |
| R-5 | Équivalence stricte de la structure, des lignes et de `SequelizeMeta`. |
| R-6 | La branche du 15 novembre a été créée après la fusion de #173. |
| R-7 | La conception est dans son propre fichier, ici. |
| R-8 | `Filiere.annees_a_hestim` et la valeur `hestim` du modèle d'emploi du temps vont à UIX-01. Reporter la décision dans le registre et le fichier du module UIX. |
| R-9 | Le test ignore les compteurs `AUTO_INCREMENT` et les deux dates de la seule ligne d'identité. |
| R-10 | Bases jetables du test `planner_migrations_test` et `planner_depart_test`. |
| R-11 | Commande `npm run schema:depart`. |

## 4. Générer et charger le fichier figé

Le générateur Node utilise sa propre base `planner_schema_depart_test` sur MySQL 8.4.13, vérifie la version et les garde-fous de la base jetable, puis rejoue toutes les migrations avec `migrateurPour(...).up()`. Il la photographie avec le même lecteur que le test d'équivalence. Il écrit les tables triées, les lignes échappées et l'historique en dernier, en LF. L'en-tête donne la commande, la version MySQL, le nombre et le dernier nom de migration. Le script retire le compteur `AUTO_INCREMENT` du DDL, applique la question 23 et écrit `NOW()` pour les deux dates de l'identité. Il supprime sa base en fin d'exécution.

Le chargeur vérifie que la base est vide et que les noms du fichier appartiennent au glob d'Umzug, sans doublons. Il joue le SQL sur une seule session de la connexion cible, désactive les contrôles de clés étrangères pour la durée du chargement et restaure leur état. Il supprime les tables créées si une instruction du fichier échoue. Le DDL MySQL peut être validé implicitement. Le nettoyage explicite permet de réessayer après une erreur gérée. Après un arrêt brutal, l'exploitant doit vérifier qu'il s'agit d'une installation jetable ou neuve et reprendre la procédure de récupération documentée. Une base contenant déjà des tables métier suit la voie Umzug d'origine. Un retour arrière par retrait du chargeur garde les bases créées exploitables grâce à leur historique Umzug.

La voie normale enchaîne le chargement et `up()`. Le mode `parMigrations` force le rejeu, et `migrateurPour` reste disponible pour les tests qui arrêtent ou inversent une migration. La commande `migrate` et le démarrage indiquent séparément le chargement et les migrations jouées ensuite. Sur une base vide, `pending` et `executed` ne créent aucune table. Le plan conserve l'hypothèse d'une initialisation à la fois pour une même base. Le déploiement doit la respecter et la reprise de PLA-05 devra la réexaminer.

Quand une PR ajoute une migration, la CI exécute le test d'équivalence avec le fichier courant et les migrations manquantes. **Un fichier en retard passe si les deux bases sont équivalentes.** Un nom inconnu ou dupliqué, un historique incomplet ou un écart réel de schéma ou de données échoue avec un diagnostic. Une migration intercalée avant le dernier nom du fichier peut modifier le résultat si elle dépend de l'ordre. Le chef décide alors du correctif et, si nécessaire, de la régénération avant la fusion. Le chef déclenche la régénération dans une tâche `chore/`. L'agent désigné lance `npm run schema:depart`, vérifie le fichier et les tests, puis commite le fichier seul. Le chef publie la branche. La règle de régénération va dans `DEPLOIEMENT.md`.

## 5. Équivalence et mesure du gain

- Conserver les huit cas de `schemaDepart.test.js` du 15 novembre. Comparer la liste des tables, les définitions `SHOW CREATE TABLE`, toutes les lignes en ordre stable et l'historique exact. Vérifier l'absence d'objets hors format (vues, déclencheurs, routines et événements) et fermer les deux bases jetables. Les seules exceptions sont R-9. La transformation de la question 23 intervient à la génération.
- Couvrir explicitement un fichier en retard, même avec un fichier courant fraîchement généré. Le cas construit un schéma et un historique cohérents à un état antérieur, puis vérifie que les migrations absentes reconstruisent l'état courant. Retirer des noms de l'historique d'un fichier qui contient déjà leur DDL créerait un mauvais témoin.
- Garder les preuves de `baseNeuve.test.js` sur Umzug, les tests historiques de migrations ciblées, les garanties QUA-20 et les vérifications de séparation entre écoles. Faire passer l'intégration et les parcours, premier administrateur compris.

Le banc PLA-06 a mesuré **15 s pour 60 migrations** sur ce PC, le 10 novembre (M5a, fiche `2026-11-10-etude-pla-06-mesure-d01.md` sur `origin/etude/pla-06-mesure-d01`, à `cb91046e`). Le job « Test Backend » de #173 durait **7 min 51 s**, les parcours **11 min 19 s**. Ces temps de CI couvraient les jobs entiers. QUA-20 a relevé **40,5 s** de médiane par remise à zéro avant son changement et **11,3 s** avec une photo déjà prête après (six remises à zéro par révision, première reconstruction et photo à **81,184 s**). Ces chiffres mesurent d'autres opérations et d'autres révisions. Aucun temps isolé de rejeu des 100 migrations n'est établi ici.

Le gain attendu porte sur le démarrage d'une installation neuve, les créations initiales de bases jetables et les reconstructions complètes. Les resets qui restaurent déjà la photo QUA-20 gagnent peu directement. La mesure future compare sur le même MySQL et le même SHA, à partir de bases neuves identiques, le rejeu des 100 fichiers et le chargement suivi du reliquat Umzug. Chronométrer après `CREATE DATABASE` et la connexion, de l'entrée du migrateur à sa résolution, sur plusieurs bases jetables successives, en alternant les deux chemins. Publier les durées individuelles, la médiane et le nombre de migrations restantes. Mesurer séparément la première préparation QUA-20, les restaurations, les trois lots CI et les parcours. La question 20 du plan visé demande de relever le gain, sans seuil d'acceptation chiffré.

## 6. Reprise des commits et livraison

**Proposition au chef**. Refaire les étapes 1/4 et 2/4 sur une tête issue de `main`, en reprenant les parties utiles des diffs et les huit cas, avec une génération initiale au SHA retenu. Les deux cherry-picks tels quels transporteraient l'ancien fichier. Une comparaison à trois versions, sans application des commits, fait apparaître des conflits dans `.gitattributes` et `backend/package.json` pour 1/4, puis dans `cli.js` et `server.js` pour 2/4. La décision du 9 décembre garde la branche locale du 15 novembre. Le chef doit confirmer le support de la reprise avant toute écriture sur une branche de code.

| Fichier | Ce que montre le diff depuis le parent de 1/4 et l'effet sur la reprise |
|---|---|
| `backend/tests/schema/genererSchemaDepart.mjs`, `photographie.mjs`, `migrations/sql/schema-depart.sql` sous `backend/` | Ajouts de `5c505999`. `5232a93e` corrige le générateur selon la q. 23 et retouche le fichier. Les chemins sont libres sur `main`. Reprendre les outils et régénérer le fichier à partir des 100 migrations ou de la tête alors visée. |
| `.gitattributes`, `backend/package.json` | 1/4 ajoute la règle LF et la commande npm. `main` a ajouté le réglage LF des hooks et le script `premier-admin` au voisinage de `migrate`. Conflits repérés à ces deux endroits. Garder les deux ajouts existants. |
| `backend/migrations/migrator.js` | Identique sur `main` et au parent de 1/4. Le cœur de 2/4 se reprend avec peu de retouches textuelles. Vérifier les appelants qui attendaient un tableau de migrations et protéger la sémantique de QUA-20. |
| `backend/migrations/cli.js`, `backend/server.js` | 2/4 modifie les imports, l'appel et le journal. `main` a introduit `accorder` et a remanié le démarrage. Chevauchement sur la ligne du journal dans les deux fichiers et sur les imports du CLI. Reprendre le journal en conservant `accorder`. |
| `backend/tests/integration/schemaDepart.test.js` | Ajout de 2/4, absent de `main`. Reprendre ses huit cas et actualiser la preuve du fichier en retard. |
| `backend/tests/integration/helpers/testApp.js`, `remiseAZeroBase.js`, `backend/tests/integration/baseNeuve.test.js`, `contexteEtablissement.test.js` | En dehors des diffs 1/4 et 2/4. Il faut intégrer le lot 3/4 aux points d'entrée actuels de QUA-20 et conserver les assertions ajoutées. La petite bascule de l'école B peut toujours viser son propre appel de migration. |
| `DEPLOIEMENT.md` | A évolué après novembre. Insérer la règle R-3 dans le guide actuel au lot 4/4. |

1. **Reprendre 1/4 et 2/4 après le visa.** Mettre sur la branche de code le plan visé, commité seul. Reprendre les outils du générateur, générer le fichier sur une base jetable et le commiter. Adapter chargeur, serveur, CLI et test d'équivalence. Lancer la mesure de référence avec les deux chemins.
2. **3/4.** Faire passer le chemin normal de création des bases de test par le chargeur, y compris la préparation Jest et la reconstruction de QUA-20. Garder la restauration rapide et ses validations. Transmettre `parMigrations` de `baseNeuve.test.js` jusqu'au migrateur. Préserver les scénarios qui rejouent une migration précise. Passer l'école B de `contexteEtablissement.test.js` par le chargeur sur sa propre connexion et faire valider le périmètre des autres suites à deux bases. Passer l'intégration et les parcours et relever les temps.
3. **4/4.** Documenter le contenu de la base neuve, les collations, la reprise après interruption et la règle R-3 dans `DEPLOIEMENT.md`. Consigner les résultats dans la fiche de session et mettre le module PLA à jour. Faire reporter R-8 et l'état de PLA-03b par le coordinateur dans les documents de suivi qu'il tient. Remettre la branche au coordinateur pour relecture et au chef pour la PR et sa CI.

## 7. Questions pour le visa du 25 décembre

| N° | Question | Proposition |
|---|---|---|
| 1 | Quel support pour refaire 1/4 et 2/4, compte tenu du choix du 9 décembre de garder la branche locale ? | Garder cette branche comme référence et refaire les deux étapes sur une branche de travail neuve issue de `main`, avec reprise sélective des diffs. Soumettre ce choix au chef. |
| 2 | Quel périmètre pour le lot 3/4 depuis QUA-20 ? | Autoriser l'adaptation de la préparation Jest et de `remiseAZeroBase.js`, garder `baseNeuve.test.js` sur les migrations, et basculer les autres créations de bases secondaires qui servent seulement de fixtures. Le coordinateur relève les fichiers concernés pour le visa. Les scénarios de migrations ciblées gardent leur voie actuelle. |
| 3 | Sur quel environnement comparer l'équivalence quand une base de test impose une autre collation ? | Garder le contrat de novembre, MySQL 8.4.13 et bases sans option pour l'équivalence de référence. Documenter le banc et contrôler séparément ses résultats et ceux des parcours. |
| 4 | Comment consigner la durée actuelle et le gain de PLA-03b ? | Exécuter le protocole du § 5 après visa, avec le même SHA et MySQL pour les deux chemins, et publier le résultat dans la fiche de session, avec le temps CI séparé. Garder la question 20, sans seuil. |

Aucun numéro de migration à réserver. Les migrations existantes, les données de démonstration, le registre d'écoles et la création du premier administrateur restent hors de PLA-03b. Cette fonction de serveur n'ajoute aucun écran ni appel réseau au chargement du fichier.
