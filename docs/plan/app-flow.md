# Planner : écrans et enchaînements (app flow)

| | |
|---|---|
| Fonction | QUA-16b ([plan validé le 11 déc.](../conception/qualite/qua-16-prd-app-flow.md)) |
| Relevé sur | `origin/main` à `b0bf708a` (11 déc. 2026) |
| Avec | [PRD par rôle](prd-par-role.md) : ce que chaque rôle peut faire ; ici, par où il passe |

Ce document montre **les écrans tels qu'ils sont sur `main`** : le site (`frontend/`) et l'application (`mobile/`). Les écrans prévus mais non codés (menu par application d'UIX-14, lot d d'ADM-01, versions A, B et C de l'application) sont cités, pas dessinés (§ 7).

Lecture : un rectangle est un écran, avec son chemin ; un losange est une décision ; une flèche pleine, un geste de l'utilisateur ; une flèche pointillée, un renvoi automatique.

## 1. Entrer sur le site

Le site sert une école par installation (D-01) : il n'y a **pas de choix de l'école** à l'entrée. Le rôle vient du compte ; l'écran de connexion ne le demande pas (`frontend/src/pages/Connexion.jsx:48` à `:52`).

```mermaid
flowchart TD
    A["/connexion<br/>adresse et mot de passe"] --> B{"Double authentification<br/>activée ?"}
    B -- oui --> C["Code à six chiffres<br/>ou code de secours"]
    B -- non --> D{"Lien d'origine ?<br/>(QR de l'appel…)"}
    C --> D
    D -- oui --> E["Page demandée"]
    D -- non --> F["/applications<br/>grille des applications"]
    E -.-> G{"Mot de passe<br/>provisoire ?"}
    F -.-> G
    G -- oui --> H["/changer-mot-de-passe"]
    G -- non --> I{"Personnel sans double<br/>authentification ?"}
    I -- oui --> J["/securite<br/>configurer d'abord"]
    I -- non --> K["L'écran"]
    A --> L["Mot de passe oublié"] --> M["Réinitialisation<br/>(lien par courriel)"] --> A
```

Sources : `pages/Connexion.jsx:48` à `:52` (destination) ; `components/common/PrivateRoute.jsx:34` (retour à la connexion avec `next`), `:39` (mot de passe provisoire), `:44` (double authentification à configurer), `:50` (page refusée : retour au tableau du rôle) ; `routes/motDePasse.jsx:23` à `:25`.

Pages publiques, sans compte : la fiche partagée d'une offre de stage (`/offres-stage/p/:jeton`), la vérification d'un document (`/verifier-document`), le suivi d'un stage par le tuteur (`/suivi-stage/p/:jeton`) (`App.jsx:169` à `:179`).

## 2. Le site, par profil

Le menu est construit par `navigationFor` (`frontend/src/components/layouts/navigation.jsx`) selon `user.role`. Sur `main`, il y a **quatre parcours** : administration, responsable de filière, enseignant, étudiant. La grille `/applications` montre les mêmes entrées en tuiles (`pages/Applications.jsx`).

### 2.1. Administration (compte `admin`)

Ce compte porte les huit rôles du personnel (PRD, § 1). Menu de `navigation.jsx:54` à `:113`.

```mermaid
flowchart LR
    T["/dashboard/admin<br/>tableau de bord"] --- AN["/annonces"]
    T --- ST["/offres-stage · /conventions-stage"]
    subgraph PL["Planification"]
        PR["/gestion/preparation"]
        ED["/gestion/emplois-du-temps<br/>→ /gestion/affectations<br/>→ /emploi-du-temps/mensuel"]
        RE["/gestion/demandes-report"]
        CO["/gestion/conflits"]
        GE["/gestion/generation-automatique"]
        IM["/gestion/imprevus"]
        RV["/reservations"]
        EX["/gestion/examens"]
        SU["/gestion/suivi"]
        SI["/gestion/signalements-presence"]
        SA["/statistiques"]
    end
    subgraph AC["Scolarité"]
        FI["/gestion/filieres"] --- GR["/gestion/groupes"] --- CU["/gestion/cours"] --- EN["/gestion/enseignements"]
    end
    subgraph PE["Personnes"]
        UT["/gestion/utilisateurs"] --- JO["/gestion/journal-securite"] --- ES["/gestion/enseignants"] --- ET["/gestion/etudiants"]
    end
    subgraph EC["Établissement"]
        CA["/gestion/calendrier"] --- CP["/gestion/campus"] --- SL["/gestion/salles"] --- CR["/gestion/creneaux"] --- CF["/gestion/configuration"] --- ID["/gestion/identite"]
    end
    T --> PL
    T --> AC
    T --> PE
    T --> EC
    GE -.->|"refus expliqués"| CO
    ED -->|"séance"| AP["/appel/:id<br/>→ /appel/:id/projection"]
```

« Mes surveillances » (`/mes-examens`) n'apparaît pas : `SURVEILLANCES_ACTIVES` vaut `false` (`navigation.jsx:77`, `shared/fonctions.js`). La Bibliothèque n'a pas d'entrée dans ce menu.

### 2.2. Responsable de filière (compte `enseignant` avec une filière)

Il a le menu de l'enseignant (§ 2.3), plus une section « Préparation » (`navigation.jsx:141` à `:153`) et les stages de sa filière (`:123`).

```mermaid
flowchart LR
    T["/dashboard/enseignant"] --> M["Menu de l'enseignant (§ 2.3)"]
    T --> P["Préparation"]
    P --> PR["/gestion/preparation"]
    P --> CU["/gestion/cours"]
    P --> GR["/gestion/groupes"]
    P --> EN["/gestion/enseignements"]
    P --> SU["/gestion/suivi"]
    P --> MO["/emploi-du-temps/mensuel<br/>envoi du mois"]
    T --> ST["/offres-stage · /conventions-stage"]
    T --> AN["/annonces<br/>même si l'envoi des enseignants est fermé"]
```

Ces pages admettent le responsable par `allowResponsable` (`App.jsx:206`, `:216`, `:256`, `:494`, `:499`) ; le serveur limite aux filières du compte.

### 2.3. Enseignant

```mermaid
flowchart LR
    T["/dashboard/enseignant"] --> E["/emploi-du-temps/enseignant"]
    T --> C["/mes-classes"]
    C --> CL["/mes-classes/:cours/:groupe<br/>supports, sondages, questions, vus"]
    T --> Q["/studio-quiz"]
    Q --> QE["/studio-quiz/:id<br/>éditeur"]
    Q --> QD["/studio-quiz/direct/:id<br/>projection en direct"]
    Q --> QR["/studio-quiz/passations/:id<br/>résultats"]
    T --> S["/mes-services"]
    S --> D["/disponibilites"]
    S --> R["/demandes-report"]
    T --> J["/jeux"]
    J --> JS["/jeux/sessions/:id<br/>partie de la classe"]
    T --> B["/biblio/documents<br/>StudyLib, autre application"]
    T --> A["/annonces<br/>si l'envoi est ouvert"]
    E -->|"séance"| AP["/appel/:id"]
    AP --> PJ["/appel/:id/projection<br/>QR projeté"]
    T --> MA["/mes-affectations"]
```

Sources : `navigation.jsx:114` à `:154` ; `App.jsx:280`, `:297`, `:373` à `:445` ; `routes/jeux.jsx:26` ; `routes/projection.jsx:22`. Le lien `/biblio/…` quitte le site pour StudyLib, sur la même origine (`components/layouts/DashboardLayout.jsx:95`).

### 2.4. Étudiant

```mermaid
flowchart LR
    T["/dashboard/etudiant"] --> E["/emploi-du-temps/etudiant"]
    T --> X["/mes-examens<br/>convocation"]
    T --> C["/mes-cours"]
    C --> CL["/mes-cours/:cours/:groupe"]
    T --> Q["/quiz"]
    Q --> QC["/quiz/code/:code"]
    Q --> QT["/quiz/tentative/:id"]
    Q --> QD["/quiz/direct/:id"]
    T --> B["/biblio/documents<br/>StudyLib"]
    T --> AN["/annonces"]
    T --> CA["Carrière"]
    CA --> OS["/offres-stage"]
    CA --> CV["/conventions-stage"]
    CA --> AV["/avis-stage"]
    CA --> IP["/idees-projet"]
    CA --> AA["/anciens → /anciens/ma-fiche"]
    QR(("QR de l'appel")) --> P["/presence"]
```

Sources : `navigation.jsx:156` à `:184` ; `App.jsx:285`, `:304`, `:319` à `:344`, `:384` à `:462`, `:484`. Sur un téléphone, le site montre des onglets en bas : Tableau, Semaine, (Mes classes pour l'enseignant), Alertes, Compte (`navigation.jsx:186` à `:198`).

### 2.5. Les douze rôles, demain

Aucun menu n'est encore fait pour les rôles 1 à 12. Après le lot d d'ADM-01, chaque rôle verra les applications d'ADM-01, § 4.5. Le tableau dit quel parcours d'aujourd'hui en tient lieu. **Prévu**, rien n'est codé.

| Rôle | Aujourd'hui, sur `main` | Prévu (ADM-01, § 4.5) |
|---|---|---|
| 1 SYS, 2 DIR, 3 SCO, 6 SAL, 7 CPT, 12 VIE | § 2.1, tout le menu de l'administration | chacun son application : Administration système, Direction, Scolarité, Salles, Comptabilité, Vie scolaire |
| 4 PED | § 2.1 (compte `admin`) ou § 2.2 (responsable de filière) | Pédagogie |
| 9 PLN | idem | Planification |
| 5 ENS | § 2.3 | Espace enseignant |
| 8 ETU | § 2.4 | Portail étudiant |
| 10 INT | aucun (rôle non attribuable) | Espace enseignant, avec ses droits |
| 11 OBS | aucun (rôle non attribuable) | Observation |

Le menu par application, « façon Odoo » (décision du 9 déc.), relève d'UIX-14, dont le plan attend le chef (`suivi.md`, ligne UIX-14). Le plan du mobile garde l'accueil façon Odoo pour le site seulement ([mob-finir-application.md](../conception/application/mob-finir-application.md), réponse 3).

## 3. Entrer dans l'application

L'application sert toutes les installations : on donne d'abord l'adresse de son école (MOB-07). Elle **refuse tout compte qui n'est pas étudiant**.

```mermaid
flowchart TD
    O["Ouverture"] --> I{"Adresse de l'école<br/>connue ?"}
    I -- non --> IN["/installation<br/>saisie, vérification,<br/>logo et nom de l'école"]
    IN --> CX
    I -- oui --> CX["/connexion"]
    CX --> R{"Compte étudiant ?"}
    R -- non --> RF["Refus : message<br/>app.connexion.erreurRole"]
    RF --> CX
    R -- oui --> P{"Mot de passe<br/>provisoire ?"}
    P -- oui --> CH["/changer-mot-de-passe"]
    CH --> TB
    P -- non --> TB["Onglets (§ 4)"]
    CX --> OU["/mot-de-passe-oublie"] --> RE["/reinitialiser-mot-de-passe"] --> CX
```

Sources : `mobile/src/app/(onglets)/_layout.jsx:48` et `:50` ; `app/connexion.jsx:32` à `:34`, `:136` ; `app/installation.jsx` (rôle de l'écran, ligne 1) ; `auth/AuthContext.jsx:49` (refus du rôle) ; `app/mot-de-passe-oublie.jsx:46`. Pas de double authentification : elle est fermée pour l'étudiant (ADM-01, § 4.1).

## 4. L'application, une fois entré

Cinq onglets ; le troisième n'est pas un écran, il pose le scanner par-dessus (`(onglets)/_layout.jsx:86` à `:98`, `(onglets)/scan.jsx`).

```mermaid
flowchart LR
    subgraph ON["Onglets"]
        TB["Tableau<br/>(onglets)/index"]
        SE["Semaine<br/>(onglets)/semaine"]
        SC["Scanner"]
        BI["Bibliothèque<br/>(onglets)/bibliotheque"]
        CO["Compte<br/>(onglets)/compte"]
    end
    TB --> AL["/alertes"]
    TB -->|"supports de la séance"| CL
    SC --> SN["/scanner"]
    SN -->|"QR de l'appel"| OK["présence notée"]
    SN -->|"QR d'un jeu"| JX["/partie/:id · /jeu-direct/:id<br/>/quiz-direct/:id"]
    SN -->|"téléphone non reconnu"| TE["/telephone"]
    BI --> CL["/cours/:classe"]
    BI --> MO["/module/:code"]
    BI --> DO["/document/:id"]
    BI --> SO["/stage/offres → /stage/offres/:id"]
    BI --> SP["/stage/partager"]
    CO --> TE
    AL --> AN["/annonce/:id"]
    JE["/jeux<br/>Activités"] --> TL["/terminal"]
    JE --> SM["/simulation"]
    JE --> DV["/devoir/:id"]
    JE --> RS["/resultats/:id"]
    AL --> JE
```

Sources : `(onglets)/index.jsx:103`, `:123`, `:153` ; `(onglets)/bibliotheque.jsx:143`, `:162`, `:222`, `:234` ; `bibliotheque/CarteOffresStage.jsx:19` ; `(onglets)/compte.jsx:92` ; `scanner.jsx:73`, `:83`, `:148` ; `jeux.jsx:22`, `:154`, `:175`.

**Les Activités (`/jeux`) n'ont pas d'entrée dans les onglets** : aucun `router.push('/jeux')` sur `main`. On y arrive par une alerte (`alertes/liens.js:13`), ou en revenant d'une partie (`partie/[id].jsx:58`, `simulation.jsx:21`). Question 2, § 8.

Le lecteur natif des quiz (`app/quiz.jsx`) reste dans le code, éteint : une partie de quiz s'ouvre dans une vue navigateur (`QUIZ_DANS_L_APPLICATION` à `false`, `shared/fonctions.js`).

## 5. Les liens des alertes

Une alerte porte un lien. Le site l'ouvre tel quel (`pages/Notifications.jsx:87`). L'application le traduit en écran, et n'ouvre que des écrans internes ; tout autre lien mène à la liste des alertes (`mobile/src/alertes/liens.js:20` à `:33`). Une notification push touchée suit la même règle (`mobile/src/app/_layout.jsx:56`).

| Lien envoyé par le serveur | Site | Application |
|---|---|---|
| `/emploi-du-temps…?date=AAAA-MM-JJ` (report) | la page | `/semaine?date=…` |
| `/emploi-du-temps…` | la page | `/semaine` |
| `/annonces/<id>` | la page | `/annonce/<id>` |
| `/mes-cours/<cours>/<groupe>` (nouveau sondage) | la page | `/cours/<cours>-<groupe>` |
| `/jeux?partie=<id>` ; `/jeux?resultats=<id>` | la page | `/partie/<id>` ; `/resultats/<id>` |
| `/`, `/semaine`, `/alertes`, `/jeux` | la page | le même écran |
| tout autre lien | la page | `/alertes` |

## 6. États vides, d'erreur et hors ligne

| Où | Vide | Erreur | Hors ligne | Source |
|---|---|---|---|---|
| Site, toute page | composant `EmptyState` (20 pages l'emploient) | `ErrorBoundary` autour de toutes les routes ; page inconnue : `NotFound` | rien de général : le site suppose le réseau | `components/common/EmptyState.jsx`, `ErrorBoundary.jsx` ; `App.jsx:521` |
| Site, chargement | squelette « Chargement… » | — | — | `App.jsx` (`PageSkeleton`, `CalendarPage`) |
| Site, appel sans réseau (enseignant) | — | — | préparation de la séance, saisie gardée dans le navigateur, envoi au retour du réseau (MOB-08, pilote web) | `components/appel/useAppelsLocaux.js` |
| Site, épreuve d'un quiz | — | — | bandeau de l'épreuve hors ligne | `components/studio/joueur/BarreEpreuve.jsx` |
| Application, tout écran | `Message` (« vide, erreur, hors ligne ») | `Message` | idem | `mobile/src/board/Ecran.jsx:28` |
| Application, Semaine | « aucune séance » | erreur s'il n'y a ni réseau ni copie | la copie gardée, avec **l'heure de mise à jour** ; 28 jours préchargés à l'ouverture et au retour au premier plan | `(onglets)/semaine.jsx:39`, `:145`, `:162` ; `semaine/prechargement.js` ; `(onglets)/_layout.jsx:39`, `:41` |
| Application, document | — | — | poids affiché, confirmation au-dessus d'un seuil ou sur données mobiles (N3), document déjà téléchargé relu sans réseau | `app/document/[id].jsx` (import de `SEUIL_CONFIRMATION_OCTETS`, `surDonneesMobiles`, `dejaTelecharge`) |
| Application, déconnexion | — | — | la copie locale est effacée | `auth/AuthContext.jsx` (`viderCache`) ; `semaine/prechargement.js` |

**Écrans à projeter ou à imprimer** (EP-18, contexte C) : le QR de l'appel projeté (`/appel/:id/projection`), le quiz en direct projeté (`/studio-quiz/direct/:id`), l'emploi du temps du mois en PDF (`/emploi-du-temps/mensuel`), la convocation à un examen (`/mes-examens`).

## 7. Ce qui n'est pas dessiné ici

**Les versions A, B et C de l'application** (test A/B/C, [plan validé le 9 déc.](../conception/application/mob-finir-application.md)). Aucune n'est sur `main` ; la version retenue y viendra seule.

- **Version A** (Whissy) : PR #471, brouillon. Son plan est `docs/conception/application/mob-version-a.md` sur sa branche ; elle ajoute du code et des tests (`mobile/__tests__/a/`).
- **Version B** (Alexis) : le plan du rôle enseignant, PR #450 (`docs/conception/application/mob-02-enseignant.md`), sans code.
- **Version C** (le chef) : PR #457, brouillon. Elle change les onglets (« Études » et « Ressources » à la place de « Bibliothèque » et « Compte ») et ajoute, entre autres, les demandes de documents (`documents/demander`), les absences (`etudes/absences`), le calendrier et les examens de l'étudiant (52 fichiers de `mobile/src/app` touchés).

**Le menu par application du site** (UIX-14) et les menus des douze rôles (lot d d'ADM-01) : § 2.5.

## 8. Écarts et questions

| N° | Constat | Proposition |
|---|---|---|
| 1 | La Bibliothèque du site est StudyLib (`/biblio/documents`, une autre application), alors que l'API de Planner (BIB-06) est sur `main` et que l'administration n'a pas d'entrée « Bibliothèque » | Rien à changer avant BIB-09 (écrans web, à faire) ; le dire dans le PRD, ce qui est fait |
| 2 | Sur l'application, les Activités (`/jeux`) n'ont aucune entrée dans les onglets : on n'y arrive que par une alerte, un QR ou le retour d'une partie | Question au chef : est-ce voulu (les jeux se lancent par la classe) ? Proposition : oui, et la version retenue du test A/B/C le tranche |
| 3 | L'enseignant n'a pas l'application (refus du rôle) | Déjà au plan : MOB-02, bloc D, lot 1 |
| 4 | Le site ne dit rien hors ligne, sauf l'appel et l'épreuve | Rien à faire pour le pilote : EP-18 demande le hors ligne pour l'emploi du temps sur le téléphone (EP-3), tenu par MOB-06 |
