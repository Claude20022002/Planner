# ADM-01 · Rôles métier et habilitations à portée — conception

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · chantier ouvert le 2026-11-21 |
| Branche | `feat/adm-01-habilitations` |
| Mission | `docs/plan/missions/adm-01.md` (branche `doc/etude-planificateurs`), élargie le 6 déc. ; document de référence `adm-01-reference-roles.md` |
| Rédigé par | Claude Code (Opus 5.5), le 2026-12-06 |
| Annexe | [adm-01-routes.md](adm-01-routes.md) : les 399 routes, ce qu'elles vérifient aujourd'hui, ce qu'elles admettront |
| **Validé** | **par Claude20022002 le 2026-12-06**, plan et corrections de la relecture du coordinateur (`dc9f236e`) compris, avec les points V1 à V8 tels que proposés ; relu par le coordinateur le 6 déc. (#395) |

## 1. Objet et critère de « terminé »

Planner passe de trois rôles de compte (`admin`, `enseignant`, `etudiant`) aux **huit rôles métier** décidés par le chef le 6 décembre. Un compte en porte un ou plusieurs (contrôle d'accès par rôles), et ses droits sont la réunion de ceux de ses rôles. Le responsable pédagogique a une **portée** : l'école, une filière, une filière et un niveau, ou un cycle.

Critère de « terminé » (fiche de mission), précisé :

1. Chaque compte a au moins un des huit rôles et peut en cumuler, sauf l'étudiant, qui reste seul (réponse 3). Ses droits sont la réunion de ceux de ses rôles. *Vérifié par* : les tests de la matrice (§ 8.1) et un test de cumul.
2. Chaque route du serveur dit quels rôles elle admet ([annexe](adm-01-routes.md)). Un compte hors des rôles admis reçoit **403** ; un objet hors de sa portée ou de ses classes, **404** (réponse 4). Le serveur lit les rôles et la portée en base à chaque requête, jamais dans le jeton ni dans le corps. *Vérifié par* : un cas de test par route touchée, numéroté comme la ligne de l'annexe, et un test qui échoue si une route nouvelle n'a pas de droit déclaré (§ 8.2).
3. La grille montre à chaque rôle **ses** applications, et chaque application a un seul rôle propriétaire (§ 4.5). *Vérifié par* : le parcours `applications.spec` rejoué pour chaque rôle.
4. La portée : un responsable pédagogique à portée « filière et niveau » ne voit dans les écrans de gestion et ne modifie rien hors de cette filière et de ce niveau. *Vérifié par* : les cas PED* de l'annexe (404 hors portée, listes filtrées).
5. Les comptes `admin` d'une base existante reçoivent les six rôles du personnel (réponse 1), **sans perte de connexion** et sans que l'école reste un instant sans administrateur système. *Vérifié par* : le test de migration (§ 8.3) et un parcours rejoué avec un compte repris.

## 2. Ce qui existe

Lu sur `main` à `0d06663a` (6 déc.).

### 2.1. Le compte et son rôle

- `backend/models/Users.js:33` : `role` est une énumération `admin`, `enseignant`, `etudiant`, `etudiant` par défaut. Six des huit métiers sont fondus dans `admin`.
- `backend/models/ResponsableFiliere.js` (table `ResponsablesFilieres`) : un **enseignant** responsable d'une filière (clé `id_user`, `id_filiere`). Écrit par `POST|DELETE /api/filieres/:id/responsables` (`filiereController.js:113-136`, refus si le compte n'est pas enseignant).
- `authMiddleware.js` charge le compte depuis la session à chaque requête (`attachUserFromToken`) ; le rôle du jeton (`req.auth.role`) n'est pas lu pour décider. C'est la bonne base : on y ajoute les rôles et la portée.

### 2.2. Les intergiciels d'accès

| Fichier | Ce qu'il fait |
|---|---|
| `middleware/roleMiddleware.js` | `requireRole(...)`, `requireAdmin`, `requireEnseignant` (enseignant **ou admin**), `requireEtudiant` (étudiant **ou admin**), `requireOwnResourceOrAdmin(param)` ; tout refus en 403 |
| `middleware/accessMiddleware.js` | `requireGroupAccess` (l'étudiant de son groupe, tout autre rôle passe), `requireSelfOrStaff` (soi, ou admin et enseignant) |
| `services/planning/droits.js` | `filieresDuResponsable`, `peutGererFiliere`, `requireAdminOuResponsable`, `autoriserFiliere(résolveur)` : la portée « filière » d'aujourd'hui, en 403 |
| `middleware/mfaMiddleware.js` et `services/mfa.js:20-32` | double authentification obligatoire pour `admin`, possible pour `enseignant` |

### 2.3. Les contrôles faits dans le code

Environ cent vingt lignes de contrôleurs et de services comparent `user.role` à une valeur, dans une soixantaine de fichiers. Les principales familles :

- **contournement « admin »** (l'admin passe là où l'auteur seul passe) : `demandeReportController.js`, `imprevuController.js`, `notificationController.js`, `services/annonces/annonces.js`, `services/cours/{droits,sections,supports}.js`, `services/planning/{reports,reservations,seances,examens,imprevus,lienVisio}.js`, `services/presences/appel.js` ;
- **réservé à l'administration** : `services/presences/{appel,changementTelephone}.js` (signalements, téléphone de l'étudiant), `services/planning/reservations.js:258` (annuler), `services/calendrier/envoiEdt.js:168` (envoi de l'emploi du temps mensuel : admin ou responsable) ;
- **réservé à l'enseignant ou à l'étudiant** : `services/{ia,quiz,studio,jeux}/*`, `services/cours/sondages.js`, `services/presences/scanAppel.js` ;
- **« les admins » comme destinataires ou comme personnel** : `utils/notificationHelper.js:83` (`notifierAdministrateurs`, appelée par huit services), `services/planning/examens.js:193,221` (les surveillants sont les comptes `admin`), `services/desactivation/regles.js:55` (le dernier admin actif ne se désactive pas), `services/premierAdmin.js` ;
- **listes de rôles** : `utils/validationHelper.js:170`, `controllers/userController.js:31`, `services/statistiques/usage.js:54`, `services/bibliotheque/documents.js:17`, `config/referentiel.js:42` (`RESERVABLE_PAR`).

### 2.4. Le site

- `components/layouts/navigation.jsx` : un menu **par rôle** (`admin`, `enseignant`, sinon étudiant) ; le responsable de filière reçoit une section « Préparation » (`estResponsable`).
- `components/applications/catalogue.js` : sept applications **par thème** (`planning`, `pedagogie`, `personnes`, `etablissement`, `annonces`, `activites`, `bibliotheque`), construites depuis les rubriques déjà permises. « Personnes » mêle comptes et journal de sécurité avec les fiches ; « Établissement » mêle l'identité avec les salles, le calendrier et les créneaux.
- `components/common/PrivateRoute.jsx` (`requiredRole`, `allowResponsable`) garde 55 pages (`App.jsx`, `routes/*.jsx`) ; `utils/droits.js` (`estResponsable`, `peutPreparer`, `filieresGerables`) ne sert qu'à l'affichage.

### 2.5. Les autres systèmes qui lisent le rôle

| Système | Où | Ce qu'il fait |
|---|---|---|
| Application mobile | `mobile/src/auth/AuthContext.jsx:63` | refuse tout compte dont `user.role` n'est pas `etudiant` |
| ClassQuiz (OIDC) | `services/oidc/provider.js:21,64` | `ROLES_AUTORISES = ["enseignant", "admin"]` |
| StudyLib (jeton RS256, JWKS) | `utils/jetons.js:68` ; côté StudyLib `UserRole::fromPlanner` | lit la revendication `role` : `etudiant`, `enseignant`, `admin` ; tout autre valeur n'ouvre rien |
| `/api/auth/me` | `authController.js:94-109` | renvoie `role` et, pour l'enseignant, `responsabilites` (ses filières) |
| Seed, démo, commande `premier-admin` | `seed.js:576`, `services/premierAdmin.js` | créent des comptes `admin` |
| Tests et parcours | `tests/integration/helpers/testApp.js` (`createUser("admin")`), `frontend/tests/parcours/*.spec.cjs` (dont `entreRoles.spec`, `applications.spec`) | se connectent en `admin` |

### 2.6. Ce qui gêne

- `requireEnseignant` et `requireEtudiant` laissent passer `admin` : un nom ne dit pas qui passe. ADM-01 les remplace par des droits nommés.
- La portée est en 403 aujourd'hui (`autoriserFiliere`) ; la réponse 4 la passe en 404.
- `navigation.jsx` fait déjà 260 lignes : il se découpe par rôle avant de grossir.

## 3. Questions et réponses

Posées au chef le 6 décembre par l'outil de questions, en quatre séries et une série de précisions. Toutes les réponses sont celles proposées, sauf la 6, à laquelle le chef a répondu par le tableau des acteurs ci-dessous.

**Lien avec `decisions.md`** : la ligne « Rôles de Planner » (`09005cd6`) disait « un seul rôle par compte » et « admin → administrateur système seul ». La ligne « Rôles de Planner, suite » (`1471582f`) l'a remplacée sur le premier point (cumul permis) et demandait de reposer le second. Les réponses 1 et 3 de cette session (6 déc., après midi, série 1) tranchent : cumul, sauf l'étudiant ; les comptes `admin` reçoivent les six rôles du personnel. Le coordinateur a écrit les lignes « Rôles de Planner, reprise des comptes `admin` » (cumul sauf l'étudiant ; `admin` → six rôles du personnel, remplace la ligne du matin) et le visa du chef (migration 0106, répartition des lots) dans `decisions.md` (`6b9baee2`, `721d55b8`, branche `doc/etude-planificateurs`).

| N° | Question | Réponse du chef | Bloque |
|---|---|---|---|
| 1 | Rôles des comptes `admin` existants le jour de la migration | **les six rôles du personnel** (administrateur système, direction, secrétariat et scolarité, responsable pédagogique, responsable des salles, comptabilité) ; l'administrateur système retire ensuite les rôles en trop | lot a |
| 2 | Le responsable de filière, et le Planificateur du 5 déc. | **responsable pédagogique à portée « filière »**, il garde le rôle enseignant ; sans portée restreinte = toute l'école ; le **Planificateur est ce rôle**, pas de neuvième rôle | lot a |
| 3 | Cumul de l'étudiant avec un rôle du personnel | **non** : l'étudiant reste seul ; le parent se cumulera avec tout rôle du personnel (ADM-05) | lot a |
| 4 | Code hors rôle ou hors portée | **403 hors rôle, 404 hors portée** | lot c |
| 5 | Ce que lit la direction | **tout** (étudiants, enseignants, emploi du temps, salles, notes, finance, statistiques), sans écriture ; configuration technique et journal restent à l'administrateur système | lot c |
| 6 | Validations de la direction | tableau des acteurs (ci-dessous) : **la direction valide les emplois du temps et fixe les contraintes générales** | — |
| 6a | Ranger les six acteurs du tableau | **dans les rôles 3 et 4** : responsable de la scolarité et secrétariat pédagogique → secrétariat et scolarité ; coordinateur pédagogique et responsable des emplois du temps → responsable pédagogique | lot a |
| 6b | Valider puis publier | le responsable demande la validation, la direction valide ou renvoie avec un motif, le responsable publie ensuite, jamais avant ; **l'étape est une fonction EDT à part, EDT-10** (numéro donné par le coordinateur) ; ADM-01 crée le droit « valider » | hors ADM-01 |
| 6c | Qui modifie la page Configuration | **la direction** applique les réglages et les contraintes de l'école ; le responsable pédagogique les lit et vérifie à blanc | lot c |
| 6d | Ce qu'écrit le secrétariat | **données et changements** : étudiants et leurs groupes, saisie des cours et des groupes, traitement des reports et des imprévus ; construction, génération et publication restent au responsable pédagogique | lot c |
| 7 | Portée « niveau » dans le supérieur | **école, filière, filière et niveau** (le champ `niveau` des groupes et des cours), **cycle** (le cycle des filières) ; niveau et cycle du scolaire avec le lot 1 de VSC-01 | lot a |
| 8 | Double authentification | **obligatoire pour les six rôles du personnel** ; possible pour l'enseignant ; fermée à l'étudiant et au parent | lot a |
| 9 | Fiches des enseignants | **responsable pédagogique** ; secrétariat et direction les lisent | lot c |
| 10 | Création des comptes et des rôles | **l'administrateur système** crée tout compte et donne ou retire tout rôle ; le secrétariat crée et importe des comptes étudiants seulement ; le responsable pédagogique, des comptes enseignants seulement ; **personne ne se donne un rôle à soi-même** | lot b |
| 11 | Annonces | **selon la portée** : direction et secrétariat à toute l'école, responsable pédagogique à sa portée, enseignant à ses groupes (COU-12), administrateur système aucune sans rôle métier | lot c |
| 12 | Calendrier, créneaux, identité | calendrier et créneaux au **responsable pédagogique**, lus par tous ; identité de l'école à l'**administrateur système** | lot c |
| 13 | Statistiques | l'application est à la **direction** ; le responsable des salles lit l'occupation des salles, le responsable pédagogique la charge des enseignants dans sa portée, l'administrateur système l'usage technique | lot c |
| 14 | Suivi, visa, vacataires, signalements | suivi et visa : **responsable pédagogique** (portée) ; export des vacataires : **comptabilité** en plus ; signalements de présence et téléphone : **secrétariat et scolarité** | lot c |
| 15 | « Enseignant non éditeur » et « invité » de Moodle | **ni l'un ni l'autre** (§ 4.9) | — |
| 16 | Le parent | **rôle prévu, pas attribuable** avant ADM-05 | lot a |

**Tableau des acteurs donné par le chef** (réponse 6) :

| Acteur | Rôle | Rôle de Planner (réponse 6a) |
|---|---|---|
| Direction de l'établissement | valide les emplois du temps et fixe les contraintes générales | 2 · direction |
| Responsable de la scolarité | coordonne la préparation et organise les cours | 3 · secrétariat et scolarité |
| Coordinateur pédagogique | répartit les matières, enseignants et volumes horaires | 4 · responsable pédagogique |
| Responsable des emplois du temps | construit, ajuste et publie les plannings | 4 · responsable pédagogique |
| Secrétariat pédagogique | saisit les données et gère les modifications | 3 · secrétariat et scolarité |
| Enseignants | communiquent leurs disponibilités et contraintes | 5 · enseignant |

**Conseil collé par le chef pendant la session** (réponse d'un autre assistant sur le processus de planification) : il confirme le cumul des rôles, l'étape de validation et le journal de qui modifie et valide. Il donne au gestionnaire des salles les indisponibilités des salles : c'est repris dans le rôle 6. Il fait publier l'emploi du temps par la direction : **écart non repris**, la réponse 6b du chef fait foi (la direction valide, le responsable publie).

**Points soumis au visa**, proposés par ce plan sans question à part (le chef les tranche en visant ; V2 suit la proposition du coordinateur après sa relecture du 6 déc., #395) :

| N° | Point | Proposition |
|---|---|---|
| V1 | Double authentification des anciens responsables de filière | la réponse 8 la rend obligatoire pour eux (rôle 4). **Sort** : tant qu'il ne l'a pas configurée, un ancien responsable ne passe que les routes de session et de configuration de la double authentification (403 `MFA_SETUP_REQUIRED` partout ailleurs, y compris ses routes d'enseignant), exactement comme un admin aujourd'hui ; le site le conduit à « Sécurité » ; aucun délai de grâce, et la double authentification n'est jamais désactivable pour lui. **Avis** : la migration crée une notification pour chacun de ces comptes et une notification récapitulative pour chaque administrateur système de l'école ; avant le déploiement, le chef prévient l'école pilote (liste au journal de la migration, événement `roles_repris`). Le lot a ne passe en production qu'après cet avis |
| V2 | Revendication `role` des jetons (StudyLib, ClassQuiz) et `Users.role` | une **valeur de compatibilité** (§ 4.7), proposée par le coordinateur après sa relecture : `admin` **seulement** pour un compte qui a `admin_systeme` ou les six rôles repris ; un comptable, un responsable des salles ou une direction seuls ne deviennent jamais `admin`, ni dans StudyLib et ClassQuiz, ni dans l'image précédente. La descente de la migration est refusée dès qu'un rôle a été attribué hors de la migration (§ 6) ; une revendication `roles` (liste) s'ajoute |
| V3 | Lecture du référentiel commun | les noms des filières, groupes, cours, salles, créneaux et du calendrier restent lisibles par tout compte connecté, comme aujourd'hui (les écrans des étudiants et des enseignants en ont besoin). La portée filtre les **écrans de gestion** et toute écriture |
| V4 | Écarts à la matrice de référence | listés au § 4.2 : chacun suit une réponse du chef ou le moindre privilège |
| V5 | Bibliothèque (modération, BIB-06) | propriétaire : responsable pédagogique ; dépôt sans modération pour le personnel et l'enseignant, comme aujourd'hui pour `admin` et `enseignant` |
| V6 | Surveillants d'examen | « personnel » = un compte qui a au moins un des six rôles du personnel, comme les comptes `admin` aujourd'hui |
| V7 | Avis « aux administrateurs » | chaque sujet a ses destinataires (§ 4.7) au lieu de tous les `admin` |
| V8 | Commande `premier-admin` (école neuve) | le premier compte reçoit les **six rôles du personnel**, comme un admin repris (réponse 1) : sans cela, un administrateur système seul ne pourrait rien faire d'autre, et il ne peut pas se donner un rôle à lui-même. Il répartit ensuite les rôles en créant d'autres comptes |

## 4. Solution

### 4.1. Les rôles

| N° | Code | Libellé (fr) | Attribuable | Se cumule avec |
|---|---|---|---|---|
| 1 | `admin_systeme` | Administrateur système | oui | tout rôle sauf étudiant |
| 2 | `direction` | Direction | oui | idem |
| 3 | `scolarite` | Secrétariat et scolarité | oui | idem |
| 4 | `resp_pedagogique` | Responsable pédagogique (avec une ou plusieurs portées) | oui | idem |
| 5 | `enseignant` | Enseignant | oui | idem |
| 6 | `resp_salles` | Responsable des salles | oui | idem |
| 7 | `comptabilite` | Comptabilité | oui | idem |
| 8 | `etudiant` | Étudiant | oui | **aucun** (réponse 3) |
| 8 | `parent` | Parent | **non avant ADM-05** (réponse 16) | tout rôle du personnel, plus tard |

Règles tenues par le serveur, dans `services/habilitations/attribution.js` :

- un compte actif a au moins un rôle ;
- `etudiant` ne se cumule pas ; `parent` est refusé (409 `role_non_attribuable`) jusqu'à ADM-05 ;
- seul `admin_systeme` donne ou retire un rôle, **jamais sur son propre compte** (403) ; le secrétariat crée des comptes `etudiant`, le responsable pédagogique à portée école des comptes `enseignant` (réponse 10), sans autre rôle ;
- l'école garde **au moins un administrateur système actif** : retirer ce rôle au dernier, ou désactiver ce compte, est refusé (409 `dernier_admin_systeme`), comme la règle du dernier admin d'aujourd'hui (`desactivation/regles.js:55`) ;
- chaque attribution, retrait ou changement de portée va au journal de sécurité (`role_attribue`, `role_retire`, `portee_modifiee`), avec l'auteur, le compte et le rôle.

### 4.2. Les droits par rôle

La matrice du document de référence est la base (décision du 6 déc.), avec ses quatre niveaux : **C**onsultation, **O**pérationnel (créer, modifier dans son périmètre), **V**alidation, **A**dministration. Un tiret : aucun accès. « limité » : ses propres données, ou celles de sa portée ou de ses classes.

| Domaine | SYS | DIR | SCO | PED | ENS | SAL | CPT | ETU |
|---|---|---|---|---|---|---|---|---|
| Comptes, rôles, sécurité, journal | A | — | O limité (comptes étudiants) | O limité (comptes enseignants, portée école) | — | — | — | — |
| Identité de l'école | A | C | — | — | — | — | — | — |
| Contraintes générales (Configuration du moteur) | — | A | — | C, vérification à blanc | — | — | — | — |
| Filières | — | C | C | O (portée école) | C | — | — | — |
| Groupes, cours, composantes | — | C | O | O limité (portée) | C | — | — | — |
| Enseignements, services, préparation | — | C | C | O limité (portée) | ses services | — | — | — |
| Fiches des enseignants | — | C | C | O (portée école) | C, la sienne | C | — | — |
| Étudiants et leurs groupes | — | C | O | C limité (portée) | ses classes | — | — | soi |
| Calendrier, créneaux, événements | — | C | C | O (portée école) | C | C | — | C |
| Construire, générer, publier l'emploi du temps | — | C | C | O (génération et publication : portée école) | C, le sien | C | — | C, le sien |
| Valider l'emploi du temps (EDT-10) | — | **V** | — | — | — | — | — | — |
| Changements : reports, imprévus | — | C | O | O (portée école) | ses demandes | — | — | — |
| Salles, campus, équipements, indisponibilités, réservations | — | C | C | C | réserver (selon la salle) | **O, V** | — | — |
| Examens et surveillances | — | C | C | O (portée école) | ses surveillances | C | — | ses examens |
| Suivi, visa des séances | — | C | — | O limité (portée) | viser sa séance | — | — | — |
| Export des vacataires | — | C | — | O (portée école) | — | — | O | — |
| Appel, corrections, signalements de présence | — | C | O | O limité (portée) | sa séance | — | — | scanner |
| Annonces | — | O (école) | O (école) | O (portée) | O (ses groupes) | — | — | lire |
| Statistiques | usage | C (tout) | — | charge des enseignants (portée) | — | occupation des salles | — | — |
| Espace de cours, quiz, jeux | — | C | — | C, modération (portée) | O (ses classes) | — | — | ses classes |
| Notes (VSC-08), finance (FIN) : à venir | — | C | C | C | O limité | — | O (finance) | C limité |

**Écarts à la matrice de référence** (V4) :

- administrateur système : la ligne « CRUD partout » n'est pas retenue (décision du 6 déc.) ;
- secrétariat : opérationnel sur les groupes, les cours et les changements, au lieu de « R » sur l'emploi du temps (réponse 6d) ;
- responsable pédagogique : opérationnel sur les fiches des enseignants (réponse 9), lecture des contraintes générales seulement (réponse 6c) ;
- direction : « V » sur l'emploi du temps et « A » sur les contraintes générales (réponses 6b, 6c), au lieu de « R » partout ;
- responsable des salles et comptabilité : pas de lecture de la liste des étudiants dans ADM-01 (moindre privilège ; la lecture « limitée » de la comptabilité viendra avec FIN) ;
- l'administrateur ne lit plus les notifications des autres comptes (`requireOwnResourceOrAdmin` sur `/notifications`).

Le code traduit ce tableau en **droits nommés** (`etudiants.ecrire`, `moteur.appliquer`, `planning.publier`…), chacun avec la liste de ses rôles, dans un seul fichier (`services/habilitations/matrice.js`). Une route exige un droit, jamais un rôle écrit en dur.

### 4.3. La portée

```mermaid
erDiagram
    Users ||--o{ RolesComptes : "porte"
    RolesComptes ||--o{ PorteesRoles : "limité par (rôle 4)"
    Filiere ||--o{ PorteesRoles : "filiere, filiere_niveau"
    Users { int id_user PK }
    RolesComptes { int id_user PK; string role PK; int attribue_par; datetime attribue_le }
    PorteesRoles { int id_portee PK; int id_user; string role; string type; int id_filiere; string niveau; string cycle }
```

- Types : `ecole`, `filiere` (`id_filiere`), `filiere_niveau` (`id_filiere` et `niveau`, la valeur du champ `niveau` des groupes et des cours), `cycle` (une valeur de `Filiere.cycle` : toutes les filières de ce cycle). Un responsable peut avoir plusieurs portées ; sa portée est leur réunion.
- **La portée est toujours écrite** : un rôle 4 sans ligne de portée n'ouvre rien (refus par défaut). La portée « toute l'école » est une ligne `ecole`, jamais l'absence de ligne.
- Résolution d'un objet : groupe → (`id_filiere`, `niveau`) ; cours → (`id_filiere`, `niveau`) ; composante, enseignement, séance, examen → ceux de leur cours et de leurs groupes. **Toutes** les filières et tous les niveaux de l'objet doivent être dans la portée (règle d'aujourd'hui, `autoriserFiliere`, étendue au niveau).
- Les listes des écrans de gestion sont filtrées à la portée (préparation, enseignements, suivi, charges, étudiants, appartenances, séances). Une route qui agit sur toute l'école (générer, publier, conflits, calendrier) exige la portée `ecole` (sigle PED-é).
- Le niveau et le cycle du scolaire se brancheront sur les référentiels du lot 1 de VSC-01 : un nouveau type de portée, sans changer le reste (hors périmètre, § 11).

### 4.4. Route → rôles admis

La table complète, route par route, est dans l'[annexe](adm-01-routes.md) : **399 routes**, dont 261 changent et 78 appliquent la portée. Les familles :

| Famille (routeurs) | Aujourd'hui | Après ADM-01 |
|---|---|---|
| Comptes, désactivations, journal (`users`, `journal-securite`) | admin | SYS ; soi pour son profil |
| Identité de l'école (`etablissement`) | admin | SYS (DIR lit la configuration) |
| Configuration du moteur (`moteur`, `parametres-planning`) | admin | DIR applique ; DIR et PED-é lisent et vérifient à blanc |
| Référentiel (`filieres`, `groupes`, `cours`, `composantes`) | lecture : tout compte ; écriture : admin ou responsable de sa filière | lecture inchangée ; écriture PED* et SCO ; filières PED-é ; responsables de filière : SYS |
| Préparation (`enseignements`, `preparation`) | admin ou responsable de filière | PED* (DIR lit) |
| Enseignants (`enseignants`) | admin | PED-é écrit ; DIR, SCO, PED, SAL, ENS lisent |
| Étudiants (`etudiants`, `appartenances`) | admin | SCO écrit ; DIR et PED* lisent |
| Calendrier, créneaux, événements | admin | PED-é écrit ; lecture inchangée |
| Salles, campus, réservations | admin | SAL (DIR lit les réservations) |
| Planification (`affectations`, `conflits`, `generation-automatique`, `emplois-du-temps`, `examens`) | admin | PED* pour une séance, PED-é pour générer, publier, conflits, examens ; DIR, SCO, SAL lisent |
| Changements (`demandes-report`, `imprevus`, `disponibilites`) | admin ; enseignant pour soi | SCO et PED-é ; ENS pour soi |
| Suivi (`suivi`) | admin | PED* ; vacataires : CPT et PED-é |
| Présences (`presences`) | enseignant de la séance, admin | ENS de la séance ; corrections SCO et PED* ; signalements et téléphone SCO |
| Annonces, notifications | contrôle dans le service | selon la réponse 11 ; notifications : soi seul |
| Espace de cours, sondages, devoirs | enseignant affecté, admin | ENS affecté ; PED* à la place d'admin ; DIR lit |
| Statistiques | admin | DIR ; SAL (salles), PED* (charge), SYS (usage) |
| Studio quiz, quiz, jeux, IA, services | enseignant ou étudiant | **inchangé** (138 routes inchangées en tout) |

### 4.5. Application → rôle

Chaque application a **un seul rôle propriétaire**. D'autres rôles peuvent y entrer (colonne « aussi »), chacun avec ses droits de l'annexe. La grille montre à un compte les applications de ses rôles, et celles où il entre.

| Application | Propriétaire | Rubriques (menu d'aujourd'hui) | Aussi |
|---|---|---|---|
| Administration système | SYS | Utilisateurs (comptes, rôles, portées), Journal de sécurité, Identité de l'école | — |
| Direction | DIR | Tableau de bord, Statistiques, Configuration (règles de génération, réglages), Validation des emplois du temps (EDT-10) | SYS (usage), SAL et PED (leur part des statistiques), PED (Configuration en lecture) |
| Scolarité | SCO | Étudiants, Signalements de présence, Demandes de report, Imprévus, Annonces (rédaction à l'école) | PED-é (reports, imprévus), DIR (lecture) |
| Pédagogie | PED | Filières, Groupes, Cours, Enseignements, Enseignants, Préparation | SCO (groupes, cours), DIR (lecture) |
| Planification | PED | Emplois du temps (grille, liste, mois), Génération, Conflits, Examens, Suivi, Calendrier, Créneaux, Emploi du temps mensuel | DIR, SCO, SAL (lecture) ; CPT (export des vacataires) |
| Salles | SAL | Campus, Salles (capacités, équipements, indisponibilités), Réservations | DIR (lecture) |
| Comptabilité | CPT | Export des vacataires (aujourd'hui) ; Frais et caisse (FIN), Paiements (PAI), Vacataires et heures (RHP) quand ils existeront | DIR (lecture) |
| Espace enseignant | ENS | Tableau, Emploi du temps, Mes classes, Mes quiz, Mon service, Mes surveillances, Jeux, Annonces (ses groupes) | PED (modération dans sa portée) |
| Bibliothèque | PED (modération, V5) | Documents | tous les rôles en lecture et en dépôt |
| Portail étudiant et parent | ETU | Tableau, Annonces, Emploi du temps, Mes examens, Mes cours, Quiz | PAR après ADM-05 |

Communs à tout compte, hors grille : Notifications, Paramètres, Sécurité (double authentification), Annonces reçues.

**Modules du § 5 de `parcours-et-applications.md`** : la colonne « Scolarité, administration » se scinde ainsi (le fichier se met à jour au lot d, par le coordinateur s'il le tient) :

| Module | Rôle propriétaire de l'action « administration » |
|---|---|
| Planification (EDT) | PED (décrire, calculer, ajuster, publier) ; DIR (valider) ; SCO (reports et imprévus) |
| Ressources (RES) | SAL |
| Suivi (SUI) | PED (visas, heures réalisées) ; SCO (justificatifs, assiduité par élève) |
| Vacataires et heures (RHP) | CPT (état de paie) ; PED (service prévu et réalisé) |
| Évaluations (VSC) | SCO (relevés, bulletins) ; PED (maquettes, crédits) ; DIR (jurys, validation) : à préciser par VSC-08 |
| Vie scolaire et familles (VSC) | SCO |
| Inscriptions (INS) | SCO |
| Frais et caisse (FIN), Paiements (PAI) | CPT |
| Documents vérifiables (DOC) | SCO (délivrance) ; DIR (signature) : à préciser par DOC |
| Pilotage (PIL) | DIR |
| Échanges avec l'État (ETA) | SCO |
| Stages (STA) | SCO |
| Formation et financeurs (FOR) | SCO ; CPT (financeurs) |
| Jeux pédagogiques (JEU), Option IA (IAG) | SYS (allumer pour l'école, quota) |

**Pages du site** (`PrivateRoute`) : la garde ne lit plus `role` mais les droits renvoyés par `/auth/me`. Elle reste un confort d'affichage ; le serveur décide.

| Pages | Aujourd'hui | Après |
|---|---|---|
| `/gestion/utilisateurs`, `/gestion/journal-securite`, `/gestion/identite` | admin | SYS |
| `/dashboard/admin` (devient le tableau de la direction), `/statistiques` | admin | DIR ; SAL, PED, SYS pour leur part |
| `/gestion/configuration` | admin | DIR ; PED en lecture |
| `/gestion/etudiants`, `/gestion/signalements-presence` | admin | SCO (DIR, PED en lecture pour les étudiants) |
| `/gestion/demandes-report`, `/gestion/imprevus` | admin | SCO, PED-é |
| `/gestion/filieres`, `/gestion/enseignants` | admin | PED-é (lecture : DIR, SCO) |
| `/gestion/groupes`, `/gestion/cours` | admin, responsable | PED*, SCO |
| `/gestion/enseignements`, `/gestion/preparation`, `/gestion/suivi` | admin, responsable | PED* (DIR lit) |
| `/gestion/emplois-du-temps`, `/gestion/affectations`, `/gestion/conflits`, `/gestion/generation-automatique`, `/gestion/examens`, `/gestion/calendrier`, `/gestion/creneaux` | admin | PED-é (lecture : DIR, SCO, SAL) |
| `/emploi-du-temps/mensuel` | connecté | inchangé |
| `/gestion/salles`, `/gestion/campus`, `/reservations` | admin | SAL |
| `/appel/:id`, `/mes-classes/:idCours/:idGroupe`, `/appel/:id/projection` | enseignant, admin | ENS ; PED* et DIR à la place d'admin |
| `/mes-examens` (surveillances) | étudiant, admin | ETU ; personnel surveillant |
| `/securite` | admin, enseignant | tout rôle du personnel, ENS |
| pages de l'enseignant et de l'étudiant | enseignant / étudiant | inchangé |

### 4.6. Comptes et attribution

- **API** : `GET /api/users/:id/roles`, `PUT /api/users/:id/roles` (liste complète des rôles et des portées, remplacée d'un bloc, en transaction), réservées à SYS. Les créations limitées passent par les routes existantes (`POST /api/etudiants`, import ; `POST /api/enseignants`, import), qui donnent le seul rôle de leur famille. `POST|DELETE /api/filieres/:id/responsables` écrivent désormais un rôle 4 à portée `filiere` (SYS).
- **Écran** : dans « Utilisateurs », un panneau « Rôles » par compte, une case par rôle et, pour le rôle 4, la liste de ses portées (école, filière, filière et niveau, cycle), choisies dans des listes (RI-10). La case de son propre compte est grisée, avec la raison (RI-34). Le retrait du rôle du dernier administrateur système est refusé avec sa raison.
- Le passage au rôle enseignant d'un compte d'un autre rôle (import des enseignants, question déjà posée au chef) devient : le responsable pédagogique **ajoute** le rôle enseignant à un compte du personnel (cumul), et ne touche jamais à un compte étudiant (refus, réponse 3).

### 4.7. Les autres systèmes

| Système | Ce qui change |
|---|---|
| Serveur, chaque requête | `attachUserFromToken` charge en une lecture le compte, ses rôles et ses portées (`include`) ; `req.user.roles`, `req.user.portees`. Rien n'est lu dans le jeton pour décider |
| `/api/auth/me` | renvoie `roles`, `portees` et `droits` (la liste des droits nommés du compte, pour l'affichage) ; garde `role` (compatibilité) et `responsabilites` jusqu'au lot f |
| Valeur de compatibilité `role` (V2) | `etudiant` si le compte est étudiant ; sinon `admin` s'il a `admin_systeme` ou les six rôles du personnel ; sinon `enseignant` s'il a le rôle enseignant ; sinon `personnel`, une valeur nouvelle qui n'ouvre rien dans l'ancien code, StudyLib ni ClassQuiz. Chaque compte repris garde sa valeur d'aujourd'hui (un admin repris a les six rôles ; un ancien responsable de filière reste `enseignant`). Écrite dans `Users.role` à chaque changement de rôles, jusqu'au lot f ; la migration ajoute `personnel` à l'énumération |
| Jeton d'accès | revendication `role` = la valeur de compatibilité ; revendication `roles` ajoutée (liste), pour que StudyLib et ClassQuiz puissent l'adopter plus tard |
| ClassQuiz (OIDC) | `ROLES_AUTORISES` lit la valeur de compatibilité (`enseignant`, `admin`) : même résultat qu'aujourd'hui pour les comptes repris ; un compte `personnel` n'y entre pas |
| Application mobile | inchangée : l'étudiant ne se cumulant pas, `role === "etudiant"` reste exact. Le parent viendra avec ADM-05 et MOB-05 |
| Avis « aux administrateurs » (V7) | `notifierAdministrateurs` reçoit un sujet : demandes de report et imprévus → SCO ; conflits, envoi de l'emploi du temps mensuel, services refusés → PED à portée école ; réservations → SAL ; désactivations → SYS |
| Surveillants (V6) | `examens.js` : « personnel » = un compte qui a un des six rôles du personnel |
| Seed et démo | une école de démonstration avec un compte par rôle, un compte cumulant (enseignant et responsable pédagogique à portée filière et niveau), et le compte `admin` d'aujourd'hui repris avec six rôles |
| `premier-admin` | (V8) crée le premier compte avec les six rôles du personnel (une école neuve doit pouvoir tout faire avant de répartir) ; la règle « un seul premier admin » compte les administrateurs système |
| Parcours | une aide `connecterEn(role)` ; les parcours d'administration se connectent avec le compte qui a le rôle utile ; `entreRoles.spec` et `applications.spec` rejoués pour chaque rôle |
| Plans en cours | COU-04 (modération par le « responsable de filière ») et COU-12 (portées des annonces) : rôle 4 à sa portée. EDT-01, EDT-02, EDT-03 (`requireAdmin`) : droits de l'annexe, à reprendre par la branche qui fusionne la dernière ; le coordinateur les prévient |

### 4.8. Double authentification

`mfaObligatoire(user)` devient : le compte a au moins un des six rôles du personnel (réponse 8). Possible pour l'enseignant, refusée à l'étudiant (et au parent). Les comptes `admin` repris l'ont déjà ; les anciens responsables de filière la configurent à leur première connexion (V1).

### 4.9. Les rôles de Moodle

| Rôle de Moodle | Équivalent dans Planner |
|---|---|
| Administrateur | administrateur système (technique seul) |
| Manager | direction (lecture de tout, validation) avec responsable pédagogique à portée école |
| Créateur de cours | responsable pédagogique (cours, enseignements) |
| Enseignant | enseignant |
| Enseignant non éditeur | **absent** (réponse 15) : se traitera plus tard par classe, avec COU ou VSC-08, pas comme un rôle |
| Étudiant | étudiant |
| Invité | **absent** (réponse 15) : les pages publiques (vitrine, vérification d'un document) suffisent |

### 4.10. Le contrôle d'une requête

```mermaid
sequenceDiagram
    participant C as Client
    participant A as authenticateToken
    participant D as exigerDroit("groupes.ecrire")
    participant P as exigerPortee(groupeDeLaRequete)
    participant R as Contrôleur
    C->>A: PUT /api/groupes/12
    A->>A: session + compte + rôles + portées (une lecture)
    A->>D: req.user
    alt aucun rôle du compte n'a le droit
        D-->>C: 403
    else droit présent
        D->>P: suite
        P->>P: groupe 12 → (filière, niveau)
        alt hors de toutes les portées du compte
            P-->>C: 404
        else dans la portée (ou rôle sans portée : SCO)
            P->>R: suite
            R-->>C: 200
        end
    end
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/models/RoleCompte.js`, `backend/models/PorteeRole.js` | créés | les deux tables | < 60 |
| `backend/migrations/0106-roles-habilitations.js` | créé | numéro réservé par le coordinateur le 6 déc. | < 200 |
| `backend/services/habilitations/roles.js` | créé | liste des rôles, règles de cumul, valeur de compatibilité | < 120 |
| `backend/services/habilitations/matrice.js` | créé | droits nommés → rôles (§ 4.2), seule source | < 250 |
| `backend/services/habilitations/portee.js` | créé | portée d'un compte, résolution d'un objet, filtre des listes | < 250 |
| `backend/services/habilitations/attribution.js` | créé | donner, retirer, dernier administrateur, journal | < 200 |
| `backend/middleware/habilitationMiddleware.js` | créé | `exigerDroit` (403), `exigerPortee` (404) | < 120 |
| `backend/middleware/roleMiddleware.js`, `accessMiddleware.js`, `services/planning/droits.js` | modifiés puis réduits | adaptateurs le temps des lots c, retirés au lot f | — |
| `backend/middleware/authMiddleware.js`, `services/mfa.js`, `controllers/authController.js`, `utils/jetons.js`, `services/oidc/provider.js` | modifiés | rôles chargés, double authentification, `/me`, jeton | inchangée à ± 20 |
| `backend/routes/*.js` (45 routeurs de l'annexe) | modifiés | un droit par route | inchangée |
| contrôleurs et services du § 2.3 | modifiés | `user.role === "admin"` → droit nommé ou portée | inchangée |
| `backend/controllers/userController.js` et `backend/routes/userRoutes.js` | modifiés | routes des rôles ; contrôleur sous 200 lignes (la logique va dans `attribution.js`) | < 200 |
| `backend/utils/notificationHelper.js`, `services/planning/examens.js`, `services/premierAdmin.js`, `seed.js` | modifiés | § 4.7 | — |
| `frontend/src/components/layouts/navigation/` (`index.js` et un fichier par application) | créés, remplacent `navigation.jsx` | menu et titres par rôle | < 150 chacun |
| `frontend/src/components/applications/catalogue.js` | modifié | applications par rôle propriétaire | < 120 |
| `frontend/src/components/common/PrivateRoute.jsx`, `frontend/src/utils/droits.js` | modifiés | garde par droit | < 80 |
| `frontend/src/pages/gestion/utilisateurs/RolesCompte.jsx` | créé | panneau « Rôles » | < 200 |
| `frontend/src/i18n/ressources/roles.{fr,en,ar}.js` | créés | libellés des rôles, des portées et des refus (EP-16) | — |
| `backend/tests/integration/habilitations/*.test.js` | créés | § 8 | < 300 chacun |
| `docs/plan/modules/ADM-administration.md` | modifié | rôles, ce qui existe | — |

## 6. Données et migration

**Tables** (module ADM, propriétaire de `Users` et `ResponsableFiliere`) :

- `RolesComptes` : `id_user` (clé étrangère `Users`, suppression en cascade), `role` (énumération des neuf codes du § 4.1), `attribue_par` (nullable : migration ou commande), `attribue_le` ; clé primaire (`id_user`, `role`).
- `PorteesRoles` : `id_portee`, `id_user`, `role` (`resp_pedagogique` seul pour l'instant), `type` (`ecole`, `filiere`, `filiere_niveau`, `cycle`), `id_filiere` (nullable, clé étrangère, suppression en cascade), `niveau` (nullable, chaîne comme `Groupe.niveau`), `cycle` (nullable, valeur de `CYCLES`) ; clé étrangère (`id_user`, `role`) vers `RolesComptes` ; unicité (`id_user`, `role`, `type`, `id_filiere`, `niveau`, `cycle`).

**Étendre puis contracter** (EP-9) :

1. **Lot a, migration à numéro réservé** (montée) :
   - crée les deux tables ;
   - chaque compte `etudiant` reçoit `etudiant` ; chaque `enseignant`, `enseignant` ;
   - chaque `admin` reçoit les six rôles du personnel (réponse 1), le rôle 4 avec une portée `ecole` ;
   - chaque ligne de `ResponsablesFilieres` donne le rôle 4 avec une portée `filiere` (réponse 2) ; le compte garde `enseignant` ;
   - vérifie avant de valider : tout compte actif a au moins un rôle ; si la base avait un admin actif, elle a au moins un administrateur système actif ; sinon la transaction s'annule ;
   - écrit au journal un événement `roles_repris` (nombre de comptes par rôle, liste des anciens responsables de filière qui devront configurer la double authentification, V1).
   `Users.role` et `ResponsablesFilieres` **restent** et restent écrits (compatibilité), donc l'image d'avant fonctionne encore.
   La montée ajoute aussi la valeur `personnel` à l'énumération de `Users.role` (V2).
2. **Descente** : permise **seulement tant qu'aucun rôle n'a été attribué hors de la migration** (aucune ligne de `RolesComptes` avec `attribue_par` renseigné, aucune portée changée, aucun `Users.role` à `personnel`). Elle supprime alors les deux tables et retire `personnel` ; `Users.role` et `ResponsablesFilieres` ont été tenus à jour (un rôle 4 à portée `filiere` ajouté par l'API s'y écrit aussi). Sinon elle s'arrête avec un message qui dit pourquoi : l'ancien code donnerait à ces comptes des droits qu'ils n'ont pas (une direction seule, devenue `admin`, verrait les comptes et la configuration). Le retour se fait alors par un correctif en avant (§ 10).
3. **Lot f, migration à part, plus tard** (contraction, après au moins une mise en production stable) : supprime `ResponsablesFilieres` ; `Users.role` devient une colonne calculée de compatibilité, ou disparaît si StudyLib et ClassQuiz lisent `roles`. Ce numéro se demande à son tour.

**Base neuve** : aucune donnée d'école ; `premier-admin` crée le premier compte avec les six rôles du personnel. **Base existante** : aucune session n'est coupée, parce que la session et le jeton ne changent pas ; seuls les droits, relus à chaque requête, passent par les nouvelles tables.

## 7. Sécurité, isolation et exigences produit

- **Le serveur ne croit pas le client** : rôles et portées viennent de la base à chaque requête ; un jeton qui porte `roles` ne sert jamais à décider ; la garde du site n'est qu'un affichage.
- **403 hors rôle, 404 hors portée** (réponse 4) ; le 404 hors portée ne distingue pas « n'existe pas » de « pas à vous ».
- **Élévation** : seul l'administrateur système donne un rôle, jamais à lui-même ; une création limitée ne donne que son rôle ; un import ne peut pas glisser une colonne de rôle (le rôle est fixé par la route) ; l'école garde un administrateur système actif.
- **Moindre privilège** : l'administrateur système ne voit ni les dossiers, ni les notes, ni la finance sans rôle métier ; il ne lit plus les notifications des autres.
- **Isolation** : les deux tables vivent dans la base de chaque école (D-01) ; `Filiere` est locale ; les tests tournent avec deux écoles aux identifiants identiques (I-1, I-6). Une portée ne désigne jamais une filière d'une autre école, parce qu'elle est lue dans la base courante.
- **Journal** : attribution, retrait, changement de portée, reprise ; refus 403 au compteur existant.
- **Double authentification** : § 4.8.
- **EP-2** : la grille n'affiche que les applications des rôles du compte. **EP-12** : un test par route. **EP-14** : aucun réglage n'éteint un contrôle de droit. **EP-15** : le test qui exige un droit déclaré pour toute route (§ 8.2) complète la liste des routes sans connexion. **EP-11, EP-16** : libellés des rôles et des refus en français, anglais et arabe.
- **Règles d'interface** : le panneau « Rôles » suit la grille du § 9 de `regles-interface.md` (RI-10 listes, RI-31 et RI-34 refus nommés, RI-07 : retirer un rôle est réversible, donc « Annuler » plutôt qu'une confirmation).

## 7 bis. Ce que disent les études

Public servi d'abord : **le supérieur** (étape 3). La portée « filière et niveau » sert le supérieur ; le modèle reste neutre pour le scolaire (nouveau type de portée avec VSC-01).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R5 | métiers de l'école présentés à part des rôles | appliquée en partie | les rôles sont des métiers ; caisse, infirmerie, cantine viendront avec leurs modules (FIN, VSC-14, SER) |
| M3 | contrôles éteints par défaut (OpenEduCat) | appliquée | EP-14 : aucun réglage n'éteint un droit |
| N1 | EP-19, sobre et mesuré | appliquée | `/auth/me` grossit de quelques centaines d'octets ; le premier chargement est mesuré dans la PR du lot d |
| — | document de référence du 6 déc. | appliqué | matrices et quatre niveaux (§ 4.2), écarts listés ; architecture « Odoo plus Moodle » écartée (décision du chef) |
| — | rôles de Moodle | comparés | § 4.9 |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : ADM-01 change qui peut faire quoi, pas ce que reçoit l'élève ; l'enseignant garde la saisie pour lui (appel, copie saisie) | les routes ENS « sa séance » restent admises (annexe) |
| **B. Connexion lente ou coupée** | aucun écran nouveau sauf le panneau « Rôles » (un formulaire, une requête) ; les droits arrivent avec `/auth/me` déjà chargé ; l'appel hors ligne (MOB-08) est inchangé | poids du panneau écrit dans la PR du lot b |
| **C. Ce qu'a l'école** | sans objet : rien ne se projette ni ne s'imprime de nouveau | — |

Aucun pays supposé : les rôles et les portées sont les mêmes partout ; les libellés suivent la langue de la personne.

## 8. Tests

### 8.1. La matrice et la portée (unitaires)

- `matrice.test.js` : chaque droit nommé a au moins un rôle ; chaque rôle de la matrice existe ; l'administrateur système n'a aucun droit sur `etudiants.*`, `notes.*`, `finance.*` ; la direction n'a aucun droit d'écriture hors `moteur.appliquer` et `planning.valider`.
- `portee.test.js` : école, filière, filière et niveau, cycle, plusieurs portées ; un objet à deux filières dont une hors portée est refusé ; un rôle 4 sans portée n'ouvre rien.
- `roles.test.js` : cumul, étudiant seul, parent refusé, valeur de compatibilité (admin repris → `admin`, administrateur système seul → `admin`, responsable de filière → `enseignant`, comptabilité, responsable des salles ou direction seuls → `personnel`, jamais `admin`).

### 8.2. Une route, un test

- `tests/integration/habilitations/routes.<famille>.test.js` : un `test.each` par famille de l'annexe ; **chaque ligne R*n* est un cas** qui vérifie qu'un rôle admis passe (ou atteint la validation), qu'un rôle non admis reçoit 403, et, pour PED*, qu'un objet hors portée reçoit 404 et qu'une liste ne contient rien hors portée. Fichiers sous 300 lignes, une famille par fichier.
- `routes.declarees.test.js` : parcourt la pile du routeur Express et **échoue si une route n'a ni droit déclaré ni place dans la liste des routes publiques** (EP-15).
- Les tests existants (`accessControl.test.js`, `etudiants-acces.test.js`, `appelHorsLigneDroitsEtQr.test.js`) passent par l'aide `createUser("admin")`, qui crée désormais un compte à six rôles : ils doivent rester verts sans changement au lot a (preuve de non-régression).

### 8.3. Migration

- montée sur une base avec un admin, un admin sans double authentification, deux responsables de filière (dont un de deux filières), un enseignant, un étudiant, un compte inactif : rôles et portées attendus, aucun compte actif sans rôle, au moins un administrateur système ;
- une base sans admin actif : la montée réussit (aucun administrateur système exigé) et le dit au journal ;
- descente puis remontée, sans attribution entre les deux : même résultat ; `Users.role` et `ResponsablesFilieres` inchangés ;
- descente après une attribution hors migration (un rôle donné par l'API) : refusée, avec son message, et rien n'est supprimé ;
- notifications V1 créées pour chaque ancien responsable sans double authentification et pour chaque administrateur système ;
- une session ouverte avant la montée reste valide après.

### 8.4. Attribution et parcours

- donner et retirer un rôle ; se donner un rôle à soi-même (403) ; retirer le dernier administrateur système (409) ; secrétariat qui crée un compte avec un rôle autre qu'étudiant (refusé) ; journal écrit ;
- parcours : connexion et grille pour chacun des sept rôles attribuables ; un compte cumulant voit la réunion ; un responsable à portée « filière et niveau » ne voit que ses groupes dans « Groupes » et « Préparation » ; axe-core sur le panneau « Rôles ».

## 9. Étapes de livraison

Chaque lot est une PR. La reprise des comptes précède tout changement de route : **aucune école ne reste sans administrateur système**, et un lot livré seul ne retire de droit à personne.

1. **Conception** (ce document et l'annexe) : commit seul ; relecture du coordinateur ; visa du chef ; numéro de migration demandé au coordinateur.
2. **Lot a, socle serveur** (L) : tables, migration, `services/habilitations/`, rôles chargés à chaque requête, `/auth/me`, valeur de compatibilité, double authentification, dernier administrateur système. Les intergiciels d'aujourd'hui deviennent des adaptateurs (« admin » = valeur de compatibilité `admin`) : **aucun comportement ne change**, tous les tests existants restent verts.
3. **Lot b, comptes et rôles** (M) : API d'attribution, panneau « Rôles », journal, routes des responsables de filière, créations limitées (étudiants, enseignants).
4. **Lot c, routes du serveur**, par familles, chacune avec ses cas de l'annexe : c1 comptes, identité, configuration, statistiques (M) ; c2 référentiel, préparation, enseignants, étudiants, planification, portée en 404 (L) ; c3 changements, salles, présences, annonces, espace de cours, avis par sujet, surveillants (M). Le test `routes.declarees` devient bloquant à la fin de c3.
5. **Lot d, site** (M) : navigation découpée par application, catalogue par rôle propriétaire, garde par droit, mesure du premier chargement.
6. **Lot e, autres systèmes** (S) : revendication `roles`, seed, démo, `premier-admin`, parcours par rôle, fichier du module, § 5 de `parcours-et-applications.md` (par le coordinateur).
7. **EDT-10, validation par la direction** (numéro donné par le coordinateur le 6 déc.) : après le lot c2, qui fournit le droit `planning.valider`.
8. **UIX-14, écrans de chaque rôle** (numéro donné par le coordinateur le 6 déc.) : sa conception part du § 4.5 après le visa ; son code vient après le lot d.

**Dépendances avec les travaux en cours** (relecture du coordinateur, 6 déc.) : les lots a, b, c1 ne touchent aucun fichier des PR ouvertes. Les lots c2 et c3, eux, en touchent :

| Lot | PR ou branche | Fichiers en commun | Règle |
|---|---|---|---|
| c2 | #391 EDT-02 (horaires saisonniers) | `routes/evenementRoutes.js`, `controllers/evenementController.js`, `services/planning/{seances,assistant,reportPlusTard}.js` | c2 commence après la fusion de #391 |
| c2 | EDT-03 (`feat/edt-03-explication-conflits`, plan seul aujourd'hui) | `routes/conflitRoutes.js` et `services/planning/*` quand son code arrivera | celui qui fusionne le second reprend les droits de l'annexe ; le coordinateur fixe l'ordre |
| c2 | #392 COU-04 | `controllers/calendrierController.js` | c2 commence après la fusion de #392 |
| c3 | #390 COU-05, #394 COU-05 N3, #392 COU-04 | `routes/espaceCoursRoutes.js`, `services/cours/{droits,sections,supports,lecturesSupports}.js` (et `routes/questionsClasseRoutes.js`, `services/cours/questions/*`, nouveaux avec #392, à ajouter à l'annexe) | c3 commence après la fusion des trois |
| c3 | #380 COU-12 | `services/annonces/annonces.js` | c3 commence après la fusion de #380 |

Une route ajoutée par ces PR entre dans l'annexe au début du lot qui la touche, et le test `routes.declarees` la rattrape sinon.
9. **Lot f, contraction** (S), plus tard, migration à part : `ResponsablesFilieres` supprimée, `Users.role` calculée ou retirée, adaptateurs retirés.

Taille : L au départ ; ce découpage donne environ deux L, quatre M et deux S.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Une route oubliée garde l'ancien contrôle | le test `routes.declarees` ; l'annexe comme liste de contrôle à la relecture de chaque lot c |
| Un ancien responsable de filière bloqué par la double authentification (V1) | liste dans le journal de la migration ; avis avant la mise en production ; la page « Sécurité » le guide |
| Un compte du personnel devient « admin » dans StudyLib, ClassQuiz ou l'image précédente | la valeur de compatibilité ne vaut `admin` que pour `admin_systeme` ou les six rôles repris (V2) ; un comptable, un responsable des salles ou une direction seuls valent `personnel`, qui n'ouvre rien ; la descente est refusée dès la première attribution hors migration |
| Conflits avec les branches en cours qui ajoutent des `requireAdmin` (COU-04, COU-05, EDT-01, EDT-02, EDT-03) | les adaptateurs du lot a gardent `requireAdmin` valide ; la branche qui fusionne après le lot c reprend le droit de l'annexe ; le coordinateur ordonne les fusions |
| Lecture en plus à chaque requête | les rôles et portées viennent dans la même requête que la session (`include`) ; mesurée dans la PR du lot a |
| Retour arrière | avant toute attribution hors migration : image précédente et descente ; `Users.role` et `ResponsablesFilieres` sont restés écrits, donc l'ancien code retrouve ses droits. Après une attribution : image précédente **sans** descente (les nouvelles tables restent, l'ancien code ne les lit pas ; les comptes `personnel` n'ont aucun accès), ou correctif en avant. Lot f : correctif en avant seulement |

## 11. Hors périmètre

- le compte parent et ses droits par enfant (ADM-05, VSC-02, MOB-05) ;
- les portées du scolaire sur les référentiels de niveau et de cycle (lot 1 de VSC-01) ;
- l'étape de validation de l'emploi du temps (EDT-10, réponse 6b) ;
- la conception des écrans de chaque rôle (UIX-14) ;
- les droits détaillés des notes, des jurys, des documents signés et de la finance (VSC-08, DOC, FIN appliqueront la matrice du § 4.2) ;
- une portée pour un autre rôle que le responsable pédagogique ;
- l'équipe Planner et la console des écoles (PLA-05, PLA-08) ;
- les rôles « enseignant non éditeur » et « invité » (réponse 15).
