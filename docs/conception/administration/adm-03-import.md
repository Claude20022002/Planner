# ADM-03 · Import de l’établissement — conception

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · bloc B « L’école se configure seule », ouvert le 7 décembre 2026 |
| Branche | `doc/adm-03-plan-import` |
| Rédigé par | Codex, le 25 décembre 2026 |
| **Validé** | **visé par Claude20022002 le 25 déc. 2026 vers 10 h 08** (« je vise #676 »), rapporté par le coordinateur de VS Code : les propositions des 31 questions sont retenues telles qu'écrites. Toute migration demande son numéro au coordinateur |

## 1. Objet et critère de « terminé »

Un membre habilité de l’administration prépare un classeur pour son établissement, le dépose, identifie les lignes à corriger et examine les créations, modifications et lignes inchangées. Il confirme l’application d’un classeur vérifié. Toutes ses écritures métier sont validées ensemble. Si une ligne est refusée, si les données ont changé depuis l’aperçu ou si une écriture échoue, les données métier restent dans leur état antérieur. Après correction et nouvelle vérification, le classeur peut être appliqué en entier.

La décision [D-08](../plateforme/02-decisions.md#L59), reprise dans [les décisions en vigueur](../../plan/decisions.md#L22), fixe la zone de préparation, le classeur unique, les clés naturelles et l’application atomique. Elle décrit aussi la correspondance de colonnes, le code de salle, l’ordre des feuilles et l’annulation après succès. Les questions 1, 5 à 7 et 25 rendent explicites les adaptations proposées pour la première livraison. OneRoster a depuis été reporté à ADM-09.

Le chef a décidé le [7 décembre](../../plan/decisions.md#L1048) de livrer ADM-03 pour le **supérieur, sans dépendre de VSC-07**. La ligne du module conserve la cible scolaire, qui porte la classe et le groupe de langue. Le critère du module fournit un jeu de 300 élèves et dix erreurs, avec dix messages lisibles, puis une application complète après correction. La proposition est d’en jouer une version supérieure sur 300 étudiants avec dix erreurs de ses propres règles et de reprendre le cas scolaire de double affectation à une même langue avec le nom de l’élève lors de VSC-07. Les 300 lignes définissent un cas de recette, et la limite d’usage reste à décider (Q11).

Pour ADM-04, le même contrat d’import pourra être utilisé à l’étape de démarrage. Pour [ADM-03b](../../plan/missions/adm-03b-synchro-odoo.md), le périmètre est la synchronisation continue du pilote, avec Odoo comme source et publication et notification des changements de séance. ADM-03 traite un dépôt ponctuel, préparé et confirmé par un utilisateur de Planner. Le partage éventuel porte sur des validations métier et des clés, à revoir en commun. Si une donnée est sous autorité Odoo, la proposition est de bloquer son écriture par le classeur dès que cette autorité est connue de Planner (Q28).

## 2. Ce qui existe

Constats sur `32700bd0a`. Le statut HTTP seul masque la réussite partielle des anciens imports de personnes.

| Parcours | Format et contrôles actuels | Apport et limite pour ADM-03 |
|---|---|---|
| Lecture sur le site | `.csv`, `.xlsx`, `.xls`. Papa Parse lit le CSV. SheetJS lit uniquement la première feuille Excel. Les dialogues transmettent les lignes aux appels métier. [fileImport.js:14](../../../frontend/src/utils/fileImport.js#L14), [fileImport.js:43](../../../frontend/src/utils/fileImport.js#L43), [ImportCsvDialog.jsx:50](../../../frontend/src/components/common/ImportCsvDialog.jsx#L50) | Réutiliser les usages du modèle et les retours par ligne. Le lecteur actuel ne prépare aucun classeur multi-feuilles et le serveur reçoit des objets JSON pour les routes par lot. |
| Enseignants · `POST /api/enseignants/import` | `{ enseignants: [...] }`, tableau de 1 à 1 000 lignes. Forme des cellules et champs requis, spécialité, département, statut, collisions des clés de connexion et rôle du compte. [enseignantRoutes.js:91](../../../backend/routes/enseignantRoutes.js#L91), [plafondImportPersonnes.js:4](../../../backend/middleware/plafondImportPersonnes.js#L4), [enseignantController.js:248](../../../backend/controllers/enseignantController.js#L248), [ligneImport.js:28](../../../backend/services/enseignants/ligneImport.js#L28) | Compte et fiche sont créés dans une transaction **par ligne**. Une fiche existante est refusée. L’invitation éventuelle part après validation de cette ligne. Les autres lignes restent écrites et la réponse `201` donne réussites et erreurs. [enseignantController.js:309](../../../backend/controllers/enseignantController.js#L309), [enseignantController.js:349](../../../backend/controllers/enseignantController.js#L349) |
| Étudiants · `POST /api/etudiants/import` | `{ etudiants: [...] }`, même plafond et contrôle de forme. Identifiant de connexion (adresse en repli), nom, prénom, numéro étudiant et niveau requis. L’adresse est facultative avec un mot de passe initial. Contrôles de collision, rôle et numéro, rattachement possible par `id_groupe`. [etudiantRoutes.js:71](../../../backend/routes/etudiantRoutes.js#L71), [etudiantController.js:307](../../../backend/controllers/etudiantController.js#L307), [etudiantController.js:341](../../../backend/controllers/etudiantController.js#L341) | Le compte et son invitation peuvent précéder le contrôle du numéro, la création de la fiche et le rattachement `Appartenir`. Une erreur tardive peut donc laisser des écritures même pour la ligne refusée. Une fiche existante est refusée. [etudiantController.js:367](../../../backend/controllers/etudiantController.js#L367), [etudiantController.js:394](../../../backend/controllers/etudiantController.js#L394), [etudiantController.js:424](../../../backend/controllers/etudiantController.js#L424) |
| Salles · `POST /api/salles/import` | `{ salles: [...] }`, 1 à 1 000 lignes. Liste numérotée des erreurs, doublons de nom dans le fichier, campus connu par code ou nom, type, capacité, étage, capacité d’examen, réservation et marges. [salleController.js:141](../../../backend/controllers/salleController.js#L141), [salles.js:23](../../../backend/services/planning/salles.js#L23), [salles.js:48](../../../backend/services/planning/salles.js#L48) | Un inventaire complet est appliqué dans une transaction, avec création ou mise à jour par nom de salle. La validation préalable et la transaction sont de bons points de départ. Le périmètre actuel est la seule famille des salles. [salles.js:92](../../../backend/services/planning/salles.js#L92) |
| Utilisateurs · `POST /api/users/import` | `{ users: [...] }` non vide. Appelle la création de compte unitaire sur chaque ligne, avec rôle étudiant par défaut, contrôles d’identifiant, de politique du mot de passe et de collision. Le contrôleur journalise les nombres de comptes créés et de refus. [userRoutes.js:106](../../../backend/routes/userRoutes.js#L106), [userController.js:238](../../../backend/controllers/userController.js#L238), [comptes.js:182](../../../backend/services/comptes.js#L182) | Créations partielles possibles. Route distincte pour l’administration des comptes (Q15, Q18). |
| Filières, groupes, modules | Les dialogues génériques lisent un fichier puis le site enchaîne des créations unitaires. Les modules résolvent le code de filière, avec `id_filiere` en repli. [useFilieres.js:98](../../../frontend/src/components/filieres/useFilieres.js#L98), [useActionsGroupes.js:78](../../../frontend/src/components/groupes/useActionsGroupes.js#L78), [importerModules.js:5](../../../frontend/src/components/cours/importerModules.js#L5) | Une ligne réussie reste enregistrée si une autre échoue. Le moteur de classeur doit résoudre les références et faire toutes les écritures côté serveur. |
| Quiz | Imports du Studio par JSON et depuis ClassQuiz. [studioQuizRoutes.js:58](../../../backend/routes/studioQuizRoutes.js#L58), [studioQuizRoutes.js:78](../../../backend/routes/studioQuizRoutes.js#L78) | Domaine des jeux et questionnaires, hors ADM-03. |

Le [test `imports.test.js`](../../../backend/tests/integration/habilitations/imports.test.js#L16) se connecte comme `admin` de compatibilité. Ses deux cas vérifient qu’un compte géré avec rôle ou portée ADM-01 reste intact et qu’une autre ligne passe avec `201`. Il établit ce comportement pour les routes existantes. La matrice et les gardes de route donnent la liste des rôles autorisés (§ 7).

## 3. Questions et réponses

Les propositions ci-dessous attendent le visa du chef. Les valeurs existantes et les nombres issus des archives servent de références de recette ou de mesure.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel format pour le classeur unique ? | Document `.xlsx` Planner versionné. Garder les formats actuels sur les anciens parcours selon Q18. Reporter OneRoster à ADM-09. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 2 | Quelles familles importer dans la première livraison ? | Campus, salles, filières, groupes, modules et composantes, enseignants, étudiants et appartenances. Faire confirmer le minimum attendu par ADM-04. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 3 | Faut-il inclure services d’enseignement, disponibilités et calendrier dès le départ ? | Les chiffrer avec EDT et MOT après la première livraison. ME-9 les prévoit dans son classeur complet. | chef, 25 déc., vers 10 h 08 : comme proposé | Périmètre |
| 4 | Un classeur incomplet peut-il être appliqué ? | Admettre un sous-ensemble de feuilles si toutes ses références sont résolues dans la base de l’école ou le classeur. Une feuille vide n’exprime aucune suppression. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 5 | L’ordre, les noms et les en-têtes des feuilles sont-ils libres ? | Nom de feuille et en-têtes selon le modèle versionné. Ordre à l’écran libre. Ordre d’application déduit des dépendances. Signaler les feuilles ou colonnes inconnues. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 6 | Faut-il proposer une correspondance de colonnes mémorisée ? | Démarrer avec un modèle fixe. Faire recenser les exports à adapter avant d’ajouter la correspondance de ME-9. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 7 | Quelles clés pour le référentiel ? | Campus et filières par code. Confirmer le code de salle de D-08 avec RES et prévoir sa reprise sur les salles identifiées aujourd’hui par nom. Module par code existant. Composante par clé métier validée avec EDT, après contrôle des cas de même nature. | chef, 25 déc., vers 10 h 08 : comme proposé | Clés et schéma |
| 8 | Quelle clé pour une classe, un groupe ou une appartenance ? | Groupe par code de l’école dans l’année et la filière, après preuve de stabilité ou ajout d’un code. Appartenance par numéro étudiant et clé du groupe. Bloquer une ambiguïté héritée. | chef, 25 déc., vers 10 h 08 : comme proposé | Clés et schéma |
| 9 | Quelles clés pour les personnes et que faire d’un changement de clé ? | Numéro étudiant comme clé scolaire, identifiant et adresse comme contrôles de cohérence. Pour l’enseignant, adresse tant qu’aucun identifiant métier invariant n’est confirmé. Corriger une clé par un parcours explicite. | chef, 25 déc., vers 10 h 08 : comme proposé | Clés et comptes |
| 10 | Comment traiter les doublons et la normalisation ? | Bloquer les clés répétées, même avec des lignes identiques, et désigner les deux lignes. Préserver les zéros initiaux. Aligner espaces et casse sur les règles métier et les contraintes de la base. Refuser toute collision de personnes. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 11 | Quelles limites de taille et quel temps de réponse ? | Mesurer taille reçue et décompressée, lignes, cellules, durée et mémoire sur une instance représentative. Jouer les 300 lignes du module et mesurer aussi le repère d’archive de 3 000 étudiants en moins de 60 s. Fixer les plafonds et le budget après mesure, en gardant la transaction unique. | chef, 25 déc., vers 10 h 08 : comme proposé | Ouverture |
| 12 | Que fait un deuxième import du même classeur ou d’un classeur corrigé ? | Afficher inchangés les enregistrements identiques et appliquer les seules modifications de champs autorisés. Un renvoi de la même confirmation restitue le bilan du lot, y compris après une réponse perdue. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 13 | Comment distinguer cellule vide, modification et suppression ? | Une cellule facultative vide garde la valeur existante à la mise à jour. Définir une action explicite pour effacer un champ autorisé. Gérer les suppressions, retraits d’appartenance et désactivations dans leurs parcours métier. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 14 | Que faire des groupes et salles cités par un planning publié ? | Bloquer en V1 les changements structurels qui affectent un planning publié. Les modifications sûres restent visibles dans l’aperçu. Le propriétaire métier fixe la liste avant le lot concerné. | chef, 25 déc., vers 10 h 08 : comme proposé | Écritures |
| 15 | Comment activer un compte et traiter les comptes existants ? | Garder intacts les rôles et portées attribués. Créer seulement les comptes enseignants ou étudiants prévus par les services de leurs fiches. Garder les mots de passe hors classeur. Valider un parcours de remise de l’accès aux nouveaux étudiants sans adresse avant leur ouverture. | chef, 25 déc., vers 10 h 08 : comme proposé | Comptes |
| 16 | Quand envoyer les invitations ? | Aucune depuis la préparation ni la transaction. Proposer une action après import, avec envoi dédoublonné dans le contexte de l’école. | chef, 25 déc., vers 10 h 08 : comme proposé | Comptes |
| 17 | Qui importe un classeur comprenant plusieurs domaines ? | Cumuler les droits d’écriture et les portées de toutes les opérations (§ 7). Autoriser des classeurs par domaine. Toute extension de rôle ou délégation de validation à décider séparément. | chef, 25 déc., vers 10 h 08 : comme proposé | Droits |
| 18 | Quand basculer les imports existants ? | Conserver leurs contrats pendant le pilote. Proposer ensuite un calendrier de bascule des dialogues, avec inventaire des consommateurs des routes et recette ADM-01 avant chaque changement. Garder l’import utilisateurs dans son parcours système. | chef, 25 déc., vers 10 h 08 : comme proposé | Bascule |
| 19 | Où porter la classe et le groupe de langue ? | En supérieur, porter l’année et le rattachement aux groupes existants. Pour la future version scolaire, expliciter classe et groupes de langue dans les appartenances du même classeur et valider cardinalité et placement avec VSC-07 et MOT-06. Signaler les feuilles ou colonnes scolaires encore non disponibles. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat V1 et extension |
| 20 | Comment rendre les erreurs ligne par ligne ? | Donner feuille, ligne physique, colonne si possible, code stable et correction attendue. Nommer les deux lignes d’une collision et donner à la scolarité autorisée assez d’information pour retrouver l’étudiant. Afficher une synthèse et le nombre exact de lignes et d’anomalies, avec pagination si besoin. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat de retour |
| 21 | Faut-il télécharger un rapport annoté ? | Livrer d’abord la liste filtrable en ligne. Décider le téléchargement après recette, avec le poids annoncé, la reprise après coupure et une durée de disponibilité approuvée. | chef, 25 déc., vers 10 h 08 : comme proposé | Téléchargement seulement |
| 22 | Quels avertissements peut-on confirmer ? | Garder bloquants les incohérences et les refus de droit. Réserver les avertissements aux lignes sûres qui méritent une vérification et les présenter avant confirmation. Faire viser la liste métier par famille. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrôles |
| 23 | Quelle durée pour la zone de préparation et comment reprendre ? | Reprise sur le même compte et la même école via un lot serveur à durée courte. Purger les données de préparation à expiration, abandon ou application. Fixer la durée avec le chef avant de recevoir des données réelles. | chef, 25 déc., vers 10 h 08 : comme proposé | Stockage et purge |
| 24 | Que doit garder le journal, et par qui est-il consultable ? | Événement, acteur, date, référence du lot, état, nombres par famille et codes agrégés. Réutiliser les droits de lecture du journal d’ADM-01. Fixer la conservation avec la conformité et garder les cellules nominatives dans la seule zone temporaire. | chef, 25 déc., vers 10 h 08 : comme proposé | Audit |
| 25 | Une annulation métier après succès est-elle nécessaire ? | Pour la V1, annuler automatiquement la transaction en cas d’échec et corriger un import réussi par un lot vérifié. Une annulation métier de ME-9 demande une décision et des contrôles de dépendance avant de conserver des valeurs antérieures. | chef, 25 déc., vers 10 h 08 : comme proposé | Retour arrière |
| 26 | Quel lecteur serveur et quelles règles pour les feuilles actives ? | Comparer les bibliothèques avec les références du dépôt avant le choix de dépendance. Autoriser les données tabulaires, refuser les formules dans les zones importées, fichiers chiffrés et formats à macros. Ignorer aucun contenu métier en silence. | chef, 25 déc., vers 10 h 08 : comme proposé | Dépendance |
| 27 | Que faire des nomenclatures inconnues ? | Bloquer et indiquer où définir la valeur autorisée. Soumettre la création à la volée décrite dans ME-9 à une décision distincte sur ses droits et ses effets. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrôles |
| 28 | Peut-on réimporter des données suivies par Odoo ? | Garder l’autorité Odoo d’ADM-03b au pilote. Le classeur refuse l’écriture sur une donnée identifiée comme suivie par Odoo. Aucune correspondance avec des identifiants externes dans ADM-03 sans contrat partagé visé. | chef, 25 déc., vers 10 h 08 : comme proposé | Intégration pilote |
| 29 | Où placer l’entrée du parcours et qui l’essaie ? | Une entrée « Import » dans l’administration, accessible avec les droits nécessaires et réutilisable par ADM-04. Faire jouer la recette autonome par une personne extérieure au développement. | chef, 25 déc., vers 10 h 08 : comme proposé | Interface |
| 30 | Quelles dates et années accepter ? | Choisir l’année explicitement quand une feuille en dépend, refuser une année close, définir un format de date stable et lire les réglages de l’établissement. | chef, 25 déc., vers 10 h 08 : comme proposé | Contrat |
| 31 | Quelles données portent la zone et son bilan si une migration est nécessaire ? | Garder un lot court avec son plan normalisé, l’acteur, l’état et l’expiration dans la base de l’école. Conserver un reçu minimal après application, sans nom ni contenu du classeur. Établir avec le chef le niveau de preuve exigé pour le journal et la reprise. | chef, 25 déc., vers 10 h 08 : comme proposé | Migration |

## 4. Solution proposée

Le serveur lit le modèle versionné et transforme les cellules en lignes typées avec leur emplacement d’origine. Il vérifie successivement le format, les références entre lignes et la cohérence avec la base de l’école. Le catalogue de [ME-9](../../archives/plans/planner-multi-etablissements/05-configuration-import.md#L123) fournit les contrôles candidats. Chaque règle retenue reçoit un code et un test. Les champs métier sont autorisés explicitement. Les contrôles de salle, de personne, de création de compte et de portée existants sont réutilisés lorsqu’ils s’appliquent à la préparation. Le serveur les exécute avant les écritures et les envois.

Le graphe de dépendances fixe un ordre reproductible. Les campus et filières précèdent les salles et groupes qui les référencent. Les modules précèdent leurs composantes. Les appartenances attendent les étudiants, les groupes et leur année. Un parent de groupe peut figurer plus bas dans le classeur, et une boucle est refusée. L’aperçu classe les lignes par création, modification, inchangé ou erreur et indique l’année en cause. Une référence connue seulement hors de la portée de l’utilisateur se traite comme inaccessible, sans détail d’identification.

Le plan est lié à l’école, au compte et à son aperçu. À la confirmation, le serveur reprend les droits, vérifie l’état du lot et recontrôle les valeurs et références dont dépend l’aperçu. Il utilise `enTransaction` et transmet sa transaction à toutes les lectures d’application, contraintes, écritures métier et au reçu du lot. Il verrouille l’application dans la base de l’école et contrôle aussi les conflits avec les écritures unitaires par les verrous d’objets utiles et les contraintes d’unicité. Une divergence significative ou un conflit renvoie vers une nouvelle préparation. Un échec annule la transaction et libère la tentative pour une reprise vérifiée. Une confirmation déjà appliquée rend le reçu après contrôle d’accès. Un fichier identique redéposé suit à nouveau la comparaison avec la base.

```mermaid
sequenceDiagram
    actor A as Administration habilitée
    participant P as Préparation ADM-03
    participant B as Base de l’établissement
    A->>P: Déposer le classeur
    P->>B: Résoudre clés et portées
    P-->>A: Aperçu ou erreurs par feuille et ligne
    A->>P: Confirmer le lot vérifié
    P->>B: Verrouiller le lot et recontrôler dans la transaction
    alt Aperçu à jour et écritures réussies
        P->>B: Valider toutes les écritures et le reçu
        P-->>A: Bilan du lot
    else Divergence ou erreur
        P->>B: Annuler la transaction
        P-->>A: Signaler le refus et permettre une nouvelle vérification
    end
```

## 5. Fichiers créés ou modifiés

Livraison de cette mission dans ce plan et sa fiche de session. Les chemins suivants sont des emplacements proposés pour les futures PR. Les fiches de lot préciseront les fichiers d’écriture après le visa.

| Fichiers | Créés ou modifiés | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/importEtablissement/`, `backend/tests/importEtablissement/` | Créés | Lecture, catalogue de feuilles, clés, préparation, validations et tests purs | Fichiers courts, 300 lignes au plus |
| `backend/services/enseignants/ligneImport.js`, `backend/services/planning/salles.js` et services métier des groupes, cours et personnes | Modifiés selon les lots | Partager les contrôles et rendre les écritures composables, avec les tests des appels existants | 300 lignes au plus par nouveau fichier |
| `backend/routes/importEtablissementRoutes.js`, `backend/controllers/importEtablissementController.js`, branchement de l’API | Créés ou modifiés | Déposer, lire l’aperçu, abandonner et confirmer | Contrôleur de 200 lignes au plus |
| `backend/models/`, `backend/migrations/`, `backend/services/habilitations/matrice.js`, `backend/tests/integration/` | Créés ou modifiés selon visa | Zone de préparation éventuelle, droits et essais d’intégration | Modèles et tests par responsabilité |
| `frontend/src/pages/gestion/`, `frontend/src/components/importEtablissement/`, service d’API, ressources FR/EN et parcours | Créés ou modifiés | Modèle, dépôt, aperçu, corrections, confirmation et reçu | Composants de 300 lignes au plus, chargés avec la page |
| `docs/conformite/registre-traitements.md`, document du module ADM, exemples fictifs autorisés | Modifiés après visa et dans les missions correspondantes | Finalité et purge, contrat public et mise à jour de l’existant | Une entrée par sujet |

## 6. Données et migration

ADM tient `Users`, `Enseignant`, `AnneeUniversitaire` et `JournalSecurite`. VSC recense `Etudiant` et `Appartenir` après VSC-01. RES tient `Campus` et `Salle`. EDT tient `Filiere`, `Groupe`, `Cours` et `CoursComposante`. Les lots recensent les contraintes SQL et les crochets avant de choisir une clé. `Etudiant.numero_etudiant` est unique. `Groupe` rapproche déjà `annee_scolaire` et `id_annee`. L’année du rattachement est résolue par la clé du groupe. [VSC](../../plan/modules/VSC-vie-scolaire.md#L16), [RES](../../plan/modules/RES-ressources.md#L20), [EDT](../../plan/modules/EDT-emploi-du-temps.md#L23), [Etudiant.js:12](../../../backend/models/Etudiant.js#L12), [Groupe.js:51](../../../backend/models/Groupe.js#L51)

Migration éventuelle, **numéro à demander au coordinateur**. Un lot de préparation durable et son reçu justifieraient une table d’ADM par établissement. Des clés métier insuffisantes pourraient demander des colonnes et index dans un lot distinct. Étendre d’abord avec des champs facultatifs, inventorier les anciens enregistrements et les collisions, puis remplir avec des correspondances vérifiées. Rendre une clé obligatoire ou unique après preuve de compatibilité. Une ambiguïté est à résoudre avec l’école. Tester la base neuve, la base déjà peuplée et le retrait du code avec le schéma étendu. La V1 supérieure s’appuie sur les groupes et appartenances existants. Les choix de schéma scolaire restent à coordonner avec VSC-01 et VSC-07.

## 7. Sécurité, isolation et exigences produit

| Famille | Qui peut écrire aujourd’hui selon ADM-01 | Règle proposée pour ADM-03 |
|---|---|---|
| Enseignants | `enseignants.ecrire` · `resp_pedagogique` avec mandat école | Exiger le même mandat pour la fiche et sa création de compte associée. |
| Étudiants et appartenances | `etudiants.ecrire` et `appartenances.ecrire` · `scolarite` | Exiger le droit de chaque opération et contrôler les cibles résolues, y compris l’appartenance. |
| Salles et campus | `salles.ecrire` · `resp_salles` | Exiger le droit et la portée des cibles existantes ou proposées. |
| Filières | `filieres.ecrire` · `resp_pedagogique` avec mandat école | Exiger le même mandat pour toute création ou modification de filière. |
| Groupes, modules et composantes | `referentiel.ecrire` · `resp_pedagogique` ou `scolarite`, avec portée sur les couples filière et niveau | Vérifier chaque ligne et ses références, avant d’en montrer le détail puis à la confirmation. |
| Utilisateurs et rôles | `comptes.ecrire` et `comptes.roles` · `admin_systeme` | L’import générique d’utilisateurs et l’attribution des rôles restent dans leur parcours. |

Sources des droits. [matrice.js:43](../../../backend/services/habilitations/matrice.js#L43), [matrice.js:75](../../../backend/services/habilitations/matrice.js#L75), [groupeRoutes.js:34](../../../backend/routes/groupeRoutes.js#L34), [coursRoutes.js:33](../../../backend/routes/coursRoutes.js#L33), [ADM-01, annexe des routes](adm-01-routes.md).

- Exiger la session et le contexte de l’école avant la lecture du dépôt. Calculer côté serveur les droits et portées du lot à chaque accès. Exiger tous les droits du classeur mixte. Restreindre les aperçus, bilans, abandons et confirmations au compte d’origine dans la même école. Reprendre les contrôles de comptes gérés et interdire les changements directs de rôle, de portée ou de mot de passe dans le classeur.
- Isolation. I-1 pour toutes les écritures via [acces.js:15](../../../backend/models/acces.js#L15). I-6 et I-10 pour des états et quotas cloisonnés par école et compte. I-7 et I-11 pour la purge de la préparation, y compris le traitement des copies de sauvegarde selon la conservation validée. I-8 si l’envoi distinct d’invitations est retenu. I-14 pour des journaux techniques expurgés. [Audit d’isolation](../plateforme/18-audit-isolation.md)
- Limiter la taille reçue et effectivement décompressée, les feuilles, lignes, cellules et la durée avant l’application. Contrôler la structure du fichier, éviter toute résolution de lien externe, échapper les valeurs affichées et désarmer les cellules interprétables si un export est retenu. Les journaux techniques gardent les codes et les nombres, sans cellules, nom de fichier ou détail d’exception contenant des données personnelles.
- Le reçu de succès fait partie de la transaction. Le [journal actuel](../../../backend/services/journalSecurite.js#L102) accepte une transaction et intercepte ses erreurs. Si le chef exige que l’audit de succès soit obligatoire, la persistance doit propager son échec ou employer un événement durable dans la transaction. Les tentatives refusées peuvent laisser un événement minimal distinct, sans modification des tables métier.
- EP-1 pour la recette du démarrage autonome et EP-2 pour les refus exploitables. EP-12 pour les essais avec deux établissements. EP-18 et EP-19 pour le parcours et ses mesures. La règle C-5 du [plan de conformité](../../plan/conformite.md#L226) fait entrer l’évolution du registre dans les futurs lots. Appliquer les règles d’interface, dont RI-60, aux textes du futur parcours. La PR du site rend la grille du § 9 et les preuves de recette. [Règles d’interface](../../plan/regles-interface.md)

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R8 et M7 | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L47) | Appliquées au parcours de démarrage | Un modèle, un aperçu et une correction réalisables par l’école. ADM-04 portera la mesure globale EP-1. |
| R10 et N3 | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L110) | Appliquées aux téléchargements prévus | Afficher le poids du modèle avant le téléchargement et vérifier la reprise. Même règle pour le rapport si Q21 le retient. |
| R18 | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L62) | Reportée aux connecteurs scolaires ETA | Clés propres à l’établissement du supérieur, indépendantes du pays. |
| EX-03 à EX-05 | [Vérification ME-9](../../archives/plans/planner-multi-etablissements/10-verification.md#L11) | Reprises pour le démarrage et le tout ou rien | Mesure du volume du classeur et catalogue de contrôles actualisé. La décision en vigueur conserve l’atomicité du classeur. |

Le premier public est l’administration du supérieur. Codes de référence, formats de dates et vocabulaire restent indépendants du pays. Le contrat versionné permet l’ajout du vocabulaire scolaire avec VSC-07.

## 7 ter. EP-18 · Tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans appareil | La scolarité traite les inscriptions et remet les informations d’accès par le parcours approuvé. | Importer puis retrouver un rattachement sans action de l’étudiant. |
| B. Connexion lente ou coupée | Le classeur peut se préparer hors ligne. Dépôt et application demandent une connexion. Après coupure, retrouver le lot créé ou reprendre le dépôt, puis interroger l’état avant de reconfirmer. Montrer le poids avant téléchargement et reprendre le modèle après coupure. | Mesurer les ressources de page et du fichier en Slow 3G. Couper pendant le dépôt et après validation avant la réponse. Tester la reprise du téléchargement. |
| C. Salle avec écran ou sans équipement | L’import se fait au poste administratif. Un modèle fictif sert à une démonstration projetée. Un relevé papier peut être saisi ensuite par une personne habilitée. | Recette depuis un poste de gestion avec données fictives, et accès aux corrections au clavier. |

## 8. Tests prévus

- **Unitaires.** Modèle versionné, taille réellement décompressée, formule et types refusés, ordre des feuilles libre, numéros physiques après lignes vides, zéros initiaux, clés en double, collision adresse et numéro étudiant, référence manquante, groupe parent en boucle, année close, capacités et champs non autorisés.
- **Intégration.** 300 étudiants fictifs et dix erreurs distinctes, avec dix messages et état métier intact. Classeur corrigé et écritures de toutes ses feuilles. Échec injecté sur la dernière famille avec contrôle des comptes, fiches et liens après annulation. Aucun envoi sur préparation ou échec. Rejouer `imports.test.js` et les tests existants des imports et droits en cas de partage des services. Un compte géré reste intact, même si plusieurs lignes du nouveau classeur le référencent.
- **Répétition et concurrence.** Redépôt à valeurs identiques, modification permise, droits retirés entre aperçu et confirmation, mise à jour unitaire d’une référence entre les deux et pendant la transaction, deux confirmations simultanées, reçu retrouvé après une réponse perdue, purge d’un lot expiré. Un seul ensemble d’écritures métier et un seul reçu de succès par confirmation.
- **Droits et isolation.** Un cas permis et un cas refusé par famille, avec matrice réelle ADM-01. Refuser le classeur mixte si une feuille excède les droits, tester la portée filière et niveau, et essayer deux écoles et deux comptes de même identifiant de lot. Inspecter le journal et la réponse de refus pour vérifier l’absence de données hors portée.
- **Parcours et mesure.** Charger le modèle, corriger les lignes, confirmer, retrouver le reçu et faire le trajet ADM-04 en français et anglais. Vérifier clavier, focus, erreurs accessibles et grille du § 9. Mesurer durée, mémoire, poids et reprise. Le scénario scolaire VSC-07 vérifie séparément le doublon de langue et le nom affiché à la personne autorisée.

## 9. Étapes de livraison

| Lot | PR | Critère de sortie |
|---|---|---|
| 0 | Conception et fiche de session | Le coordinateur relève l’état et le chef répond aux questions qui bloquent la suite et vise ce plan. |
| 1 | Contrat du classeur, lecteur et contrôles de structure | Modèle versionné et jeux fictifs, bibliothèques arbitrées, format et limites évalués, erreurs localisées. |
| 2 | Zone serveur, résolution du référentiel, droits et aperçu | Les préparations autorisées sont isolées et expirent. Les références multi-feuilles se vérifient sans écrire de référentiel. Migration si visée. |
| 3 | Contrôles des personnes, des comptes et des appartenances | Les collisions, portées et refus ADM-01 sont couverts. Les services d’écriture composables sont testés avec les appels existants. |
| 4 | Confirmation transactionnelle et reçu | Recettes d’annulation, de reprise, de concurrence et de répétition vertes sur toutes les feuilles visées. Le journal et le registre suivent le contrat retenu. |
| 5 | Parcours du site et recette de l’école fictive | Modèle, correction, confirmation, reçu, preuve EP-18 et EP-19. Le chef autorise l’ouverture après les contrôles. |
| 6 | Passage des anciens dialogues et raccord ADM-04, selon Q18 | Basculer par parcours appuyé par sa recette et la compatibilité des clients. Le connecteur ADM-03b reste dans sa propre mission. |

## 10. Risques et retour arrière

| Risque | Contrôle et retour arrière |
|---|---|
| Références ambiguës dans une base existante | Bloquer la ligne et indiquer la clé à corriger. Ne créer une contrainte SQL qu’après inventaire et résolution des collisions. |
| Verrous trop longs ou mémoire trop forte | Mesurer sur jeux fictifs représentatifs. Réduire le nombre de requêtes et faire viser des bornes compatibles avec l’atomicité et la recette de 300 étudiants. |
| Écritures concurrentes, réponse perdue ou double clic | Recontrôler dans la transaction, s’appuyer sur les contraintes et le reçu unique, renvoyer vers la préparation si l’aperçu a changé. |
| Modifications sur un planning publié ou une donnée d’Odoo | Bloquer selon le contrat des modules propriétaires et indiquer le parcours où faire la correction. |
| Envoi irréversible ou conservation nominative excessive | Garder l’invitation hors de l’application du classeur, purger la préparation, contrôler le reçu et le journal. |
| Ouverture prématurée ou incident après déploiement | Désactiver le parcours ADM-03, garder le schéma étendu compatible et préserver les reçus. Un import déjà validé se corrige suivant Q25. |

## 11. Hors périmètre

Synchronisation Odoo et publication automatique (ADM-03b), interfaces de l’assistant (ADM-04), OneRoster (ADM-09), connecteurs nationaux (ETA), désactivation ou passage d’année (ADM-06 et services de désactivation), imports de quiz, gestion des rôles par fichier. Les affectations scolaires aux groupes de langue et d’option suivent VSC-07. Le classeur du supérieur entre en service indépendamment de cette extension.
