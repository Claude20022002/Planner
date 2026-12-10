# ADM-01 · Rôles métier et habilitations à portée — conception

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · chantier ouvert le 2026-11-21 |
| Branche | `feat/adm-01-habilitations` |
| Mission | `docs/plan/missions/adm-01.md` (branche `doc/etude-planificateurs`), élargie le 6 déc. ; document de référence `adm-01-reference-roles.md` |
| Rédigé par | Claude Code (Opus 5.5), le 2026-12-06 |
| Annexe | [adm-01-routes.md](adm-01-routes.md) : les 399 routes, ce qu'elles vérifient aujourd'hui, ce qu'elles admettront |
| **Validé** | **par Claude20022002 le 2026-12-06**, plan à huit rôles et corrections de la relecture du coordinateur (`dc9f236e`) compris, avec les points V1 à V8 tels que proposés ; relu par le coordinateur le 6 déc. (#395) |
| **Avenant** | **douze rôles** (décision du chef du 6 déc., 14 h 45, `f7017a7c` sur `doc/etude-planificateurs`) : réponses A1 à A15 et points V9 à V19 au § 3 bis, reportés dans tout le document et dans l'annexe. **À relire par le coordinateur, puis à viser par le chef** (sécurité, migration) avant de reprendre le code du lot a |

## 1. Objet et critère de « terminé »

Planner passe de trois rôles de compte (`admin`, `enseignant`, `etudiant`) aux **douze rôles métier** décidés par le chef le 6 décembre. Un compte en porte un ou plusieurs (contrôle d'accès par rôles), et ses droits sont la réunion de ceux de ses rôles. Le responsable pédagogique, le responsable de planification et l'observateur ont une **portée** : l'école, une filière, une filière et un niveau, ou un cycle.

Critère de « terminé » (fiche de mission), précisé :

1. Chaque compte a au moins un des douze rôles et peut en cumuler, sauf l'étudiant et l'observateur, qui restent seuls (réponses 3 et A11), et l'intervenant, qui ne se cumule pas avec l'enseignant (A8). Ses droits sont la réunion de ceux de ses rôles. *Vérifié par* : les tests de la matrice (§ 8.1) et un test de cumul.
2. Chaque route du serveur dit quels rôles elle admet ([annexe](adm-01-routes.md)). Un compte hors des rôles admis reçoit **403** ; un objet hors de sa portée ou de ses classes, **404** (réponse 4). Le serveur lit les rôles, leurs dates de fin et la portée en base à chaque requête, jamais dans le jeton ni dans le corps. *Vérifié par* : un cas de test par route touchée, numéroté comme la ligne de l'annexe, et un test qui échoue si une route nouvelle n'a pas de droit déclaré (§ 8.2).
3. La grille montre à chaque rôle **ses** applications, et chaque application a un seul rôle propriétaire (§ 4.5). *Vérifié par* : le parcours `applications.spec` rejoué pour chaque rôle.
4. La portée : un responsable pédagogique ou de planification à portée « filière et niveau » ne voit dans les écrans de gestion et ne modifie rien hors de cette filière et de ce niveau ; un observateur ne lit rien hors de sa portée, ni aucune donnée nominative d'étudiant. *Vérifié par* : les cas PED*, PLN* et OBS* de l'annexe (404 hors portée, listes filtrées, réponses sans nom d'étudiant).
5. Les comptes `admin` d'une base existante reçoivent les **huit rôles du personnel** (réponses 1 et A15), **sans perte de connexion** et sans que l'école reste un instant sans administrateur système. *Vérifié par* : le test de migration (§ 8.3) et un parcours rejoué avec un compte repris.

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
| 1 | Rôles des comptes `admin` existants le jour de la migration | **les six rôles du personnel** (administrateur système, direction, secrétariat et scolarité, responsable pédagogique, responsable des salles, comptabilité) ; l'administrateur système retire ensuite les rôles en trop. **Précisée par A15** : huit rôles depuis l'avenant | lot a |
| 2 | Le responsable de filière, et le Planificateur du 5 déc. | **responsable pédagogique à portée « filière »**, il garde le rôle enseignant ; sans portée restreinte = toute l'école ; le **Planificateur est ce rôle**, pas de neuvième rôle. **Remplacée en partie** par la décision des douze rôles et la réponse A3 : le Planificateur est le rôle 9, et l'ancien responsable de filière reçoit les rôles 4 **et** 9 à portée « filière » | lot a |
| 3 | Cumul de l'étudiant avec un rôle du personnel | **non** : l'étudiant reste seul ; le parent se cumulera avec tout rôle du personnel (ADM-05) | lot a |
| 4 | Code hors rôle ou hors portée | **403 hors rôle, 404 hors portée** | lot c |
| 5 | Ce que lit la direction | **tout** (étudiants, enseignants, emploi du temps, salles, notes, finance, statistiques), sans écriture ; configuration technique et journal restent à l'administrateur système | lot c |
| 6 | Validations de la direction | tableau des acteurs (ci-dessous) : **la direction valide les emplois du temps et fixe les contraintes générales** | — |
| 6a | Ranger les six acteurs du tableau | **dans les rôles 3 et 4** : responsable de la scolarité et secrétariat pédagogique → secrétariat et scolarité ; coordinateur pédagogique et responsable des emplois du temps → responsable pédagogique. **Depuis les douze rôles** : le responsable des emplois du temps → rôle 9 (A1) | lot a |
| 6b | Valider puis publier | le responsable demande la validation, la direction valide ou renvoie avec un motif, le responsable publie ensuite, jamais avant ; **l'étape est une fonction EDT à part, EDT-10** (numéro donné par le coordinateur) ; ADM-01 crée le droit « valider ». **Précisée par A4** : le responsable est le rôle 9, et la validation porte sur une version de l'emploi du temps | hors ADM-01 |
| 6c | Qui modifie la page Configuration | **la direction** applique les réglages et les contraintes de l'école ; le responsable pédagogique les lit et vérifie à blanc | lot c |
| 6d | Ce qu'écrit le secrétariat | **données et changements** : étudiants et leurs groupes, saisie des cours et des groupes, traitement des reports et des imprévus ; construction, génération et publication restent au responsable pédagogique | lot c |
| 7 | Portée « niveau » dans le supérieur | **école, filière, filière et niveau** (le champ `niveau` des groupes et des cours), **cycle** (le cycle des filières) ; niveau et cycle du scolaire avec le lot 1 de VSC-01 | lot a |
| 8 | Double authentification | **obligatoire pour les six rôles du personnel** ; possible pour l'enseignant ; fermée à l'étudiant et au parent. **Précisée par A12, A15** : obligatoire pour les huit rôles du personnel et l'observateur ; possible pour l'intervenant | lot a |
| 9 | Fiches des enseignants | **responsable pédagogique** ; secrétariat et direction les lisent | lot c |
| 10 | Création des comptes et des rôles | **l'administrateur système** crée tout compte et donne ou retire tout rôle ; le secrétariat crée et importe des comptes étudiants seulement ; le responsable pédagogique, des comptes enseignants seulement ; **personne ne se donne un rôle à soi-même** | lot b |
| 11 | Annonces | **selon la portée** : direction et secrétariat à toute l'école, responsable pédagogique à sa portée, enseignant à ses groupes (COU-12), administrateur système aucune sans rôle métier | lot c |
| 12 | Calendrier, créneaux, identité | calendrier et créneaux au **responsable pédagogique**, lus par tous ; identité de l'école à l'**administrateur système** | lot c |
| 13 | Statistiques | l'application est à la **direction** ; le responsable des salles lit l'occupation des salles, le responsable pédagogique la charge des enseignants dans sa portée, l'administrateur système l'usage technique | lot c |
| 14 | Suivi, visa, vacataires, signalements | suivi et visa : **responsable pédagogique** (portée) ; export des vacataires : **comptabilité** en plus ; signalements de présence et téléphone : **secrétariat et scolarité** | lot c |
| 15 | « Enseignant non éditeur » et « invité » de Moodle | **ni l'un ni l'autre** (§ 4.9). **Remplacée** par la décision des douze rôles : intervenant (rôle 10) et observateur (rôle 11), § 3 bis | — |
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
| V6 | Surveillants d'examen | « personnel » = un compte qui a au moins un des six rôles du personnel, comme les comptes `admin` aujourd'hui ; **huit rôles depuis A15** (V18) |
| V7 | Avis « aux administrateurs » | chaque sujet a ses destinataires (§ 4.7) au lieu de tous les `admin` |
| V8 | Commande `premier-admin` (école neuve) | le premier compte reçoit les **six rôles du personnel**, comme un admin repris (réponse 1) : sans cela, un administrateur système seul ne pourrait rien faire d'autre, et il ne peut pas se donner un rôle à lui-même. Il répartit ensuite les rôles en créant d'autres comptes. **Depuis A15** : les huit rôles du personnel |

## 3 bis. Avenant : douze rôles

Le chef a ajouté quatre rôles le 6 déc. à 14 h 45, après le visa du plan à huit rôles et pendant le lot a (ligne « Rôles de Planner : douze » de `decisions.md`, `f7017a7c`) : (9) **responsable de planification**, (10) **intervenant**, (11) **observateur**, (12) **vie scolaire**. Le tuteur de stage et le formateur viendront avec STA et FOR ; l'équipe Planner n'est pas un rôle d'école. Questions posées au chef le 6 déc., après midi, en quatre séries par l'outil de questions. Toutes les réponses sont celles proposées, sauf A6.

| N° | Question | Réponse du chef | Lot |
|---|---|---|---|
| A1 | Partage entre les rôles 4 et 9 | **rôle 9** : calendrier, créneaux, disponibilités et contraintes des enseignants, séances (affectations), génération, conflits, examens et surveillances, emploi du temps mensuel, publication, Studio de planification (EDT-09). **Rôle 4** garde : filières, groupes, cours, composantes, enseignements (volumes, enseignant de chaque cours), préparation, fiches des enseignants, suivi et visa | a, c |
| A2 | Portée du rôle 9 | **comme le rôle 4** : école, filière, filière et niveau, cycle ; générer, publier, conflits et examens exigent la portée école ; hors portée : 404 | a, c2 |
| A3 | Qui reçoit le rôle 9 à la migration | les comptes **`admin`** (portée école) et chaque **ancien responsable de filière** (rôles 4 et 9 à portée « filière », pour garder les séances de sa filière et l'envoi du mois) ; double authentification obligatoire pour le rôle 9 | a |
| A4 | Ce que couvre la validation (niveau 3) | **une version de l'emploi du temps** : droits `planning.proposer` (rôle 9, portée école), `planning.valider` (direction), `planning.publier` (rôle 9, portée école) ; EDT-10 refuse de publier une version non validée. L'envoi du mois par courriel (R13) envoie l'emploi du temps déjà publié, sans validation en plus | a, EDT-10 |
| A5 | Rattachement de l'intervenant à un cours | **par ses séances**, comme l'enseignant : une fiche d'enseignant et des séances ; ses classes sont celles de ses séances. Le correcteur sans séance sera rattaché avec les notes (VSC-08). Aucune table nouvelle | a, c3 |
| A6 | Ce que garde l'intervenant | son emploi du temps, l'appel et le visa de ses séances, ses disponibilités, ses demandes de report, ses surveillances, la **lecture** de l'espace de cours de ses classes ; **et le Studio quiz, les quiz en direct et les jeux** (choix du chef, au lieu de la proposition « sans quiz ni jeux »). Ni sections, ni supports, ni devoirs, ni sondages, ni annonces, ni IA. Notes : avec VSC-08 | c3 |
| A7 | Les vacataires d'aujourd'hui | **restent enseignants** : aucun compte ne devient intervenant à la migration ; l'administrateur système change le rôle ensuite, compte par compte | a |
| A8 | Cumul et double authentification de l'intervenant | **ne se cumule pas avec l'enseignant** (409, l'enseignant a déjà tout ce qu'a l'intervenant) ; se cumule avec les rôles du personnel, jamais avec l'étudiant ; double authentification **possible**, pas obligatoire | a |
| A9 | Ce que lit l'observateur | **sans donnée nominative d'étudiant** : emploi du temps, filières, groupes, cours, enseignements et volumes, suivi des heures réalisées, statistiques de la direction, espace de cours en lecture. Jamais la liste des étudiants, leurs présences, leurs notes ni la finance. Aucune écriture | a, c |
| A10 | Portée de l'observateur | **comme le rôle 4** : école, filière, filière et niveau, cycle ; hors portée : 404 | a |
| A11 | « Daté », comment | **date de fin obligatoire, sans plafond**, fixée par l'administrateur système à chaque attribution ; le serveur ignore le rôle après cette date (lu à chaque requête) ; si c'était le seul rôle du compte, la connexion est refusée avec un message | a, b |
| A12 | Cumul, double authentification et création du compte de l'observateur | le rôle **ne se cumule avec aucun autre** (compte extérieur) ; **double authentification obligatoire** ; seul l'administrateur système crée le compte et donne le rôle, avec sa portée et sa date de fin ; chaque attribution va au journal | a, b |
| A13 | Ce que prend la vie scolaire dès ADM-01 | **les présences** : signalements de présence, changements de téléphone, corrections d'appel (avec le rôle 4 dans sa portée) ; plus tard VSC-03 (absences prévenues) et VSC-13 (discipline). Le secrétariat garde les étudiants, leurs groupes, les reports et les imprévus, et **perd les signalements** (réponse 14 remplacée sur ce point) | c3 |
| A14 | Lecture et portée de la vie scolaire | lit les étudiants et leurs groupes, l'emploi du temps et l'assiduité, sans écrire les dossiers ; **toute l'école**, sans portée dans ADM-01 (niveau et cycle du scolaire avec VSC-01) ; double authentification obligatoire | a, c |
| A15 | Rôles des comptes `admin` repris et de `premier-admin` | **huit rôles** : les six d'avant, plus planification (9) et vie scolaire (12), à portée école. Ni intervenant ni observateur. Ces huit rôles forment le **personnel** : double authentification obligatoire, surveillants d'examen (V6) | a, e |

**Points soumis au visa avec l'avenant**, proposés sans question à part :

| N° | Point | Proposition |
|---|---|---|
| V9 | Codes et sigles | `resp_planification` (PLN), `intervenant` (INT), `observateur` (OBS), `vie_scolaire` (VIE). PLN plutôt que PLA, qui désigne déjà le module de l'équipe Planner |
| V10 | Migration | la migration (aujourd'hui **0108**) est **modifiée sur place** au lieu d'en ajouter une autre : elle n'existe que sur cette branche, en local (jamais poussée, jamais appliquée hors des bases de test jetables). Le numéro est passé de 0106 à 0108 par décision du chef du 6 décembre : 0106 revient à STA-02 lot 2, fusionné le 6 décembre, et 0107 à FOR-01 |
| V11 | Reports et imprévus | la part « responsable des emplois du temps » passe du rôle 4 (PED-é) au rôle 9 (PLN-é), puisqu'ils déplacent des séances ; le secrétariat garde la sienne (réponse 6d) |
| V12 | Contraintes générales (page Configuration) | la direction les applique (réponse 6c, inchangée) ; le rôle 9 à portée école les lit et les vérifie à blanc, à la place du rôle 4 |
| V13 | Ce que le rôle 4 lit de la planification | il lit les séances de sa portée (`planning.lire`) et les disponibilités des enseignants (R113), pour répartir les cours ; il n'écrit plus de séance |
| V14 | Détails de l'intervenant | services à quota (génération par l'IA, voix, transcription du Studio quiz, `quiz-ia`) : enseignant seul, comme l'IA exclue par A6 ; son service (R310, R311) : le voir et y répondre ; ses surveillances : comme l'enseignant ; valeur de compatibilité `personnel` (rien dans l'ancien code ni StudyLib) ; ClassQuiz : `provider.js` admet le droit `quiz.creer`, lu en base, en plus de la valeur de compatibilité `admin` d'aujourd'hui, dès le lot a (A6) ; les supports de ses classes passent par Planner (jeton de service), sans toucher StudyLib |
| V15 | Détails de l'observateur | il lit les routes « connecté » comme tout compte (V3 : noms des filières, groupes, salles) ; les statistiques de la direction, qui ne se filtrent pas par portée, lui sont ouvertes **à portée école seulement** (OBS-é) ; toute réponse qui nomme un étudiant lui est fermée, vérifiée par un cas de test par ligne ; valeur de compatibilité `personnel` ; aucun rappel avant la date de fin dans ADM-01 (le panneau « Rôles » l'affiche) |
| V16 | Détails de la vie scolaire | l'avis « signalement de présence » va au rôle 12 (V7) ; elle lit l'assiduité des classes (R135 à R137) ; elle n'écrit pas d'annonce dans ADM-01 (réponse 11 inchangée ; à revoir avec VSC-03 et COM) |
| V17 | Grille des applications | « Planification » passe au rôle 9 ; une application **« Vie scolaire »** (rôle 12) prend les signalements, le téléphone et les corrections d'appel ; l'intervenant entre dans « Espace enseignant » (colonne « aussi »), avec ses droits ; une application **« Observation »** (rôle 11) réunit ses lectures. Leurs écrans relèvent d'UIX-14 |
| V18 | « Personnel » | les **huit** rôles 1, 2, 3, 4, 6, 7, 9, 12 : double authentification obligatoire, surveillants (V6). L'observateur a aussi la double authentification obligatoire (A12) sans être du personnel. Dans l'annexe, « personnel » (lecture de l'emploi du temps) reste DIR, SCO, PED, PLN, SAL, VIE |
| V19 | Plans en cours | le Studio de planification (EDT-09, #381) appartient au rôle 9 et non plus au rôle 4 (ligne du coordinateur du 6 déc. sur EDT-09) ; EDT-10 : le rôle 9 propose et publie. Le coordinateur prévient leurs auteurs |

## 4. Solution

### 4.1. Les rôles

| N° | Code | Sigle | Libellé (fr) | Attribuable | Portée | Se cumule avec | Double authentification |
|---|---|---|---|---|---|---|---|
| 1 | `admin_systeme` | SYS | Administrateur système | oui | — | tout rôle sauf étudiant et observateur | obligatoire |
| 2 | `direction` | DIR | Direction | oui | — | idem | obligatoire |
| 3 | `scolarite` | SCO | Secrétariat et scolarité | oui | — | idem | obligatoire |
| 4 | `resp_pedagogique` | PED | Responsable pédagogique | oui | une ou plusieurs | idem | obligatoire |
| 5 | `enseignant` | ENS | Enseignant | oui | — | idem, sauf intervenant | possible |
| 6 | `resp_salles` | SAL | Responsable des salles | oui | — | idem | obligatoire |
| 7 | `comptabilite` | CPT | Comptabilité | oui | — | idem | obligatoire |
| 8 | `etudiant` | ETU | Étudiant | oui | — | **aucun** (réponse 3) | fermée |
| 8 | `parent` | PAR | Parent | **non avant ADM-05** (réponse 16) | — | tout rôle du personnel, plus tard | fermée |
| 9 | `resp_planification` | PLN | Responsable de planification | oui | une ou plusieurs (A2) | tout rôle sauf étudiant et observateur | obligatoire |
| 10 | `intervenant` | INT | Intervenant | oui | — (ses séances, A5) | idem, **sauf enseignant** (A8) | possible |
| 11 | `observateur` | OBS | Observateur | oui, **avec une date de fin** (A11) | une ou plusieurs (A10) | **aucun** (A12) | obligatoire |
| 12 | `vie_scolaire` | VIE | Vie scolaire | oui | — (toute l'école, A14) | tout rôle sauf étudiant et observateur | obligatoire |

Les **huit rôles du personnel** (A15, V18) sont 1, 2, 3, 4, 6, 7, 9 et 12.

Règles tenues par le serveur, dans `services/habilitations/attribution.js` :

- un compte actif a au moins un rôle **en cours** (un rôle dont la date de fin est passée ne compte plus) ;
- `etudiant` et `observateur` ne se cumulent pas (409 `role_seul`) ; `intervenant` et `enseignant` non plus (409 `intervenant_enseignant`) ; `parent` est refusé (409 `role_non_attribuable`) jusqu'à ADM-05 ;
- les rôles 4, 9 et 11 ont au moins une portée (400 `portee_requise`) ; seuls ces trois rôles en portent ;
- `observateur` exige une date de fin à venir (400 `date_fin_requise`) ; aucun autre rôle n'en porte dans ADM-01 ;
- seul `admin_systeme` donne ou retire un rôle, **jamais sur son propre compte** (403) ; le secrétariat crée des comptes `etudiant`, le responsable pédagogique à portée école des comptes `enseignant` (réponse 10), sans autre rôle ; tout autre rôle, intervenant et observateur compris, est donné par l'administrateur système seul (réponse 10, A12) ;
- l'école garde **au moins un administrateur système actif** : retirer ce rôle au dernier, ou désactiver ce compte, est refusé (409 `dernier_admin_systeme`), comme la règle du dernier admin d'aujourd'hui (`desactivation/regles.js:55`) ;
- chaque attribution, retrait ou changement de portée va au journal de sécurité (`role_attribue`, `role_retire`, `portee_modifiee`), avec l'auteur, le compte et le rôle.

### 4.2. Les droits par rôle

La matrice du document de référence est la base (décision du 6 déc.), avec ses quatre niveaux : **C**onsultation, **O**pérationnel (créer, modifier dans son périmètre), **V**alidation, **A**dministration. Un tiret : aucun accès. « limité » : ses propres données, ou celles de sa portée ou de ses classes.

Le tableau est en deux parties pour rester lisible : les rôles 1 à 8, puis les rôles 9 à 12 de l'avenant.

| Domaine | SYS | DIR | SCO | PED | ENS | SAL | CPT | ETU |
|---|---|---|---|---|---|---|---|---|
| Comptes, rôles, sécurité, journal | A | — | O limité (comptes étudiants) | O limité (comptes enseignants, portée école) | — | — | — | — |
| Identité de l'école | A | C | — | — | — | — | — | — |
| Contraintes générales (Configuration du moteur) | — | A | — | — (V12) | — | — | — | — |
| Filières | — | C | C | O (portée école) | C | — | — | — |
| Groupes, cours, composantes | — | C | O | O limité (portée) | C | — | — | — |
| Enseignements, services, préparation | — | C | C | O limité (portée) | ses services | — | — | — |
| Fiches des enseignants | — | C | C | O (portée école) | C, la sienne | C | — | — |
| Étudiants et leurs groupes | — | C | O | C limité (portée) | ses classes | — | — | soi |
| Calendrier, créneaux, événements | — | C | C | C | C | C | — | C |
| Disponibilités et contraintes des enseignants | — | — | — | C limité (V13) | les siennes | — | — | — |
| Séances : construire, ajuster | — | C | C | C limité (V13) | C, le sien | C | — | C, le sien |
| Générer, proposer, publier une version (A4) | — | C | — | — | — | — | — | — |
| Valider une version de l'emploi du temps (EDT-10) | — | **V** | — | — | — | — | — | — |
| Changements : reports, imprévus | — | C | O | — (V11) | ses demandes | — | — | — |
| Salles, campus, équipements, indisponibilités, réservations | — | C | C | C | réserver (selon la salle) | **O, V** | — | — |
| Examens et surveillances | — | C | C | — | ses surveillances | C | — | ses examens |
| Suivi, visa des séances | — | C | — | O limité (portée) | viser sa séance | — | — | — |
| Export des vacataires | — | C | — | O (portée école) | — | — | O | — |
| Appel, corrections, signalements de présence | — | C | — (A13) | O limité (corrections) | sa séance | — | — | scanner |
| Annonces | — | O (école) | O (école) | O (portée) | O (ses groupes) | — | — | lire |
| Statistiques | usage | C (tout) | — | charge des enseignants (portée) | — | occupation des salles | — | — |
| Espace de cours, quiz, jeux | — | C | — | C, modération (portée) | O (ses classes) | — | — | ses classes |
| Notes (VSC-08), finance (FIN) : à venir | — | C | C | C | O limité | — | O (finance) | C limité |
| Discipline, absences prévenues (VSC-13, VSC-03) : à venir, droits fixés par ces fonctions | — | C | — | — | noter un incident (§ 5 de `parcours-et-applications.md`) | — | — | voir ses sanctions (idem) |

| Domaine | PLN (9) | INT (10) | OBS (11) | VIE (12) |
|---|---|---|---|---|
| Comptes, rôles, sécurité, journal ; identité | — | — | — | — |
| Contraintes générales (Configuration du moteur) | C, vérification à blanc (portée école, V12) | — | — | — |
| Filières, groupes, cours, composantes | C | C | C limité (portée) | C |
| Enseignements, préparation | C | son service (V14) | C limité (portée) | — |
| Fiches des enseignants | C | C, la sienne | — | — |
| Étudiants et leurs groupes | — | ses classes | — (A9) | C (A14) |
| Calendrier, créneaux, événements | O (portée école) | C | C | C |
| Disponibilités et contraintes des enseignants | O (portée école) | les siennes | — | — |
| Séances : construire, ajuster | O limité (portée) | C, le sien | C limité (portée) | C |
| Générer, proposer, publier une version (A4) | **O** (portée école ; publier après la validation) | — | — | — |
| Valider une version de l'emploi du temps | — | — | — | — |
| Changements : reports, imprévus | O (portée école, V11) | ses demandes | — | — |
| Salles, réservations | C | — | — | — |
| Examens et surveillances | O (portée école) | ses surveillances | — | — |
| Suivi, visa des séances | — | viser sa séance | C limité (heures réalisées) | — |
| Appel, corrections, signalements de présence | — | sa séance | — | **O** (corrections, signalements, téléphone, A13) |
| Annonces | lire | lire | lire | lire (V16) |
| Statistiques | — | — | C (portée école, sans nom d'étudiant, V15) | — |
| Espace de cours | — | C (ses classes) | C limité (supports, portée) | assiduité des classes (V16) |
| Studio quiz, quiz en direct, jeux | — | **O** (A6), sans IA (V14) | — | — |
| Notes (VSC-08), finance (FIN) : à venir | — | saisie limitée (VSC-08) | — | — |
| Discipline, absences prévenues (VSC-13, VSC-03) : à venir, droits fixés par ces fonctions | — | à préciser (VSC-13) | — | **propriétaire** (A13) |

**Écarts à la matrice de référence** (V4) :

- administrateur système : la ligne « CRUD partout » n'est pas retenue (décision du 6 déc.) ;
- secrétariat : opérationnel sur les groupes, les cours et les changements, au lieu de « R » sur l'emploi du temps (réponse 6d) ;
- responsable pédagogique : opérationnel sur les fiches des enseignants (réponse 9), lecture des contraintes générales seulement (réponse 6c) ;
- direction : « V » sur l'emploi du temps et « A » sur les contraintes générales (réponses 6b, 6c), au lieu de « R » partout ;
- responsable des salles et comptabilité : pas de lecture de la liste des étudiants dans ADM-01 (moindre privilège ; la lecture « limitée » de la comptabilité viendra avec FIN) ;
- l'administrateur ne lit plus les notifications des autres comptes (`requireOwnResourceOrAdmin` sur `/notifications`) ;
- avenant : le « CRUD » du responsable pédagogique sur l'emploi du temps passe au responsable de planification (A1) ; le rôle 4 garde la lecture de sa portée (V13) ;
- avenant : la matrice de référence n'a ni intervenant, ni observateur, ni vie scolaire ; leurs droits suivent les réponses A5 à A14 et le moindre privilège (l'observateur ne lit aucune donnée nominative d'étudiant, A9).

Le code traduit ce tableau en **droits nommés** (`etudiants.ecrire`, `moteur.appliquer`, `planning.publier`…), chacun avec la liste de ses rôles, dans un seul fichier (`services/habilitations/matrice.js`). Une route exige un droit, jamais un rôle écrit en dur. L'avenant ajoute `planning.proposer` (A4), `presences.telephone` (séparé des signalements), `observation.lire` (lectures de l'observateur) et l'entrée « portée école » pour les rôles 9 et 11 (`resp_planification:ecole`, `observateur:ecole`), sur le modèle de `resp_pedagogique:ecole` du lot a. Un droit qui admet l'observateur est marqué `sansNominatif` : le test de la matrice vérifie que sa route ne renvoie aucun nom d'étudiant.

### 4.3. La portée

```mermaid
erDiagram
    Users ||--o{ RolesComptes : "porte"
    RolesComptes ||--o{ PorteesRoles : "limité par (rôles 4, 9, 11)"
    Filiere ||--o{ PorteesRoles : "filiere, filiere_niveau"
    Users { int id_user PK }
    RolesComptes { int id_user PK; string role PK; int attribue_par; datetime attribue_le; datetime fin_le }
    PorteesRoles { int id_portee PK; int id_user; string role; string type; int id_filiere; string niveau; string cycle }
```

- Types : `ecole`, `filiere` (`id_filiere`), `filiere_niveau` (`id_filiere` et `niveau`, la valeur du champ `niveau` des groupes et des cours), `cycle` (une valeur de `Filiere.cycle` : toutes les filières de ce cycle). Un compte peut avoir plusieurs portées pour un même rôle ; sa portée est leur réunion. **Chaque rôle a ses propres portées** : un compte responsable pédagogique d'une filière et responsable de planification d'une autre n'agit sur les séances que de la seconde.
- **La portée est toujours écrite** : un rôle 4, 9 ou 11 sans ligne de portée n'ouvre rien (refus par défaut). La portée « toute l'école » est une ligne `ecole`, jamais l'absence de ligne.
- Résolution d'un objet : groupe → (`id_filiere`, `niveau`) ; cours → (`id_filiere`, `niveau`) ; composante, enseignement, séance, examen → ceux de leur cours et de leurs groupes. **Toutes** les filières et tous les niveaux de l'objet doivent être dans la portée (règle d'aujourd'hui, `autoriserFiliere`, étendue au niveau).
- Les listes des écrans de gestion sont filtrées à la portée (préparation, enseignements, suivi, charges, étudiants, appartenances, séances). Une route qui agit sur toute l'école (générer, publier, conflits, calendrier) exige la portée `ecole` (sigles PED-é, PLN-é, OBS-é).
- **Date de fin** (`fin_le`, A11) : renseignée pour l'observateur seul. `attachUserFromToken` écarte les rôles dont la date est passée dans la même lecture (condition sur `fin_le`), donc un rôle échu n'ouvre plus rien dès la requête suivante. Un compte qui n'a plus aucun rôle en cours voit sa session fermée (401 `role_echu`) et sa connexion refusée avec un message (A11).
- Le niveau et le cycle du scolaire se brancheront sur les référentiels du lot 1 de VSC-01 : un nouveau type de portée, sans changer le reste (hors périmètre, § 11).

### 4.4. Route → rôles admis

La table complète, route par route, est dans l'[annexe](adm-01-routes.md) : **399 routes**. Le plan à huit rôles en changeait 261, dont 78 avec une portée ; l'avenant réécrit 223 lignes (84 admettent le rôle 9, 119 l'intervenant, 20 l'observateur, 19 la vie scolaire), et 171 lignes appliquent désormais une portée. Les familles :

| Famille (routeurs) | Aujourd'hui | Après ADM-01 (avec l'avenant) |
|---|---|---|
| Comptes, désactivations, journal (`users`, `journal-securite`) | admin | SYS ; soi pour son profil |
| Identité de l'école (`etablissement`) | admin | SYS (DIR lit la configuration) |
| Configuration du moteur (`moteur`, `parametres-planning`) | admin | DIR applique ; DIR et PLN-é lisent et vérifient à blanc (V12) |
| Référentiel (`filieres`, `groupes`, `cours`, `composantes`) | lecture : tout compte ; écriture : admin ou responsable de sa filière | lecture inchangée (observateur compris, V15) ; écriture PED* et SCO ; filières PED-é ; responsables de filière : SYS |
| Préparation (`enseignements`, `preparation`) | admin ou responsable de filière | PED* (DIR et OBS* lisent) |
| Enseignants (`enseignants`) | admin | PED-é écrit ; DIR, SCO, PED, PLN, SAL, ENS, INT lisent ; disponibilités d'un enseignant : PLN*, PED* |
| Étudiants (`etudiants`, `appartenances`) | admin | SCO écrit ; DIR, PED* et VIE lisent |
| Calendrier, créneaux, événements | admin | PLN-é écrit ; lecture inchangée |
| Salles, campus, réservations | admin | SAL (DIR lit les réservations) |
| Planification (`affectations`, `conflits`, `generation-automatique`, `emplois-du-temps`, `examens`, envoi du mois) | admin ; responsable de filière pour l'envoi du mois | PLN* pour une séance, PLN-é pour générer, proposer, publier, conflits, examens ; DIR, SCO, SAL, PED* lisent ; OBS* lit les séances |
| Changements (`demandes-report`, `imprevus`, `disponibilites`) | admin ; enseignant pour soi | SCO et PLN-é (V11) ; ENS et INT pour soi |
| Suivi (`suivi`) | admin | PED* ; OBS* lit les heures réalisées ; vacataires : CPT et PED-é |
| Présences (`presences`, appel hors ligne) | enseignant de la séance, admin | ENS et INT de la séance ; corrections VIE et PED* ; signalements et téléphone VIE (A13) |
| Annonces, notifications | contrôle dans le service | selon la réponse 11 ; notifications : soi seul |
| Espace de cours, sondages, devoirs | enseignant affecté, admin | ENS affecté écrit ; INT de ses classes lit ; PED* à la place d'admin ; DIR lit ; OBS* lit les supports ; VIE lit l'assiduité |
| Statistiques | admin | DIR ; SAL (salles), PED* (charge), SYS (usage), OBS-é (statistiques de la direction, V15) |
| Studio quiz, quiz, quiz en direct, jeux, passations, son service | enseignant ou étudiant | ENS et INT (A6), sauf les services à quota du Studio (IA, voix, transcription) : ENS seul (V14) |
| IA (`quiz-ia`), devoirs, sondages | enseignant | ENS seul |

### 4.5. Application → rôle

Chaque application a **un seul rôle propriétaire**. D'autres rôles peuvent y entrer (colonne « aussi »), chacun avec ses droits de l'annexe. La grille montre à un compte les applications de ses rôles, et celles où il entre.

| Application | Propriétaire | Rubriques (menu d'aujourd'hui) | Aussi |
|---|---|---|---|
| Administration système | SYS | Utilisateurs (comptes, rôles, portées), Journal de sécurité, Identité de l'école | — |
| Direction | DIR | Tableau de bord, Statistiques, Configuration (règles de génération, réglages), Validation des emplois du temps (EDT-10) | SYS (usage), SAL et PED (leur part des statistiques), PLN-é (Configuration en lecture et vérification à blanc, V12) |
| Scolarité | SCO | Étudiants, Demandes de report, Imprévus, Annonces (rédaction à l'école) | PLN-é (reports, imprévus, V11), DIR et VIE (lecture des étudiants) |
| Pédagogie | PED | Filières, Groupes, Cours, Enseignements, Enseignants, Préparation, Suivi (visas, heures réalisées) | SCO (groupes, cours), DIR (lecture), CPT (export des vacataires), OBS* (enseignements, préparation, heures réalisées en lecture) |
| Planification | **PLN** (A1) | Emplois du temps (grille, liste, mois), Génération, Conflits, Examens, Calendrier, Créneaux, Disponibilités des enseignants, Emploi du temps mensuel, Studio de planification (EDT-09), demande de validation (EDT-10) | DIR, SCO, SAL, PED* (lecture) ; OBS* (séances en lecture) |
| Salles | SAL | Campus, Salles (capacités, équipements, indisponibilités), Réservations | DIR (lecture) |
| Comptabilité | CPT | Export des vacataires (aujourd'hui) ; Frais et caisse (FIN), Paiements (PAI), Vacataires et heures (RHP) quand ils existeront | DIR (lecture) |
| Espace enseignant | ENS | Tableau, Emploi du temps, Mes classes, Mes quiz, Mon service, Mes surveillances, Jeux, Annonces (ses groupes) | PED (modération dans sa portée) ; INT (ses classes en lecture, l'appel, ses quiz et ses jeux, son service ; ni annonces ni écriture du cours, A6) |
| Bibliothèque | PED (modération, V5) | Documents | tous les rôles en lecture et en dépôt |
| Portail étudiant et parent | ETU | Tableau, Annonces, Emploi du temps, Mes examens, Mes cours, Quiz | PAR après ADM-05 |
| Vie scolaire | **VIE** (A13) | Signalements de présence, Demandes de changement de téléphone, Corrections d'appel ; plus tard Absences prévenues (VSC-03) et Discipline (VSC-13) | PED* (corrections d'appel dans sa portée), DIR (lecture) |
| Observation | **OBS** (V17) | Emploi du temps, Enseignements et volumes, Heures réalisées, Statistiques (portée école), Supports des cours : tout en lecture, dans sa portée | — |

Communs à tout compte, hors grille : Notifications, Paramètres, Sécurité (double authentification), Annonces reçues.

**Modules du § 5 de `parcours-et-applications.md`** : la colonne « Scolarité, administration » se scinde ainsi (le fichier se met à jour au lot d, par le coordinateur s'il le tient) :

| Module | Rôle propriétaire de l'action « administration » |
|---|---|
| Planification (EDT) | PED (décrire les classes, les cours et les volumes) ; PLN (calculer, vérifier, ajuster, proposer, publier) ; DIR (valider) ; SCO et PLN (reports et imprévus) |
| Ressources (RES) | SAL |
| Suivi (SUI) | PED (visas, heures réalisées) ; VIE (justificatifs, assiduité par élève, A13) |
| Vacataires et heures (RHP) | CPT (état de paie) ; PED (service prévu et réalisé) |
| Évaluations (VSC) | SCO (relevés, bulletins) ; PED (maquettes, crédits) ; DIR (jurys, validation) : à préciser par VSC-08 |
| Vie scolaire et familles (VSC) | VIE (discipline, absences prévenues : A13) ; SCO (dossier de l'élève, responsables) : partage à préciser par VSC-02, VSC-03 et VSC-13 |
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
| `/gestion/configuration` | admin | DIR ; PLN-é en lecture et vérification à blanc |
| `/gestion/etudiants` | admin | SCO (DIR, PED*, VIE en lecture) |
| `/gestion/signalements-presence` | admin | VIE (A13) |
| `/gestion/demandes-report`, `/gestion/imprevus` | admin | SCO, PLN-é |
| `/gestion/filieres`, `/gestion/enseignants` | admin | PED-é (lecture : DIR, SCO) |
| `/gestion/groupes`, `/gestion/cours` | admin, responsable | PED*, SCO |
| `/gestion/enseignements`, `/gestion/preparation`, `/gestion/suivi` | admin, responsable | PED* (DIR et OBS* lisent) |
| `/gestion/emplois-du-temps`, `/gestion/affectations` | admin | PLN* (lecture : DIR, SCO, SAL, PED*, OBS*) |
| `/gestion/conflits`, `/gestion/generation-automatique`, `/gestion/examens`, `/gestion/calendrier`, `/gestion/creneaux` | admin | PLN-é (lecture : DIR ; examens : SCO) |
| `/emploi-du-temps/mensuel` | connecté | inchangé |
| `/gestion/salles`, `/gestion/campus`, `/reservations` | admin | SAL |
| `/appel/:id`, `/mes-classes/:idCours/:idGroupe`, `/appel/:id/projection` | enseignant, admin | ENS, INT ; PED*, VIE et DIR à la place d'admin |
| `/mes-examens` (surveillances) | étudiant, admin | ETU ; personnel surveillant |
| `/securite` | admin, enseignant | tout rôle du personnel, ENS, INT, OBS |
| pages de l'enseignant et de l'étudiant | enseignant / étudiant | inchangé ; l'intervenant reçoit celles de l'enseignant que lui ouvre A6 |

### 4.6. Comptes et attribution

- **API** : `GET /api/users/:id/roles`, `PUT /api/users/:id/roles` (liste complète des rôles et des portées, remplacée d'un bloc, en transaction), réservées à SYS. Les créations limitées passent par les routes existantes (`POST /api/etudiants`, import ; `POST /api/enseignants`, import), qui donnent le seul rôle de leur famille. `POST|DELETE /api/filieres/:id/responsables` écrivent désormais les rôles 4 **et** 9 à portée `filiere` (SYS), comme la reprise (A3).
- **Écran** : dans « Utilisateurs », un panneau « Rôles » par compte, une case par rôle et, pour les rôles 4, 9 et 11, la liste de leurs portées (école, filière, filière et niveau, cycle), choisies dans des listes (RI-10) ; pour l'observateur, une date de fin obligatoire (A11). Les cumuls refusés (étudiant, observateur, intervenant avec enseignant) sont grisés avec leur raison (RI-34). La case de son propre compte est grisée, avec la raison (RI-34). Le retrait du rôle du dernier administrateur système est refusé avec sa raison.
- Le passage au rôle enseignant d'un compte d'un autre rôle (import des enseignants, question déjà posée au chef) devient : le responsable pédagogique **ajoute** le rôle enseignant à un compte du personnel (cumul), et ne touche jamais à un compte étudiant (refus, réponse 3).

### 4.7. Les autres systèmes

| Système | Ce qui change |
|---|---|
| Serveur, chaque requête | `attachUserFromToken` charge en une lecture le compte, ses rôles **en cours** (date de fin vide ou à venir) et ses portées (`include`) ; `req.user.roles`, `req.user.portees`. Rien n'est lu dans le jeton pour décider |
| `/api/auth/me` | renvoie `roles`, `portees` et `droits` (la liste des droits nommés du compte, pour l'affichage) ; garde `role` (compatibilité) et `responsabilites` jusqu'au lot f |
| Valeur de compatibilité `role` (V2) | `etudiant` si le compte est étudiant ; sinon `admin` s'il a `admin_systeme` (les huit rôles repris le comprennent) ; sinon `enseignant` s'il a le rôle enseignant ; sinon `personnel`, une valeur nouvelle qui n'ouvre rien dans l'ancien code, StudyLib ni ClassQuiz : c'est celle de l'intervenant, de l'observateur, du responsable de planification ou de la vie scolaire seuls (V14, V15). Chaque compte repris garde sa valeur d'aujourd'hui (un admin repris a les huit rôles ; un ancien responsable de filière reste `enseignant`). Écrite dans `Users.role` à chaque changement de rôles, jusqu'au lot f ; la migration ajoute `personnel` à l'énumération |
| Jeton d'accès | revendication `role` = la valeur de compatibilité ; revendication `roles` ajoutée (liste), pour que StudyLib et ClassQuiz puissent l'adopter plus tard |
| ClassQuiz (OIDC) | `provider.js` admet un compte qui a le droit `quiz.creer`, lu en base (enseignant, intervenant : A6, V14), **ou** dont la valeur de compatibilité est `admin`, comme aujourd'hui : un admin repris garde son accès ; un compte `personnel` sans `quiz.creer` n'y entre pas. Le second cas se retire au lot f |
| Application mobile | inchangée : l'étudiant ne se cumulant pas, `role === "etudiant"` reste exact. Le parent viendra avec ADM-05 et MOB-05 |
| Avis « aux administrateurs » (V7) | `notifierAdministrateurs` reçoit un sujet : demandes de report et imprévus → SCO et PLN à portée école ; conflits, envoi de l'emploi du temps mensuel → PLN à portée école ; services refusés → PED à portée école ; signalements de présence et demandes de téléphone → VIE (V16) ; réservations → SAL ; désactivations → SYS ; demande de validation d'une version → DIR (EDT-10) |
| Surveillants (V6) | `examens.js` : « personnel » = un compte qui a un des huit rôles du personnel (V18) |
| Seed et démo | une école de démonstration avec un compte par rôle attribuable (onze), un compte cumulant (enseignant et responsable pédagogique à portée filière et niveau), un observateur à portée filière avec une date de fin, et le compte `admin` d'aujourd'hui repris avec huit rôles |
| `premier-admin` | (V8, A15) crée le premier compte avec les huit rôles du personnel (une école neuve doit pouvoir tout faire avant de répartir) ; la règle « un seul premier admin » compte les administrateurs système |
| Parcours | une aide `connecterEn(role)` ; les parcours d'administration se connectent avec le compte qui a le rôle utile ; `entreRoles.spec` et `applications.spec` rejoués pour chaque rôle |
| Plans en cours | COU-04 (modération par le « responsable de filière ») et COU-12 (portées des annonces) : rôle 4 à sa portée. EDT-01, EDT-02, EDT-03 (`requireAdmin`) : droits de l'annexe (rôle 9 depuis l'avenant), à reprendre par la branche qui fusionne la dernière ; EDT-09 (studio) et EDT-10 (validation) : rôle 9 (V19) ; le coordinateur les prévient |

### 4.8. Double authentification

`mfaObligatoire(user)` devient : le compte a au moins un des **huit** rôles du personnel (réponse 8, A15), ou le rôle observateur (A12). Possible pour l'enseignant et l'intervenant (A8), refusée à l'étudiant (et au parent). Les comptes `admin` repris l'ont déjà ; les anciens responsables de filière (rôles 4 et 9) la configurent à leur première connexion (V1).

### 4.9. Les rôles de Moodle

| Rôle de Moodle | Équivalent dans Planner |
|---|---|
| Administrateur | administrateur système (technique seul) |
| Manager | direction (lecture de tout, validation) avec responsables pédagogique et de planification à portée école |
| Créateur de cours | responsable pédagogique (cours, enseignements) |
| Enseignant | enseignant |
| Enseignant non éditeur | **intervenant** (rôle 10, décision des douze rôles) : ses séances, l'appel, la lecture du cours, ses quiz et ses jeux, sans écrire le cours (A5, A6) ; les notes avec VSC-08 |
| Étudiant | étudiant |
| Invité | **observateur** (rôle 11) : lecture seule, dans sa portée, jusqu'à sa date de fin, sans donnée nominative d'étudiant (A9 à A12) ; les pages publiques restent sans compte |

### 4.10. Le contrôle d'une requête

```mermaid
sequenceDiagram
    participant C as Client
    participant A as authenticateToken
    participant D as exigerDroit("groupes.ecrire")
    participant P as exigerPortee(groupeDeLaRequete)
    participant R as Contrôleur
    C->>A: PUT /api/groupes/12
    A->>A: session + compte + rôles en cours + portées (une lecture)
    A->>D: req.user
    alt aucun rôle du compte n'a le droit
        D-->>C: 403
    else droit présent
        D->>P: suite
        P->>P: groupe 12 → (filière, niveau)
        alt hors de toutes les portées du compte
            P-->>C: 404
        else dans la portée (ou rôle sans portée : SCO, VIE)
            P->>R: suite
            R-->>C: 200
        end
    end
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/models/RoleCompte.js`, `backend/models/PorteeRole.js` | créés | les deux tables | < 60 |
| `backend/migrations/0108-roles-habilitations.js` | créé, **modifié par l'avenant** (V10) | numéro 0108 attribué par le chef le 6 déc. (0106 pris par STA-02 lot 2) | < 200 |
| `backend/services/habilitations/codes.js` | créé au lot a, modifié par l'avenant | les treize codes, les huit rôles du personnel, les rôles à portée, les rôles seuls | < 60 |
| `backend/services/habilitations/roles.js` | créé | rôles en cours, règles de cumul, date de fin, valeur de compatibilité | < 150 |
| `backend/services/habilitations/matrice.js` | créé | droits nommés → rôles (§ 4.2), seule source ; entrées « portée école » des rôles 4, 9, 11 ; marque `sansNominatif` | < 250 |
| `backend/services/habilitations/portee.js` | créé | portée d'un compte **pour un rôle donné**, résolution d'un objet, filtre des listes | < 250 |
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

- `RolesComptes` : `id_user` (clé étrangère `Users`, suppression en cascade), `role` (énumération des **treize** codes du § 4.1 : douze rôles, `etudiant` et `parent` partageant le rôle 8), `attribue_par` (nullable : migration ou commande), `attribue_le`, `fin_le` (nullable ; obligatoire pour `observateur`, vide pour les autres, contrôlé par `attribution.js`) ; clé primaire (`id_user`, `role`) ; index sur `fin_le`.
- `PorteesRoles` : `id_portee`, `id_user`, `role` (`resp_pedagogique`, `resp_planification`, `observateur`), `type` (`ecole`, `filiere`, `filiere_niveau`, `cycle`), `id_filiere` (nullable, clé étrangère, suppression en cascade), `niveau` (nullable, chaîne comme `Groupe.niveau`), `cycle` (nullable, valeur de `CYCLES`) ; clé étrangère (`id_user`, `role`) vers `RolesComptes` ; unicité (`id_user`, `role`, `type`, `id_filiere`, `niveau`, `cycle`).

**Étendre puis contracter** (EP-9) :

1. **Lot a, migration 0108** (montée ; modifiée sur place par l'avenant, V10, puisqu'elle n'a jamais quitté cette branche) :
   - crée les deux tables ;
   - chaque compte `etudiant` reçoit `etudiant` ; chaque `enseignant`, `enseignant` ;
   - chaque `admin` reçoit les **huit** rôles du personnel (réponse 1, A15), les rôles 4 et 9 avec une portée `ecole` ;
   - chaque ligne de `ResponsablesFilieres` donne les rôles 4 **et** 9 avec une portée `filiere` (réponse 2, A3) ; le compte garde `enseignant` ;
   - aucun compte ne reçoit `intervenant` ni `observateur` (A7, A12) ;
   - vérifie avant de valider : tout compte actif a au moins un rôle ; si la base avait un admin actif, elle a au moins un administrateur système actif ; sinon la transaction s'annule ;
   - écrit au journal un événement `roles_repris` (nombre de comptes par rôle, liste des anciens responsables de filière qui devront configurer la double authentification, V1).
   `Users.role` et `ResponsablesFilieres` **restent** et restent écrits (compatibilité), donc l'image d'avant fonctionne encore.
   La montée ajoute aussi la valeur `personnel` à l'énumération de `Users.role` (V2).
2. **Descente** : permise **seulement tant qu'aucun rôle n'a été attribué hors de la migration** (aucune ligne de `RolesComptes` avec `attribue_par` renseigné, aucune portée changée, aucun `Users.role` à `personnel`). Elle supprime alors les deux tables et retire `personnel` ; `Users.role` et `ResponsablesFilieres` ont été tenus à jour (un rôle 4 à portée `filiere` ajouté par l'API s'y écrit aussi). Sinon elle s'arrête avec un message qui dit pourquoi : l'ancien code donnerait à ces comptes des droits qu'ils n'ont pas (une direction seule, devenue `admin`, verrait les comptes et la configuration). Le retour se fait alors par un correctif en avant (§ 10).
3. **Lot f, migration à part, plus tard** (contraction, après au moins une mise en production stable) : supprime `ResponsablesFilieres` ; `Users.role` devient une colonne calculée de compatibilité, ou disparaît si StudyLib et ClassQuiz lisent `roles`. Ce numéro se demande à son tour.

**Base neuve** : aucune donnée d'école ; `premier-admin` crée le premier compte avec les huit rôles du personnel (A15). **Base existante** : aucune session n'est coupée, parce que la session et le jeton ne changent pas ; seuls les droits, relus à chaque requête, passent par les nouvelles tables.

## 7. Sécurité, isolation et exigences produit

- **Le serveur ne croit pas le client** : rôles et portées viennent de la base à chaque requête ; un jeton qui porte `roles` ne sert jamais à décider ; la garde du site n'est qu'un affichage.
- **403 hors rôle, 404 hors portée** (réponse 4) ; le 404 hors portée ne distingue pas « n'existe pas » de « pas à vous ».
- **Élévation** : seul l'administrateur système donne un rôle, jamais à lui-même ; une création limitée ne donne que son rôle ; un import ne peut pas glisser une colonne de rôle (le rôle est fixé par la route) ; l'école garde un administrateur système actif.
- **Compte extérieur** (observateur) : lecture seule, portée écrite, date de fin obligatoire, double authentification, aucune donnée nominative d'étudiant ; un rôle échu n'ouvre plus rien dès la requête suivante (A9 à A12).
- **Moindre privilège** : l'administrateur système ne voit ni les dossiers, ni les notes, ni la finance sans rôle métier ; il ne lit plus les notifications des autres.
- **Isolation** : les deux tables vivent dans la base de chaque école (D-01) ; `Filiere` est locale ; les tests tournent avec deux écoles aux identifiants identiques (I-1, I-6). Une portée ne désigne jamais une filière d'une autre école, parce qu'elle est lue dans la base courante.
- **Journal** : attribution, retrait, changement de portée ou de date de fin, reprise ; refus 403 au compteur existant.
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

- `matrice.test.js` : chaque droit nommé a au moins un rôle ; chaque rôle de la matrice existe ; l'administrateur système n'a aucun droit sur `etudiants.*`, `notes.*`, `finance.*` ; la direction n'a aucun droit d'écriture hors `moteur.appliquer`, `planning.valider`, `parametres.modifier` et ses annonces (choix 2 du lot a) ; **l'observateur n'a aucun droit d'écriture**, et chacun de ses droits est marqué `sansNominatif` ; l'intervenant n'a aucun droit d'écriture sur l'espace de cours, les devoirs, les sondages, les annonces ni l'IA ; le rôle 4 n'écrit plus de séance (`planning.ecrire` au rôle 9).
- `portee.test.js` : école, filière, filière et niveau, cycle, plusieurs portées ; un objet à deux filières dont une hors portée est refusé ; un rôle 4, 9 ou 11 sans portée n'ouvre rien ; un compte PED d'une filière et PLN d'une autre n'écrit les séances que de la seconde.
- `roles.test.js` : cumul, étudiant seul, observateur seul, intervenant refusé avec enseignant, parent refusé, observateur sans date de fin refusé, rôle échu ignoré, valeur de compatibilité (admin repris → `admin`, administrateur système seul → `admin`, responsable de filière → `enseignant`, comptabilité, responsable des salles, direction, planification, vie scolaire, intervenant ou observateur seuls → `personnel`, jamais `admin`).

### 8.2. Une route, un test

- `tests/integration/habilitations/routes.<famille>.test.js` : un `test.each` par famille de l'annexe ; **chaque ligne R*n* est un cas** qui vérifie qu'un rôle admis passe (ou atteint la validation), qu'un rôle non admis reçoit 403, et, pour PED*, PLN* et OBS*, qu'un objet hors portée reçoit 404 et qu'une liste ne contient rien hors portée ; pour une ligne admise à OBS, que la réponse ne contient aucun nom d'étudiant du jeu de test. Fichiers sous 300 lignes, une famille par fichier.
- `routes.declarees.test.js` : parcourt la pile du routeur Express et **échoue si une route n'a ni droit déclaré ni place dans la liste des routes publiques** (EP-15).
- Les tests existants (`accessControl.test.js`, `etudiants-acces.test.js`, `appelHorsLigneDroitsEtQr.test.js`) passent par l'aide `createUser("admin")`, qui crée désormais un compte à huit rôles : ils doivent rester verts sans changement au lot a (preuve de non-régression).

### 8.3. Migration

- montée sur une base avec un admin, un admin sans double authentification, deux responsables de filière (dont un de deux filières), un enseignant, un vacataire, un étudiant, un compte inactif : rôles et portées attendus (admin : huit rôles, portées école des rôles 4 et 9 ; responsables : rôles 4 et 9 à portée filière ; vacataire : enseignant), aucun compte actif sans rôle, au moins un administrateur système ;
- une base sans admin actif : la montée réussit (aucun administrateur système exigé) et le dit au journal ;
- descente puis remontée, sans attribution entre les deux : même résultat ; `Users.role` et `ResponsablesFilieres` inchangés ;
- descente après une attribution hors migration (un rôle donné par l'API) : refusée, avec son message, et rien n'est supprimé ;
- notifications V1 créées pour chaque ancien responsable sans double authentification et pour chaque administrateur système ;
- une session ouverte avant la montée reste valide après ;
- un observateur dont la date de fin passe : sa requête suivante reçoit 401 `role_echu`, et sa connexion est refusée avec le message (A11).

### 8.4. Attribution et parcours

- donner et retirer un rôle ; se donner un rôle à soi-même (403) ; retirer le dernier administrateur système (409) ; secrétariat qui crée un compte avec un rôle autre qu'étudiant (refusé) ; journal écrit ;
- donner le rôle observateur sans date de fin (400), avec un autre rôle (409) ; l'intervenant avec l'enseignant (409) ;
- parcours : connexion et grille pour chacun des onze rôles attribuables ; un compte cumulant voit la réunion ; un responsable à portée « filière et niveau » ne voit que ses groupes dans « Groupes » et « Préparation » ; axe-core sur le panneau « Rôles ».

## 9. Étapes de livraison

Chaque lot est une PR. La reprise des comptes précède tout changement de route : **aucune école ne reste sans administrateur système**, et un lot livré seul ne retire de droit à personne.

1. **Conception** (ce document et l'annexe) : commit seul ; relecture du coordinateur ; visa du chef ; numéro de migration demandé au coordinateur. **Avenant des douze rôles** : même chemin (commit seul, relecture, visa) ; le numéro **0108** est attribué par le chef le 6 décembre.
2. **Lot a, socle serveur** (L) : tables, migration, `services/habilitations/`, rôles chargés à chaque requête, `/auth/me`, valeur de compatibilité, double authentification, dernier administrateur système. Les intergiciels d'aujourd'hui deviennent des adaptateurs (« admin » = valeur de compatibilité `admin`) : **aucun comportement ne change**, sauf la double authentification des anciens responsables (V1), tous les tests existants restent verts. **Reprise après l'avenant** (code commité en local, 21/21, jamais poussé) : 0108 (treize codes, `fin_le`, portées des rôles 9 et 11, reprise à huit rôles et rôles 4 et 9 pour les responsables), `codes.js`, `roles.js` (rôles en cours, rôles seuls, intervenant et enseignant), `matrice.js` (rôles 9 à 12, `planning.proposer`, `sansNominatif`), `portee.js` (portée par rôle), `attribution.js` (date de fin), `authMiddleware.js` (rôles échus, 401 `role_echu`), `mfa.js` (huit rôles et observateur), `provider.js` (droit `quiz.creer`), `synchro.js` (responsable → rôles 4 et 9), et leurs tests.
3. **Lot b, comptes et rôles** (M) : API d'attribution, panneau « Rôles » (portées des rôles 4, 9, 11 ; date de fin de l'observateur), journal, routes des responsables de filière (rôles 4 et 9), créations limitées (étudiants, enseignants).
4. **Lot c, routes du serveur**, par familles, chacune avec ses cas de l'annexe : c1 comptes, identité, configuration (PLN-é), statistiques (OBS-é) (M) ; c2 référentiel, préparation, enseignants, étudiants, planification (rôle 9), portée en 404 pour PED, PLN et OBS (L) ; c3 changements, salles, présences (vie scolaire), annonces, espace de cours, avis par sujet, surveillants, **et les routes de l'intervenant** (Studio quiz, quiz, quiz en direct, jeux, passations, son service : 119 lignes de l'annexe, dont beaucoup « inchangées » dans le plan à huit rôles) (M, peut-être L : le coordinateur dit s'il en fait un lot c4). Le test `routes.declarees` devient bloquant à la fin de c3.
5. **Lot d, site** (M) : navigation découpée par application, catalogue par rôle propriétaire, garde par droit, mesure du premier chargement.
6. **Lot e, autres systèmes** (S) : revendication `roles`, seed, démo, `premier-admin`, parcours par rôle, fichier du module, § 5 de `parcours-et-applications.md` (par le coordinateur).
7. **EDT-10, validation par la direction** (numéro donné par le coordinateur le 6 déc.) : après le lot c2, qui fournit les droits `planning.proposer` et `planning.publier` (rôle 9) et `planning.valider` (direction) ; la validation porte sur une version (A4).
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

Taille : L au départ ; ce découpage donne environ deux L, quatre M et deux S (trois L si c3 grossit avec l'intervenant).

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Une route oubliée garde l'ancien contrôle | le test `routes.declarees` ; l'annexe comme liste de contrôle à la relecture de chaque lot c |
| Un ancien responsable de filière bloqué par la double authentification (V1) | liste dans le journal de la migration ; avis avant la mise en production ; la page « Sécurité » le guide |
| Un compte du personnel devient « admin » dans StudyLib, ClassQuiz ou l'image précédente | la valeur de compatibilité ne vaut `admin` que pour `admin_systeme` (V2) ; un comptable, un responsable des salles, une direction, un planificateur, la vie scolaire, un intervenant ou un observateur seuls valent `personnel`, qui n'ouvre rien ; la descente est refusée dès la première attribution hors migration |
| Un observateur garde l'accès après sa date de fin | la date est lue à chaque requête, dans la même lecture que la session ; test de migration et test de rôle échu (§ 8.3) |
| Un observateur lit une donnée nominative d'étudiant | droits marqués `sansNominatif`, un cas de test par ligne de l'annexe admise à OBS (§ 8.2) |
| Un ancien responsable de filière perd une action avec le partage des rôles 4 et 9 | il reçoit les deux rôles à portée filière (A3) ; le test de migration le vérifie |
| Conflits avec les branches en cours qui ajoutent des `requireAdmin` (COU-04, COU-05, EDT-01, EDT-02, EDT-03) | les adaptateurs du lot a gardent `requireAdmin` valide ; la branche qui fusionne après le lot c reprend le droit de l'annexe ; le coordinateur ordonne les fusions |
| Lecture en plus à chaque requête | les rôles et portées viennent dans la même requête que la session (`include`) ; mesurée dans la PR du lot a |
| Retour arrière | avant toute attribution hors migration : image précédente et descente ; `Users.role` et `ResponsablesFilieres` sont restés écrits, donc l'ancien code retrouve ses droits. Après une attribution : image précédente **sans** descente (les nouvelles tables restent, l'ancien code ne les lit pas ; les comptes `personnel` n'ont aucun accès), ou correctif en avant. Lot f : correctif en avant seulement |

## 11. Hors périmètre

- le compte parent et ses droits par enfant (ADM-05, VSC-02, MOB-05) ;
- les portées du scolaire sur les référentiels de niveau et de cycle (lot 1 de VSC-01) ;
- l'étape de validation de l'emploi du temps (EDT-10, réponse 6b) ;
- la conception des écrans de chaque rôle (UIX-14) ;
- les droits détaillés des notes, des jurys, des documents signés et de la finance (VSC-08, DOC, FIN appliqueront la matrice du § 4.2) ;
- une portée pour un autre rôle que les rôles 4, 9 et 11 (la vie scolaire avec VSC-01) ;
- le rattachement d'un correcteur sans séance (VSC-08, A5) ; la saisie des notes par l'intervenant (VSC-08) ;
- la discipline et les absences prévenues (VSC-13, VSC-03) ; un rappel avant la date de fin d'un observateur (V15) ;
- le tuteur de stage (STA) et le formateur (FOR) ;
- l'équipe Planner et la console des écoles (PLA-05, PLA-08).
