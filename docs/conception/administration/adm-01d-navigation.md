# ADM-01 lot d · Navigation du site par application, catalogue par rôle, garde par droit — plan de travail

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · bloc **B** (l'école se configure seule), chantier ouvert le 2026-12-07 |
| Fonction | ADM-01, lot d (§ 9, point 5, du [plan d'ADM-01](adm-01-roles-habilitations.md)) · taille **M** |
| Branche | `feat/adm-01d-navigation` (la fiche de mission disait `feat/adm-01d-site`, agent de Cursor ; le chef l'a donné à l'équipe 5 de la nuit du 24 déc., 0 h 06) |
| Dossier | `..\travaux-planner\adm-01d-navigation`, parti de `fa50a4e4`, `origin/main` fusionnée (`9a646b43`) |
| Plans dont il dépend | [ADM-01](adm-01-roles-habilitations.md) (visé le 6 déc., avenant des douze rôles accepté le 7 déc.), § 4.5 ; [UIX-14](../interface/uix-14-ecrans-roles.md) (visé le 20 déc., fusionné le 21 déc., #577), § 4.2, 4.5, 4.6 et 5 |
| Rédigé par | Claude Code (Opus 5.5), équipe 5 de la nuit, le 2026-12-24 |
| **Validé** | **visé par le chef le 24 déc. 2026, 10 h 03** : Q1 à Q12 selon les propositions (Q11 : le chef a aussi accepté Q-U1, la rubrique « Corrections d'appel » existe) ; C1 à C3 tranchés comme proposé par le coordinateur de Cursor (ce lot avant #269 ; ni `routes/arrivee.js`, ni `components/comptes/`) |

## 1. Objet et critère de « terminé »

Le serveur décide déjà par **droits nommés** (lots a, b, c fusionnés : #395, #435, #437, #580, #582) et `/api/auth/me` rend `roles`, `portees` et `droits`. Le site, lui, lit encore l'ancienne valeur `role` (`admin`, `enseignant`, `etudiant`) pour choisir le menu, la grille et la garde des pages. Le lot d fait lire au site **les droits**, et range ses rubriques dans les **douze applications par rôle** d'ADM-01 § 4.5, telles qu'UIX-14 les a nommées.

Ce lot pose la **porte** : quelles tuiles, quel menu, quelles pages s'ouvrent. Il ne fait pas les **Vues d'ensemble** (UIX-14a à c, après ce lot) : une tuile ouvre, comme aujourd'hui, la première rubrique de l'application.

**Terminé** quand :

1. **Garde par droit** : chaque page protégée du site exige un droit nommé de la matrice du serveur (`backend/services/habilitations/matrice.js`), ou, pour les pages « soi » de l'étudiant et de l'enseignant, un rôle métier de `user.roles` (Q3) ; plus aucune garde ne lit `user.role`. *Vérifié par* : un test unitaire qui parcourt la table du § 4.3 ; un test qui échoue si une route du site garde par `requiredRole`.
2. **Catalogue par rôle** : la grille montre à un compte les applications que ses droits ouvrent, celles dont il est propriétaire d'abord. Chaque rubrique du menu d'aujourd'hui est dans **une et une seule** application (UIX-14 § 4.6). *Vérifié par* : le test du catalogue ; un test qui vérifie que chaque droit cité par le site existe dans la matrice.
3. **Navigation par application** : dans une application, le menu ne montre que ses rubriques, plus le lien nommé « Applications » vers la grille (UIX-14 § 4.1). *Vérifié par* : parcours.
4. **Chaque rôle** : un compte qui n'a qu'un des onze rôles attribuables voit sa ou ses tuiles, ouvre sa rubrique la plus fréquente, et n'atteint aucune page d'un autre rôle (adresse tapée à la main : message et retour, Q4). Un compte `admin` repris (huit rôles) retrouve toutes ses rubriques d'aujourd'hui. *Vérifié par* : le parcours `navigationRoles.spec.cjs` (§ 8).
5. **Poids** : le premier chargement du site ne grossit pas de plus de 5 Ko compressés (Q8), mesuré par `vite build` avant et après, écrit dans la PR (EP-19).

## 2. Ce qui existe

Lu sur `main` à `9a646b43`.

| Constat | Preuve |
|---|---|
| Le menu se choisit par `user.role` : `admin` (29 entrées en cinq sections, 30 avec les surveillances), `enseignant` (une section, plus « Préparation » s'il est responsable), **sinon le menu de l'étudiant** | `components/layouts/navigation.jsx:54-195` (303 lignes, au-dessus de la limite de 300) |
| **Défaut** : un compte qui n'a qu'un rôle de l'avenant (planification, vie scolaire, observateur, intervenant) a la valeur de compatibilité `personnel` (ADM-01 § 4.7, V2). Il reçoit **le menu de l'étudiant**, et toutes les pages `requiredRole="admin"` le renvoient à la grille. Il ne peut rien faire dans le site, alors que le serveur lui ouvre ses routes. Même chose pour un compte « scolarité », « salles », « comptabilité » ou « direction » seul (valeur `personnel` aussi). À l'inverse, un compte **administrateur système seul** a la valeur `admin` : il voit les 29 entrées de l'administration, dont la plupart lui répondent 403 | `navigation.jsx:191` ; `utils/droits.js:23-26` ; `services/habilitations/roles.js` (valeur de compatibilité) |
| La grille range les rubriques **par thème** (planning, pédagogie, personnes, établissement, annonces, activités, bibliothèque, projets) ; une rubrique inconnue tombe dans « planning » | `components/applications/catalogue.js:2-15` |
| La garde des pages : `PrivateRoute` (`requiredRole`, `allowResponsable`, `requiredDroit`) ; **52 gardes** par un rôle d'ancien modèle (47 dans `App.jsx`, 5 dans `routes/`), **6** par un droit nommé (justificatifs, signatures, liens de l'école, mes absences) | `components/common/PrivateRoute.jsx` ; `App.jsx:197-552` ; `routes/*.jsx` |
| `App.jsx` fait **569 lignes** (limite 300) ; une partie des routes est déjà sortie dans `routes/*.jsx` | `frontend/src/App.jsx` |
| Le site sait lire un droit : `aDroit(user, droit)` ; `routeAutorisee` combine rôle et droit | `utils/droits.js:17-26` |
| `DashboardLayout` lit aussi `role` : menu de l'administration, onglets du bas (enseignant, étudiant), recherche globale (admin seul) | `components/layouts/DashboardLayout.jsx:81-88, 224-227, 274` |
| La matrice du serveur compte **104 droits nommés** (avec ceux des documents et des évaluations) ; `/auth/me` rend la liste des droits du compte, ses rôles en cours et ses portées | `backend/services/habilitations/matrice.js` ; `controllers/authController.js:103-109` |
| Le seed n'a pas encore de compte par rôle (lot e, Codex, non commencé) ; les parcours savent remplacer `/api/auth/me` par un compte fictif (`page.route`) | `frontend/tests/parcours/applications.spec.cjs:206`, `demandes-documents.spec.cjs:14` |

**Ce qui est réutilisé** : `aDroit`, `trouverApplication`, `filtrerApplications`, la grille (`GrilleApplications`, `TuileApplication`, clavier `navigationTuiles.js`), les clés de traduction `nav.*` existantes, `TITLE_KEYS`.

**Ce qui gêne** : `navigation.jsx` et `App.jsx` au-dessus de 300 lignes ; trois écarts entre la table « Pages du site » d'ADM-01 § 4.5 (écrite le 6 déc.) et la matrice fusionnée ensuite (§ 4.3, colonne « Écart ») ; la matrice suit le plan, donc **la matrice fait foi** et chaque écart est dit.

## 3. Questions et réponses

Au chef, chacune avec sa proposition. Aucune n'est supposée dans le code : tant qu'une question n'a pas de réponse, l'étape qui en dépend attend.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| Q1 | La table page → droit du § 4.3 est-elle juste ? Elle suit la matrice fusionnée, pas la table du 6 déc. quand elles diffèrent | **Oui** : la matrice est la seule source ; les trois écarts du § 4.3 (direction sur l'appel, lecture des filières, observateur sur le suivi) suivent la matrice | proposition acceptée (visa du 24 déc.) | étape d1 |
| Q2 | Quelle porte pour l'ancien tableau de l'administration (`/dashboard/admin`, blocs de quatre rôles) jusqu'à UIX-14c ? Il montre des noms d'étudiants (téléphones à changer) | **La direction seule** (droit `planning.valider`) ; il devient la première rubrique de l'application Direction, comme le dit ADM-01 § 4.5. Un compte `admin` repris l'a (huit rôles) ; un compte de la scolarité seul ne l'a plus et trouve ses blocs dans ses applications avec UIX-14 | proposition acceptée (visa du 24 déc.) | d1 |
| Q3 | Les pages « soi » de l'étudiant et de l'enseignant (son emploi du temps, ses cours, ses quiz, son tableau) n'ont pas de droit nommé qui leur corresponde (la matrice a `compte.soi` pour tout compte). Comment les garder ? | **Par le rôle métier lu dans `user.roles`** (codes d'ADM-01 : `etudiant`, `enseignant`, `intervenant`), jamais par la valeur de compatibilité `role` ; par un droit nommé quand il existe (Studio quiz : `quiz.creer` ; jeux : `jeux.jouer` ; mon service : `services.repondre`…). Aucun droit nouveau dans la matrice | proposition acceptée (visa du 24 déc.) | d1 |
| Q4 | Un compte qui tape l'adresse d'une page que ses droits ne lui ouvrent pas | **Le message d'UIX-14 § 4.5** : « Vous n'avez pas accès à cette page », avec le bouton « Retour aux applications » (RI-34), au lieu du renvoi silencieux d'aujourd'hui. Les trois langues | proposition acceptée (visa du 24 déc.) | d1 |
| Q5 | L'intervenant (INT) : quelles pages de l'Espace enseignant ? | **Celles que ses droits ouvrent** (A6) : emploi du temps, Mes groupes (lecture du cours), l'appel, Mes quiz, Jeux, Mon service (service, disponibilités, demandes de report), Mes surveillances ; **ni** Annonces, **ni** offres de stage. Même tuile « Espace enseignant », sans tuile à lui (UIX-14 § 4.2) | proposition acceptée (visa du 24 déc.) | d2 |
| Q6 | Le menu latéral : seulement l'application ouverte, ou toutes les applications du compte en sections ? | **L'application ouverte seule** (UIX-14 § 4.1, orientation du 9 déc. « comme chez Odoo »), avec en tête le lien nommé « Applications ». Sur une page commune (notifications, paramètres, annonces reçues), le menu montre les entrées communes et « Applications » | proposition acceptée (visa du 24 déc.) | d2 |
| Q7 | Les rubriques communes à plusieurs applications (annonces, conventions de stage, documents, emploi du temps mensuel) | **Une rubrique, une application** (UIX-14 § 4.6) pour la gestion : Annonces de l'école → Scolarité ; Conventions et offres → Scolarité ; Documents (délivrance) → Scolarité ; Emploi du temps mensuel → Planification. Les pages ouvertes à tout compte connecté (annonces reçues, ses conventions, ses demandes de documents) restent dans les communs ou dans le Portail étudiant. Le test « une et une seule » porte sur les rubriques de gestion | proposition acceptée (visa du 24 déc.) | d2 |
| Q8 | Seuil de poids du premier chargement | **+5 Ko compressés au plus** ; le catalogue et la navigation sont des données (pas de composant nouveau dans le premier chargement) ; au-delà, chaque application charge son menu à part | proposition acceptée (visa du 24 déc.) | d3 |
| Q9 | Un interrupteur pour garder l'ancienne navigation pendant la recette ? | **Non** : deux navigations à tenir en même temps doublent les tests ; le compte `admin` repris retrouve toutes ses rubriques (§ 1, point 4) ; le retour arrière est le retrait de la PR (§ 10) | proposition acceptée (visa du 24 déc.) | d2 |
| Q10 | Les parcours par rôle : comptes réels ou compte fictif ? Le seed n'a pas de compte par rôle (lot e) | **Les deux** : `navigationRoles.spec.cjs` remplace `/api/auth/me` par un compte fictif par rôle (rôles et droits recopiés de la matrice par une aide, sans base), pour la grille, le menu et la garde ; **un** parcours avec le compte `admin` réel du seed (huit rôles) vérifie que rien ne se perd. Les comptes réels par rôle viennent avec le lot e | proposition acceptée (visa du 24 déc.) | d3 |
| Q11 | Ajoutée le 24 déc., après le croisement avec l'inventaire de l'équipe 7 (`15111a01`, question Q-U1 d'UIX-14). Le responsable pédagogique et la vie scolaire corrigent un appel (`/appel/:id`), mais aucune liste ne les y mène. Si le chef accepte une rubrique « Corrections d'appel », où va son entrée ? | **Dans Vie scolaire seule**, gardée par `presences.corriger` (PED et VIE dans la matrice) : PED voit alors la tuile Vie scolaire, comme le prévoit UIX-14 § 4.2. Pas de doublon dans Pédagogie (une rubrique, une application). Le lot d ne pose l'entrée que si la page existe déjà ; sinon c'est UIX-14b qui l'ajoute au catalogue, avec la page | proposition acceptée (visa du 24 déc.) | — |
| Q12 | Ajoutée le 24 déc. (inventaire, § 4, point 5). La direction n'a aucune page pour lire les groupes et les cours, alors qu'ADM-01 § 4.2 dit qu'elle « lit tout » | **Les lui ouvrir en lecture** en ajoutant `enseignants.fiche` (DIR, SCO, PED) aux droits de `/gestion/groupes` et `/gestion/cours`, sans droit nouveau ; le serveur lit déjà ces listes pour tout compte connecté et refuse les écritures à la direction | proposition acceptée (visa du 24 déc.) | d1 |

**Pour le coordinateur** (il tranche, réversible dans le module) :

- C1 : l'ordre avec **#269** (VSC-02, ouverte, touche `catalogue.js` selon la fiche de mission) : proposition, ce lot d'abord, #269 se remet sur `main` après.
- C2 : `fix/uix-arrivee-grille` (équipe 7) touche les renvois d'après connexion (`routes/arrivee.js`). Proposition : ce lot ne modifie pas `arrivee.js` ; `PrivateRoute` garde son appel.
- C3 : `frontend/src/components/comptes/` (équipe 1, correctif de recherche) : ce lot n'y touche pas.

## 4. Solution

### 4.1. Le principe

Trois couches, chacune dans son fichier :

1. **Les droits des pages** (`navigation/droitsPages.js`, données seules) : pour chaque adresse, le droit ou les droits qui l'ouvrent (« un parmi »), ou le rôle métier (Q3). La garde (`PrivateRoute`) et le menu lisent la **même** table : une rubrique est visible si et seulement si sa page s'ouvre.
2. **Le catalogue** (`applications/catalogue.js`) : les douze applications, chacune avec son rôle propriétaire et ses rubriques (adresse, clé, icône, alias). Une application est visible si au moins une de ses rubriques l'est. Ordre : celles dont le compte a le rôle propriétaire, puis les autres (UIX-14 § 4.5).
3. **La navigation** (`layouts/navigation/`) : le menu de l'application ouverte (trouvée par l'adresse, `trouverApplication`), les entrées communes, les onglets du bas, les titres des pages.

```mermaid
flowchart LR
    ME["/api/auth/me : roles, portees, droits"] --> AU[AuthContext : user]
    AU --> DP[droitsPages.js : adresse → droits]
    DP --> PR[PrivateRoute : page ouverte ou message Q4]
    DP --> CA[catalogue.js : 12 applications, rubriques visibles]
    CA --> GR[Grille : tuiles, propriétaire d'abord]
    CA --> NA[navigation/ : menu de l'application ouverte]
    SRV[(Serveur : exigerDroit 403, exigerPortee 404)] -. décide toujours .-> PR
```

Le site **masque** ; le serveur **décide** (ADM-01 § 4.10). Aucune donnée n'est lue pour décider d'une tuile : seulement `user.droits` et `user.roles`, déjà chargés.

### 4.2. Les douze applications

Reprises d'UIX-14 § 4.3 (noms validés le 20 déc.) et § 4.6 (chaque entrée d'aujourd'hui à sa place). Identifiant de code entre parenthèses.

| Application | Propriétaire | Rubriques (clé d'aujourd'hui) |
|---|---|---|
| Administration système (`systeme`) | SYS | Utilisateurs (`nav.users`), Journal de sécurité (`nav.securityLog`), Identité de l'école (`nav.identity`), Signatures (`signaturesAnnonce.titre`) |
| Direction (`direction`) | DIR | Tableau d'aujourd'hui (`nav.dashboard`, Q2), Statistiques (`nav.statistics`), Configuration (`nav.planningSettings`) |
| Scolarité (`scolarite`) | SCO | Étudiants, Demandes de report, Imprévus, Justificatifs, Documents (délivrance), Offres de stage, Conventions, Annonces de l'école |
| Pédagogie (`pedagogie`) | PED | Filières, Groupes, Cours, Enseignements, Enseignants, Préparation, Suivi, Projets de filière, maquettes et gestion des évaluations |
| Planification (`planification`) | PLN | Emplois du temps (alias affectations), Génération, Conflits, Examens, Calendrier, Créneaux, Emploi du temps mensuel, Reports et imprévus à replacer (mêmes pages que Scolarité, Q7 : la rubrique est dans Scolarité ; Planification y mène par un lien de sa page, pas par un doublon de menu) |
| Salles (`salles`) | SAL | Campus, Salles, Réservations |
| Comptabilité (`comptabilite`) | CPT | Suivi, onglet export des vacataires (`/gestion/suivi`, droit `vacataires.exporter`) |
| Espace enseignant (`enseignant`) | ENS (INT entre, Q5) | Tableau, Emploi du temps, Mes classes, Mes quiz, Jeux, Mon service, Mes surveillances, Annonces (ses groupes), Saisie des notes |
| Bibliothèque (`bibliotheque`) | PED | Documents, Liens de l'école, Gestion des liens |
| Portail étudiant (`etudiant`) | ETU | Tableau, Annonces, Emploi du temps, Mes examens, Mes cours, Quiz, Mes absences, Mes résultats, Documents (ses demandes), Carrière (conventions, avis, idées, anciens, offres) |
| Vie scolaire (`vie_scolaire`) | VIE | Signalements de présence (avec les demandes de téléphone) |
| Observation (`observation`) | OBS | Emplois du temps, Enseignements, Suivi (heures), Statistiques : les mêmes pages, ouvertes par ses droits de lecture (`planning.lire`, `enseignements.lire`, `statistiques.ecole` à portée école) |

**Précisions de d2 (24 déc.)** : les entrées d'évaluation vont ainsi : maquettes et gestion → Pédagogie ; jury et paramètres → Direction ; saisie des notes → Espace enseignant ; mes résultats → Portail étudiant. L'Espace enseignant a deux rôles propriétaires, l'enseignant et l'intervenant (Q5 : la même tuile, en tête de sa grille). Les rubriques de gestion des pages ouvertes à tout compte connecté ont leur règle propre : annonces de l'école (`annonces.ecole`, `annonces.toutes`, `annonces.portee`), offres et conventions (rôles scolarité et responsable pédagogique), documents (`documents.demandes.delivrer`), Bibliothèque (enseignant, intervenant, étudiant, responsable pédagogique), Jeux dans l'Espace enseignant (enseignant, intervenant). Q11 : aucune page « Corrections d'appel » n'existe encore, l'entrée vient avec UIX-14b. Dessins de la grille : les plus proches de `shared/icones/modules` (réversible).

Une même **page** peut appartenir à deux applications quand deux rôles y font des tâches différentes (le suivi : Pédagogie et Comptabilité ; les emplois du temps : Planification et Observation). Le test « une et une seule » vaut **par rôle propriétaire** : dans la grille d'un compte, une adresse n'apparaît que dans une tuile, celle de son premier propriétaire (ordre du tableau). C'est la règle de `construireApplications` aujourd'hui (une adresse vue une fois).

### 4.3. Page → droit

« Un parmi » : la page s'ouvre si le compte a au moins un des droits. La portée n'est pas lue par le site : le serveur filtre les listes et répond 404 hors portée.

| Page | Aujourd'hui | Après (droits, un parmi) | Écart avec ADM-01 § 4.5 (6 déc.) |
|---|---|---|---|
| `/gestion/utilisateurs` | admin | `comptes.lire` | — |
| `/gestion/journal-securite` | admin | `journal.lire` | — |
| `/gestion/identite` | admin | `etablissement.ecrire` | — |
| `/gestion/signatures` | `etablissement.ecrire` | inchangé | — |
| `/dashboard/admin` | admin | `planning.valider` (Q2) | — |
| `/statistiques` | admin | `statistiques.ecole`, `statistiques.salles`, `statistiques.charges`, `statistiques.usage` | — |
| `/gestion/configuration`, `/gestion/parametres-planning` | admin | `moteur.lire` | — |
| `/gestion/etudiants` | admin | `etudiants.lire` | — |
| `/gestion/signalements-presence` | admin | `presences.signalements`, `presences.telephone` | — |
| `/gestion/demandes-report`, `/gestion/imprevus` | admin | `changements.traiter`, `imprevus.salles` | SAL entre pour les imprévus de salle (matrice) |
| `/gestion/filieres` | admin | `filieres.ecrire`, `enseignants.fiche` | lecture DIR, SCO par `enseignants.fiche` : aucun droit `filieres.lire` (lecture « connecté » au serveur) |
| `/gestion/enseignants` | admin | `enseignants.fiche` | — |
| `/gestion/groupes`, `/gestion/cours` | admin, responsable | `referentiel.ecrire` | — |
| `/gestion/enseignements` | admin, responsable | `enseignements.lire` | — |
| `/gestion/preparation` | admin, responsable | `preparation.lire` | SCO et PLN y entrent en lecture (matrice) |
| `/gestion/suivi` | admin, responsable | `suivi.gerer`, `vacataires.exporter`, `enseignements.lire` | OBS y entre par `enseignements.lire` (heures réalisées, A9) |
| `/gestion/emplois-du-temps`, `/gestion/affectations` | admin | `planning.lire` hors INT (Q5 : l'intervenant a sa propre page) | — |
| `/gestion/conflits` | admin | `conflits.lire` | — |
| `/gestion/generation-automatique` | admin | `planning.generation_lire` | — |
| `/gestion/examens` | admin | `examens.consulter` | — |
| `/gestion/calendrier`, `/gestion/creneaux` | admin | `calendrier.ecrire`, `planning.generation_lire` | lecture DIR par `planning.generation_lire` |
| `/gestion/salles`, `/gestion/campus` | admin | `salles.ecrire` | — |
| `/reservations` | admin | `reservations.consulter`, `reservations.lire` | — |
| `/gestion/justificatifs`, `…/guichet` ; `/mes-absences` | droits | inchangés | — |
| `/appel/:id`, `/appel/:id/projection`, `/mes-classes/:idCours/:idGroupe` | enseignant, admin | `presences.saisir`, `presences.corriger` | **la direction n'y entre pas** : la matrice ne lui donne aucun droit de présence (le 6 déc. disait « DIR à la place d'admin ») |
| `/mes-examens` | étudiant ; admin si surveillances | rôle `etudiant` ; un des huit rôles du personnel si `SURVEILLANCES_ACTIVES` | — |
| `/securite` | admin, enseignant | tout rôle sauf `etudiant` | — |
| `/emploi-du-temps/enseignant`, `/mes-affectations` | enseignant | rôle `enseignant` ou `intervenant` (Q3) | — |
| `/mes-classes` | enseignant | `presences.saisir` | — |
| `/mes-services`, `/disponibilites`, `/demandes-report` | enseignant | `services.repondre` ; `disponibilites.saisir` ; `changements.demander` | — |
| `/studio-quiz`, `/studio-quiz/*` | enseignant | `quiz.creer` | — |
| `/jeux/*` | rôles de `routes/jeux.jsx` | `jeux.jouer` pour les pages communes ; les pages d'un seul côté gardent leur côté, par le rôle (Q3) : `/jeux/sessions/:id` enseignant ou intervenant, `/jeux/session/:code`, `/jeux/direct/:id`, `/jeux/devoirs/:id` étudiant | précisé en codant d1 (24 déc.) : `jeux.jouer` seul aurait ouvert à l'étudiant la page de session de l'enseignant |
| `/emploi-du-temps/etudiant`, `/presence`, `/mes-cours/*`, `/quiz`, `/quiz/code/*`, `/quiz/direct/*`, `/demandes/:id` | étudiant | rôle `etudiant` (Q3) | — |
| `/quiz/tentative/:id` | étudiant, enseignant | rôle `etudiant`, `enseignant` ou `intervenant` | — |
| `/dashboard/enseignant`, `/dashboard/etudiant` | rôle | rôle `enseignant` ou `intervenant` ; rôle `etudiant` | — |
| pages « connecté » (annonces, notifications, paramètres, mensuel, documents, conventions, offres, anciens, projets, liens de l'école) | connecté | inchangé | — |

### 4.4. Ce que voit un compte

- **À l'arrivée** : la grille (inchangé, `routes/arrivee.js`). Les tuiles : les applications ouvertes, propriétaires d'abord. Le compte `admin` repris voit Administration système, Direction, Scolarité, Pédagogie, Planification, Salles, Comptabilité, Vie scolaire, Bibliothèque, et Observation ne s'affiche pas (il n'a pas `observation.lire` ; ses pages sont déjà dans Planification et Pédagogie).
- **Dans une application** : son nom en tête du menu, ses rubriques, le lien « Applications ». La recherche globale (`GlobalSearch`) s'ouvre à tout compte qui a `comptes.lire` ou `etudiants.lire` (elle cherche des comptes) au lieu de `role === 'admin'`.
- **Onglets du bas** (téléphone) : ceux de l'Espace enseignant pour un compte ENS ou INT, ceux du Portail pour l'étudiant, aucun pour les autres (comme aujourd'hui pour l'admin).
- **Compte sans aucune application** (cas impossible tant qu'un compte a un rôle, ADM-01 § 4.1) : la grille dit « Aucune application ne vous est ouverte. Adressez-vous à l'administrateur de l'école. »

## 5. Fichiers créés ou modifiés

Tous dans le périmètre de l'équipe 5 (fiche de la nuit, § 3) : navigation, catalogue, gardes, routes du site.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `frontend/src/components/layouts/navigation/droitsPages.js` | créé | table page → droits (§ 4.3), données seules | ≤ 150 |
| `frontend/src/components/layouts/navigation/index.js` | créé | `navigationFor(user, chemin)` : menu de l'application ouverte et communs ; `bottomTabsFor(user)` | ≤ 120 |
| `frontend/src/components/layouts/navigation/rubriques.js` et `icones.jsx` | créés (d2) | les rubriques, données seules (application, clé, adresse, nom d'icône, alias, règle propre) pour que le test du serveur les lise avec la matrice ; leurs icônes dessinées à part | ≤ 200 |
| `frontend/src/components/layouts/navigation/titres.js` | créé | `TITLE_KEYS`, `RUBRIQUES_PARENTES`, `cleDuTitre` (sortis de `navigation.jsx`) | ≤ 100 |
| `frontend/src/components/layouts/navigation.jsx` | **retiré** (remplacé par le dossier) | | — |
| `frontend/src/components/applications/catalogue.js` (+ test) | modifié | douze applications par rôle propriétaire, ordre, « une et une seule » | ≤ 150 |
| `frontend/src/utils/droits.js` | modifié | d1 : `pageOuverte(user, page)`, `aRole(user, code)`, `regleSatisfaite` (`routeAutorisee` retirée) ; d2 : `estResponsable`, `peutPreparer`, `filieresGerables` lisent les droits (`preparation.ecrire`) et non plus `role`, avec le menu qui s'en sert | ≤ 80 |
| `frontend/src/components/common/PrivateRoute.jsx` | modifié | lit `droitsPages` ; message et retour (Q4) au lieu du renvoi ; `requiredRole` et `allowResponsable` retirés | ≤ 80 |
| `frontend/src/components/common/AccesRefuse.jsx` | créé | le message de Q4 | ≤ 50 |
| `frontend/src/App.jsx` | modifié | routes sorties par application dans `routes/` ; sous 300 lignes | ≤ 300 |
| `frontend/src/routes/gestion.jsx`, `routes/enseignant.jsx`, `routes/etudiant.jsx`, `routes/communes.jsx` | créés | déclarations des routes, regroupées par application (et les pages communes) | ≤ 150 chacun |
| `frontend/src/routes/enveloppes.jsx`, `routes/gardes.jsx` | créés (d1) | enveloppes Suspense sorties d'`App.jsx` ; `garde`, `connecte`, `gardees` (deux fichiers : la règle d'ESLint du rechargement à chaud sépare composants et fonctions) | ≤ 50 chacun |
| `frontend/src/routes/applications.jsx`, `jeux.jsx`, `projection.jsx`, `RoutesEcole.jsx`, `RoutesDocuments.jsx` | modifiés | `requiredRole` → table des droits | inchangée |
| `frontend/src/components/layouts/DashboardLayout.jsx` | modifié | lit les droits au lieu de `role` (lignes 81-88, 224-227, 274) | ≤ 277 |
| `frontend/src/pages/Applications.jsx` | modifié | `applicationsDe(user, { accesProjets })` | inchangée |
| `frontend/src/components/applications/logosApplications.js`, `IconeApplication.jsx`, `GrilleApplications.jsx`, `TuileApplication.jsx` | modifiés (d2) | dessins et icônes des douze applications ; lien complet selon l'adresse (`/biblio/`), plus selon l'application | — |
| `frontend/src/components/layouts/navigationBibliotheque.test.js` | modifié (d2) | lit le catalogue au lieu de compiler `navigation.jsx` | — |
| `frontend/src/i18n/applications.{fr,en,ar}.js` | modifié | titres et résumés des douze applications (noms d'UIX-14 § 4.8), message de Q4 | — |
| `frontend/src/components/aide/fiches.test.js`, `components/dashboard/lignesDuVolet.test.js` | modifiés (d1) | ils cherchaient les routes dans le texte d'`App.jsx` : ils lisent aussi les listes de `routes/` | — |
| `backend/tests/unit/droitsDuSite.test.js` | créé | chaque droit cité par `droitsPages.js` existe dans la matrice (le site importe des données sans JSX, lisibles par Jest) | ≤ 60 |
| `frontend/tests/parcours/navigationRoles.spec.cjs` | créé | § 8 | ≤ 250 |
| `frontend/tests/parcours/applications.spec.cjs`, `entreRoles.spec.cjs` | modifiés si leurs attentes nomment l'ancien regroupement | | — |
| `docs/plan/modules/ADM-administration.md` | modifié, une ligne | ce qui existe | — |

`backend/services/habilitations/` (équipe 5 aussi) : **aucun changement** prévu (Q3).

## 6. Données et migration

Aucune table, aucune migration, aucune route du serveur. Le site lit `roles` et `droits`, que `/auth/me` rend depuis le lot a.

## 7. Sécurité, isolation et exigences produit

- **Le serveur décide** : chaque route garde son `exigerDroit` (403) et son `exigerPortee` (404). Masquer une tuile n'est pas une protection ; le parcours vérifie aussi qu'une page fermée **ne charge pas ses données** (aucune requête de la page n'est faite derrière le message de Q4).
- **Rien n'est lu dans le jeton** : `user.droits` vient de `/auth/me`, relu à chaque chargement du site ; un droit retiré disparaît au rechargement suivant (et le serveur refuse dès la requête suivante).
- **Observateur** : ses tuiles et pages ne sont que des lectures ; aucune page qui nomme des étudiants ne s'ouvre à lui (étudiants, signalements, appel, mes classes), vérifié par le parcours.
- **Justificatifs** (fichiers parfois médicaux) : inchangés, `justificatifs.traiter` (SCO seul).
- **EP-2** (menu sobre) : le menu passe de 29 entrées à celles d'une application (onze au plus). **EP-16** : trois langues. **EP-19** : poids mesuré (Q8).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M10 | [14-reprendre-et-depasser](../../etude-marche/14-reprendre-et-depasser.md) : menus qui submergent (aSc, EduPage, OpenEduCat, Classter) | appliquée | le menu se limite à l'application ouverte |
| Orientation du 9 déc. (b) | « une interface simple par rôle, comme chez Odoo » | appliquée | une application par rôle, la grille comme porte |
| § 1.14 | [18-regles-interface](../../etude-marche/18-regles-interface.md), divulgation progressive | appliquée | grille, puis application, puis rubrique |

Public servi d'abord : le supérieur. Les noms d'application sont neutres ; le vocabulaire (filière, groupe) suit le profil de l'école comme aujourd'hui.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : la navigation sert le personnel et ceux qui ont un appareil ; l'appel sans appareil de l'élève reste dans l'Espace enseignant | — |
| **B. Connexion lente ou coupée** | aucune requête de plus : la grille et le menu se calculent sur `/auth/me`, déjà chargé ; poids mesuré (Q8) | mesure dans la PR |
| **C. Projecteur ou rien** | sans objet : la projection de l'appel garde son adresse et sa garde (`presences.saisir`) | parcours de l'appel existant |

## 8. Tests

- **Unitaires (Vitest)** : `catalogue.test.js` : chaque rubrique de gestion d'aujourd'hui (UIX-14 § 4.6) est dans une application ; ordre propriétaire d'abord ; un compte à huit rôles retrouve les 29 entrées de l'administration d'aujourd'hui ; un compte de chaque rôle seul ne voit que ses applications. `droits.test.js` : `pageOuverte` pour chaque ligne du § 4.3 (un cas « ouvert », un cas « fermé »). Un test qui échoue si un fichier de `routes/` ou `App.jsx` contient `requiredRole`.
- **Unitaire (Jest, serveur)** : `droitsDuSite.test.js` : chaque droit de `droitsPages.js` est une clé de `DROITS`.
- **Parcours** `navigationRoles.spec.cjs` (Q10) : pour chacun des onze rôles attribuables, un compte fictif (rôles et droits calculés par la matrice, recopiés dans une aide de test) : la grille montre les bonnes tuiles ; l'application principale s'ouvre ; une adresse d'un autre rôle montre le message de Q4 sans requête de données ; axe-core sur la grille et sur le message. Puis le compte `admin` réel du seed : chaque entrée de l'ancien menu est atteinte.
- **Régression** : `applications.spec.cjs`, `applicationsClavier.spec.cjs`, `entreRoles.spec.cjs`, `identiteApplications.spec.cjs` restent verts (attentes mises à jour seulement si elles nomment un ancien thème).
- Lancés **un à la fois** sous le verrou de tests du poste (fiche de la nuit, § 4, point 4).

## 9. Étapes de livraison

Une PR, trois commits relus un par un. Aucun code avant le visa du chef.

1. **Ce plan**, commité seul ; relecture du coordinateur ; visa du chef (Q1 à Q12).
2. **d1, la garde par droit** : `droitsPages.js`, `droits.js`, `PrivateRoute.jsx`, `AccesRefuse.jsx`, `App.jsx` découpé en `routes/*.jsx`. Ce qui change à l'écran : les comptes « personnel » atteignent enfin leurs pages ; le message de Q4. Tests unitaires et Jest.
3. **d2, le catalogue et la navigation** : `catalogue.js`, `navigation/`, `DashboardLayout.jsx`, traductions. Ce qui change : douze tuiles par rôle, le menu de l'application ouverte.
4. **d3, parcours et mesure** : `navigationRoles.spec.cjs`, les parcours existants à jour, le poids avant et après, la ligne du module ADM, la fiche de session.
5. Après le lot d : UIX-14a (Vues d'ensemble dont les blocs existent), puis b et c ; le lot e (seed par rôle, `connecterEn`) remplace les comptes fictifs du parcours par des comptes réels.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Un compte perd une page qu'il avait (l'ancien `admin`) | il a les huit rôles du personnel : le test unitaire « 29 entrées retrouvées » et le parcours du compte `admin` réel |
| La direction perd l'appel (écart du § 4.3) | dit au chef (Q1) ; la matrice le refusait déjà côté serveur : le site ne fait que cesser de montrer une page qui échouait |
| Un droit mal recopié ouvre une page vide ou ferme une page utile | le test Jest « chaque droit existe » ; le parcours par rôle ; le serveur refuse de toute façon |
| Collision avec #269 ou `fix/uix-arrivee-grille` | C1 et C2, ordre fixé par le coordinateur ; ce lot ne touche ni `arrivee.js` ni `components/comptes/` |
| Trop de tuiles pour un compte à huit rôles | ordre propriétaire d'abord ; recherche de la grille (existante) |

**Retour arrière** : aucune donnée ni route ne change ; retirer la PR rend la navigation d'aujourd'hui.

## 11. Hors périmètre

- Les **Vues d'ensemble** et le découpage de l'ancien tableau (UIX-14a, b, c).
- Les **comptes par rôle** du seed, la démo, `premier-admin`, l'aide `connecterEn` (lot e).
- Toute **route du serveur** et la matrice (lots a à c, faits).
- L'**application mobile** (MOB) : elle ne lit que le rôle étudiant aujourd'hui.
- Le **parent** (ADM-05).
- Le sélecteur « Voir en tant que » (UIX-14, Q13), qui vit dans une Vue d'ensemble.
