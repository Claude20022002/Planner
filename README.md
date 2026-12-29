# Planner

**La plateforme de gestion scolaire qui commence par l'emploi du temps.**

Planner génère et tient à jour l'emploi du temps d'une école, et fait vivre chaque séance autour de lui :
- appel par QR code ;
- reports et imprévus ;
- espace de cours et bibliothèque de documents ;
- quiz et jeux pédagogiques ;
- application mobile.

Né pour une école d'ingénieurs, Planner devient un **ERP scolaire modulaire** : un socle commun (comptes, rôles, établissement, journal) sur lequel chaque école active les modules dont elle a besoin.

[![CI](https://github.com/Claude20022002/Planner/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/Claude20022002/Planner/actions/workflows/ci-cd.yml)
![Node.js 22](https://img.shields.io/badge/Node.js-22-339933)
![React 19](https://img.shields.io/badge/React-19-61DAFB)
![Java 21](https://img.shields.io/badge/Java-21-007396)
![MySQL 8.4](https://img.shields.io/badge/MySQL-8.4-4479A1)
![Expo 58](https://img.shields.io/badge/Expo-58-000020)

---

## Sommaire

1. [Vidéo de présentation](#vidéo-de-présentation)
2. [Le projet en bref](#le-projet-en-bref)
3. [Ce que fait Planner aujourd'hui](#ce-que-fait-planner-aujourdhui)
4. [Les modules et le plan](#les-modules-et-le-plan)
5. [Architecture](#architecture)
6. [Organisation du dépôt](#organisation-du-dépôt)
7. [Démarrer en local](#démarrer-en-local)
8. [Tests](#tests)
9. [Travailler sur le projet](#travailler-sur-le-projet)
10. [Pour les agents IA](#pour-les-agents-ia)
11. [Déploiement](#déploiement)
12. [Sécurité](#sécurité)
13. [Documentation](#documentation)

---

## Vidéo de présentation

<!--
  Lecteur intégré : glisser docs/presentation/video/out/presentation_video.mp4 (non versionné)
  dans l'éditeur web de GitHub, puis remplacer le lien de l'image ci-dessous par l'adresse
  https://github.com/user-attachments/assets/... obtenue, et la coller aussi seule sur sa ligne
  (GitHub affiche alors un lecteur).
-->

[![Vidéo de présentation de Planner (1 min 30)](docs/presentation/miniature-video.jpg)](docs/presentation/video/README.md)

*1 min 30 : le désordre d'une rentrée sans outil, puis Planner du point de vue de l'administration, de l'enseignant et de l'étudiant.* Le projet de la vidéo (Remotion, React) est dans [`docs/presentation/video/`](docs/presentation/video/README.md) ; les diaporamas et discours dans [`docs/presentation/`](docs/presentation/).

---

## Le projet en bref

| | |
|---|---|
| **Problème** | Dans une école, l'emploi du temps se fait à la main dans un tableur, change sans cesse, et l'information n'arrive pas : salles en double, enseignants prévenus trop tard, étudiants qui découvrent un report sur WhatsApp. Les outils existants sont datés, lourds à configurer, ou ne savent pas générer. |
| **Réponse** | Un emploi du temps **généré** par un solveur de contraintes et **vérifié à chaque modification**, publié à tous, à jour sur le téléphone. Autour de lui, ce qui fait la séance : appel, supports, quiz, jeux. |
| **Pour qui** | D'abord le **supérieur, jusqu'au bout** (décision du 21 novembre). Ensuite, on descend : la formation professionnelle, le lycée, le collège, puis le primaire et la maternelle. On **conçoit pour toutes les écoles et on construit pour le supérieur** : le modèle de données et le moteur restent « par profil ». |
| **Objectif** | Un produit qui règle ce qu'on reproche aux autres outils : mise en route sans consultant, interface sobre, chaque refus expliqué, rien à saisir deux fois, application rapide, données qui restent à l'école ([exigences EP](docs/plan/README.md), § 6). |
| **Où on en est** (28 décembre 2026) | **Le pilote du supérieur** : une seule école, sur sa propre installation (D-01), avancé par **blocs courts** (décision du 7 décembre). Ouverts : **l'application mobile** (étudiant et enseignant, priorité : les écrans se terminent, l'essai sur un vrai téléphone est commencé), **l'école se configure seule** (rôles et droits, import, modèle du supérieur) et **l'hébergement d'une école seule** ; la planification et son studio avancent par les PR déjà commencées. Plusieurs écoles sur une installation (PLA) attendent la fin du pilote. 234 fonctions au plan : 53 faites, 24 en cours (relevé du 24 décembre). **La vente reste gelée** : aucun prix n'est fixé. |

---

## Ce que fait Planner aujourd'hui

| Rôle | Ce qu'il peut faire |
|---|---|
| **Administration de l'école** | Référentiel (filières, groupes emboîtés, cours et composantes CM, TD, TP, enseignants, étudiants, import CSV), calendrier (fériés selon le pays, ramadan, horaires saisonniers, examens), salles et campus, grilles horaires, **génération automatique** avec son écran d'attente, **studio de planification** (lire la semaine, glisser une séance, appliquer un lot, indicateurs), refus et conflits expliqués, publication, imprévus, réservations, examens et surveillances, suivi du réalisé et visa des séances, panneau de configuration de l'école (identité, couleurs, logo, réglages), comptes, **douze rôles et droits nommés**, années, évaluations et relevés du supérieur (unités d'enseignement, coefficients ou crédits), projets de filière et livrables en équipe, stages et anciens élèves, catalogue de documents, demandes et diplômes vérifiables, tableau de bord, journal de sécurité |
| **Responsable de filière** | Préparer le semestre de ses filières : maquette, groupes, services des enseignants, revue des conflits ; projets de la filière |
| **Enseignant** | Ses séances et son service, disponibilités et vœux, demandes de report, **appel par QR code** projeté, espace de cours de ses classes (supports en sections, dates d'ouverture, lien de visio, sondages, annonces signées), **Studio quiz** (10 types de questions, médias, quiz en direct, génération par l'IA), jeux proposés à ses classes. **Sur le téléphone** : son emploi du temps, ses classes et le direct, les actions de la séance, le fil et les annonces de la classe, ses demandes de documents, sa fiche et son CV, ses supports et les questions de ses classes, les **devoirs avec fichier** (thème, heure limite, règle de retard, copies et notes), ses quiz, son service (disponibilités, vœux, reports), les stages et les projets qu'il encadre |
| **Étudiant** | Prochaine séance, semaine et mois (PDF au format de l'école), notifications des changements, appel en scannant le QR code, supports de cours, Bibliothèque, résultats et relevés, offres de stage, demandes de documents, quiz et jeux (dont un terminal Linux de 66 défis). **Page d'un cours** : le flux, les travaux et devoirs, ce qui reste à faire. **Sur le téléphone** : tout cela, plus la remise d'un devoir ou d'un rendu de projet, l'aperçu des supports et **Mon stage** (conversation et dépôts) |

**Ce qui distingue Planner** :
- **Règles de planification vérifiées à chaque enregistrement** : salle, enseignant et groupe jamais en double (hiérarchie de groupes comprise), capacité, disponibilités, trajets entre campus, heures maximales. Une règle enfreinte renvoie la liste des violations ; l'administration peut forcer avec une justification tracée.
- **Génération automatique** par le solveur, avec deux moteurs au choix (`SOLVER_MOTEUR`) : [Timefold Solver](https://timefold.ai/) par défaut, ou le **noyau**, moteur écrit pour Planner (MOT-14). La semaine type est calculée, puis déployée sur la période en sautant les dates bloquées. Chaque génération est une version que l'on peut réactiver.
- **Connexion unique** : Planner est le fournisseur d'identité. La Bibliothèque (StudyLib), le Quiz (ClassQuiz) et l'application mobile vérifient ses jetons.
- **Entrées contrôlées au serveur** : règle du projet, ce qu'un utilisateur envoie n'est jamais cru sur parole. Un contrôle commun à toutes les routes est planifié ([QUA-21](docs/conception/qualite/qua-21-controle-entrees.md)).
- **Neutre** : aucun nom d'école dans le code (contrôlé par la CI) ; l'identité vient de la base de chaque école.

**En cours** : l'arabe et le sens de lecture de droite à gauche (UIX-03), l'assistant de planification par l'IA (IAG-02, encore sur un client simulé), l'appel sans réseau sur le téléphone (MOB-08). Codés mais éteints : les points à vérifier d'un devoir (COU-17) et les justificatifs d'absence (VSC-03a).

**Ce qui manque encore** pour une école scolaire : élèves sans compte, familles et espace parents, notes et bulletins du scolaire, frais et caisse (plan validé, code après les entretiens de VEN-02), Massar, plusieurs écoles sur une installation. Tout cela est planifié, module par module, aux étapes qui suivent le pilote.

---

## Les modules et le plan

**Le plan est dans [`docs/plan/`](docs/plan/README.md). C'est la seule référence**, depuis le 7 novembre 2026. Le projet est découpé en **31 modules** (découpage du 4 décembre). Chaque fonction a un identifiant (`EDT-09`), un critère de « terminé » et ses dépendances. Le [suivi](docs/plan/suivi.md) donne l'état de chacune ; le [PRD par rôle](docs/plan/prd-par-role.md), ce que chaque rôle peut faire et l'état réel de chaque fonction.

| Groupe | Modules |
|---|---|
| **Socle et technique** | [PLA](docs/plan/modules/PLA-plateforme.md) plateforme multi-écoles · [EXP](docs/plan/modules/EXP-exploitation.md) déploiement, sauvegardes, supervision · [ADM](docs/plan/modules/ADM-administration.md) administration selon les rôles · [UIX](docs/plan/modules/UIX-interface.md) interface, accessibilité, langues · [QUA](docs/plan/modules/QUA-qualite-docs.md) qualité, tests, documentation · [COM](docs/plan/modules/COM-communication.md) communication et notifications |
| **Planification** (module de base) | [EDT](docs/plan/modules/EDT-emploi-du-temps.md) planification : séances, studio, publication, reports, examens · [MOT](docs/plan/modules/MOT-moteur.md) moteur : solveur, catalogue de paramètres, profils · [RES](docs/plan/modules/RES-ressources.md) ressources : sites, salles, équipements, réservations · [SUI](docs/plan/modules/SUI-suivi.md) suivi : appel, présences, visas, heures réalisées |
| **Pédagogie** | [COU](docs/plan/modules/COU-espace-de-cours.md) espace de cours · [BIB](docs/plan/modules/BIB-bibliotheque.md) bibliothèque (StudyLib) · [QUI](docs/plan/modules/QUI-quiz.md) quiz · [JEU](docs/plan/modules/JEU-jeux-pedagogiques.md) jeux pédagogiques · [IAG](docs/plan/modules/IAG-ia.md) IA |
| **Scolarité** | [VSC](docs/plan/modules/VSC-vie-scolaire.md) vie scolaire : élèves, familles, évaluations, bulletins · [INS](docs/plan/modules/INS-admissions.md) admissions · [DOC](docs/plan/modules/DOC-documents-verifiables.md) documents vérifiables · [STA](docs/plan/modules/STA-stages-alternance.md) stages et alternance · [FOR](docs/plan/modules/FOR-formation-continue.md) formation continue · [ETA](docs/plan/modules/ETA-echanges-etat.md) échanges avec l'État (Massar) |
| **Gestion** | [FIN](docs/plan/modules/FIN-finance-ecole.md) frais et caisse · [PAI](docs/plan/modules/PAI-paiements.md) paiements en ligne · [RHP](docs/plan/modules/RHP-personnel-paie.md) personnel et paie · [PIL](docs/plan/modules/PIL-pilotage.md) pilotage · [GRP](docs/plan/modules/GRP-groupes-reseaux.md) groupes d'écoles · [SER](docs/plan/modules/SER-services-annexes.md) services annexes · [STK](docs/plan/modules/STK-stocks-achats.md) stocks (rattaché à RES) |
| **Canaux et produit** | [MOB](docs/plan/modules/MOB-application.md) application mobile · [VIT](docs/plan/modules/VIT-site-vitrine.md) site vitrine · [VEN](docs/plan/modules/VEN-vente-modules.md) registre des modules et vente · [MKT](docs/plan/modules/MKT-marketing.md) marketing |

Les fonctions `QJE-xx` (ancien module « Quiz, jeux et IA ») gardent leur numéro, réparties depuis le 27 novembre entre QUI, JEU et IAG.

**Ordre** ([plan, § 2](docs/plan/README.md) et [feuille de route](docs/plan/feuille-de-route.md)) :
- **le supérieur jusqu'au bout, puis on descend** (21 novembre) : étape 3, le supérieur ; étape 4, la formation professionnelle ; étape 5, le lycée puis le collège ; étape 6, le pack « École privée » ; étape 7, la durée de vie ;
- **le pilote du supérieur, bloc par bloc** (7 décembre) : A. héberger une école seule ; B. l'école se configure seule ; C. la planification et son studio ; D. l'application mobile ; E. les devoirs et les supports de cours. Au plus trois blocs ouverts ; **pour l'ordre du travail, les blocs font foi**.

Le [cahier des charges](docs/cahier-des-charges/README.md) (QUA-18) décrit le produit tel qu'il est construit, module par module, avec la source de chaque chiffre.

---

## Architecture

```mermaid
flowchart LR
    subgraph Clients
        NAV[Navigateur]
        APP[Application mobile<br/>Expo]
    end
    PROXY[Proxy de l'hôte<br/>TLS] --> CADDY[Caddy<br/>aiguillage par nom d'hôte]
    NAV --> PROXY
    APP -->|Bearer| PROXY
    CADDY --> WEB[Site React<br/>nginx]
    WEB -->|/api| API[API Planner<br/>Node.js, Express]
    WEB -->|/biblio| BIB[StudyLib<br/>Laravel]
    CADDY -->|quiz.| QUIZ[ClassQuiz<br/>facultatif]
    CADDY -->|fichiers.| MINIO[(MinIO)]
    API -->|jeton interne| SOLV[Solveur<br/>Java 21, Timefold ou noyau]
    API --> DB[(MySQL 8.4<br/>une base par école)]
    BIB --> DB
    BIB --> REDIS[(Redis)]
    BIB --> MINIO
    BIB --> MEILI[(Meilisearch)]
    QUIZ --> PG[(PostgreSQL)]
```

| Composant | Dossier | Technologies |
|---|---|---|
| API Planner | [`backend/`](backend) | Node.js 22, Express 4, Sequelize 6, MySQL 8.4, migrations Umzug, Jest 30 |
| Site | [`frontend/`](frontend) | React 19, MUI 7, Vite 7, i18next (français, anglais), Playwright |
| Solveur | [`solver/`](solver) | Java 21, Spring Boot 4.1, Timefold Solver 1.35 ; le noyau (MOT-14) en second moteur, choisi par `SOLVER_MOTEUR` |
| Site vitrine | [`vitrine/`](vitrine) | Astro ; rien n'est mis en ligne, construit en local ou par la CI |
| Application mobile | [`mobile/`](mobile) | Expo SDK 58, Expo Router, React Native 0.88 |
| Code partagé | [`shared/`](shared) | Logique des séances, quiz, jeux, couleurs, interrupteurs de fonctions |
| Déploiement | [`deploy/`](deploy), [`docker-compose.yml`](docker-compose.yml) | Docker Compose, Caddy, nginx, scripts de mise en ligne et de sauvegarde |
| Bibliothèque | dépôt voisin `../StudyLib` | Laravel 13, Livewire 4 |
| Quiz (ancien moteur) | dépôt voisin `../ClassQuiz` (fork, branche `hestim`) | Python, Svelte ; éteint par défaut, remplacé par le Studio quiz |

**Principes** (détail dans [`docs/conception/`](docs/conception/README.md)) :
- **Monolithe modulaire.** Quatre services seulement sont séparés : le solveur, la Bibliothèque, le Quiz, la Plateforme.
- **Une base par école** (D-01). L'école se déduit de l'adresse et du jeton, jamais du corps de la requête (D-02). Toute lecture se fait dans le contexte de son école (D-03).
- **Le code garde le sens, l'école nomme** (D-06) : le vocabulaire et les profils viennent de la base.
- **Désactiver plutôt que supprimer** : une fonction pas prête est éteinte par un interrupteur (`shared/fonctions.js` ou un réglage de l'école).

---

## Organisation du dépôt

```text
backend/          API Express : routes → controllers → services (règles métier) → models (Sequelize)
  migrations/     migrations numérotées 0001…, appliquées au démarrage (Umzug)
  services/       règles métier par domaine (planning, generation, moteur, presences, cours, studio, ia…)
  tests/          utils/ (règles métier), middleware/, architecture/, integration/ (MySQL réel)
frontend/         site React : pages/, components/, hooks/, services/ (appels API), i18n/
  tests/parcours/ parcours Playwright de bout en bout
mobile/           application Expo (src/app : écrans, src : client API, quiz, marque)
solver/           service de génération Java (Timefold et noyau)
shared/           code commun au site, à l'application et au serveur
vitrine/          site vitrine du produit (Astro)
bench/            bancs de mesure (studio, durcissement)
deploy/           Caddyfile, nginx, initialisation MySQL, scripts du serveur (deploy/vps/)
scripts/          contrôles et générateurs (verifier-neutre, catalogue du moteur…)
docs/
  plan/           LE PLAN : modules, suivi, décisions, feuille de route, missions des agents
  conception/     conceptions et contrats en vigueur, par module
  cahier-des-charges/  cahier des charges (QUA-18), produit en PDF par generer.ps1
  sessions/       fiches de session, chacune avec son prompt de reprise
  recette/        scénarios de test, essais de restauration et de supervision
  etude-marche/   concurrents, arguments, registre des propositions
  presentation/   vidéo, diaporamas, discours, captures
  archives/       anciens plans et documents périmés
```

---

## Démarrer en local

### Prérequis

- **Node.js 22** et npm.
- **MySQL 8.4**. Le plus simple, dans un conteneur qui crée la base au premier démarrage :
  ```powershell
  docker run -d --name planner_mysql -e MYSQL_ROOT_PASSWORD=motdepasse -e MYSQL_DATABASE=hestim_planner -p 3306:3306 mysql:8.4.13
  ```
  Sur un MySQL déjà installé, créer la base à la main :
  ```sql
  CREATE DATABASE hestim_planner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  ```
- Facultatif : Java 21 et Maven, pour le solveur.
- Facultatif : Docker Desktop, pour les tests d'intégration et les parcours (voir [Tests](#tests)).
- Facultatif sous Windows : Git Bash, pour `npm run dev` (voir plus bas).

### Installation et lancement

Sous Windows, en PowerShell :

```powershell
Copy-Item backend\.env.example backend\.env   # puis renseigner les variables obligatoires (tableau ci-dessous)
npm run install:all                           # dépendances du serveur et du site
npm run migrate                               # schéma (aussi appliqué au démarrage du serveur)
npm run seed                                  # données de démonstration (école fictive, comptes de test)
npm run dev                                   # serveur (nodemon, port 5000) et site (Vite, port 5173)
```

Sous Unix (bash, zsh, Git Bash), les mêmes commandes ; seule la copie change :

```bash
cp backend/.env.example backend/.env
```

Ouvrir <http://localhost:5173>. `npm run dev` et `npm start` passent par [`start.sh`](start.sh) : il crée
le `.env` s'il manque, installe les dépendances absentes, lance le serveur, attend `/health`, joue le
seed, ouvre le site, et journalise dans `backend.log` et `frontend.log`. Sous Windows, `start.bat`
cherche Git Bash et l'exécute ; sans bash, remplacer `npm run dev` par `npm run backend:dev` et
`npm run frontend`, dans deux terminaux.

### Variables obligatoires de `backend/.env`

| Variable | Ce qu'elle règle | Sans elle, en local | Sans elle, en production |
|---|---|---|---|
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | la base créée ci-dessus ; `DB_PASSWORD` est celui donné à MySQL (`motdepasse` dans la commande) | le serveur ne joint pas la base | idem |
| `JWT_SECRET` | secret qui signe les jetons CSRF quand `CSRF_SECRET` est absent | secret temporaire, avec un avertissement | **arrêt du serveur** |
| `CSRF_SECRET` | secret des jetons CSRF, distinct de `JWT_SECRET` | repli sur `JWT_SECRET` | idem |
| `APP_TIMEZONE` | le fuseau de l'école (`Africa/Kinshasa` par exemple), d'où viennent « aujourd'hui » et les heures de séance | UTC, avec un avertissement | **arrêt du serveur** |
| `ALLOWED_ORIGINS` | les origines autorisées (CORS et vérification CSRF) | `http://localhost:5173,http://localhost:3000` | à donner, sinon le site est refusé |
| `FRONTEND_URL` | les liens envoyés par courriel (mot de passe oublié, emploi du temps) | `http://localhost:5173` | à donner, sinon les liens sont faux |

Une valeur aléatoire se fabrique avec :

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Les autres variables sont facultatives : `JWT_PRIVATE_KEY` (clé éphémère sans elle), `SOLVER_URL` et
`SOLVER_TOKEN` (sans elles, pas de génération automatique), `SMTP_*` (sans compte, les courriels sont
écrits dans le journal), `IA_*` (sans clé, la génération de quiz est masquée), `S3_*` (sans clé, la
Bibliothèque répond « pas encore configurée »), `STUDYLIB_API_URL` (par défaut le réseau Docker),
`SUPPORTS_COURS_STOCKAGE` (fichiers des supports de cours : `studylib` par défaut) et
`EXPO_ACCESS_TOKEN` (notifications push). [`backend/.env.example`](backend/.env.example) dit ce que
fait chacune.

Remarques :
- Sans `JWT_PRIVATE_KEY`, le serveur crée une clé éphémère, et les sessions tombent à chaque redémarrage. C'est normal.
- Les comptes de démonstration existent **seulement en local** (`admin@hestim.ma`, puis les autres) et partagent le mot de passe `password123` affiché par le seed. Le seed est refusé en production.

### Commandes utiles

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur et site en rechargement automatique |
| `npm run backend:dev` / `npm run frontend` | Un seul des deux |
| `npm run migrate` | Applique les migrations en attente |
| `npm run seed` | Recharge les données de démonstration |
| `npm run build` | Construit le site pour la production |
| `npm run verifier:neutre` | Vérifie qu'aucun nom d'école n'est écrit en dur |
| `cd backend && npm run premier-admin -- --email …` | Crée le premier administrateur d'une base neuve, sans le jeu de démonstration (EXP-06 ; voir [DEPLOIEMENT.md](DEPLOIEMENT.md)) |
| `cd frontend && npm run demo` | Démonstration locale complète (voir le script) |
| `node scripts/catalogue-moteur-doc.mjs` | Régénère les pages du catalogue du moteur depuis ses JSON |

### Solveur en local

```bash
cd solver && mvn package
SOLVER_TOKEN=un-jeton-aleatoire-de-32-caracteres-au-moins java -jar target/hestim-solver.jar --server.port=8090
```

Dans `backend/.env`, mettre `SOLVER_URL=http://localhost:8090` et le même `SOLVER_TOKEN`. Sans jeton, le solveur refuse tout calcul.

### Application mobile

```powershell
cd mobile
npm install
$env:EXPO_PUBLIC_API_URL="http://192.168.1.10"; npx expo start   # l'adresse du PC, vue du téléphone
```

`EXPO_PUBLIC_API_URL` est l'adresse de la plateforme **vue depuis le téléphone** : `localhost` ne
convient pas. Les écrans, la sécurité et les constructions EAS sont dans
[`mobile/README.md`](mobile/README.md).

### Une installation est bonne quand

1. `http://localhost:5000/health` répond `"healthy"`.
2. <http://localhost:5173> affiche la connexion ; `admin@hestim.ma` et `password123` ouvrent le tableau de bord.
3. `npm run seed` s'est terminé par « Seed terminé avec succès ! » et a affiché les comptes de test.
4. `npm run verifier:neutre` est vert.
5. `npm run build` construit le site sans erreur.

---

## Tests

| Partie | Commande | Contenu |
|---|---|---|
| Serveur, unitaires | `cd backend && npm test` | 171 fichiers ; 2 347 tests réussis : règles métier, catalogue du moteur, droits, utilitaires, horloge de l'école |
| Serveur, intégration | `cd backend && npm run test:integration` | 180 fichiers ; 1 913 tests réussis, sur un vrai MySQL de test reconstruit par les migrations |
| Site, unitaires | `cd frontend && npm run test:unit` | 109 fichiers `node --test` ; 633 tests réussis |
| Parcours | `cd frontend && npm run test:parcours` | 69 fichiers Playwright ; 218 parcours réussis, de bout en bout (site, serveur et base réels), avec des audits d'accessibilité axe-core |
| Application mobile | `cd mobile && npm test` | 233 suites jest-expo ; 1 923 tests réussis |
| Solveur | `cd solver && mvn test` | 23 classes de test : une vérification par contrainte, résolution complète, noyau, sécurité |

**Chiffres relevés le 28 décembre 2026** dans la CI de la PR #739. Un chiffre non mesuré n'est pas écrit. Docker n'est nécessaire que pour l'intégration et les parcours ; les autres tournent sans base.

**Base de test rapide** pour l'intégration. Elle est en mémoire, et il faut la jeter ensuite :

```bash
docker run -d --rm --name planner_mysql_test -e MYSQL_ROOT_PASSWORD=test_root -e MYSQL_DATABASE=hestim_test \
  -p 3307:3306 --tmpfs /var/lib/mysql mysql:8.4.13 \
  --innodb-flush-log-at-trx-commit=0 --skip-log-bin --innodb-doublewrite=0
```

Les valeurs par défaut sont dans [`backend/tests/integration/setupEnv.js`](backend/tests/integration/setupEnv.js) ; un autre port se donne avec `DB_PORT=3312 npm run test:integration`. Sous Git Bash, préfixer `docker` par `MSYS_NO_PATHCONV=1`.

**La CI** ([`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml)) lance tout cela à chaque PR. Sur `main`, elle publie en plus les images. Elle comprend :
- l'audit des dépendances ;
- le lint ;
- le contrôle « école neutre » ;
- le budget de requêtes SQL par route ;
- le démarrage du README sur une base neuve (job `demarrage-readme`) ;
- la recherche de secrets (gitleaks).

À côté : [CodeQL](.github/workflows/codeql.yml), [Dependabot](.github/dependabot.yml) et la [vitrine](.github/workflows/vitrine.yml), construite à chaque PR. `main` est protégée : les contrôles de la CI sont exigés et l'historique est linéaire (fusion en *squash*).

Ne lancez pas les parcours en même temps que la suite d'intégration sur un poste chargé : la CI tranche.

---

## Travailler sur le projet

**Une session = une fonction d'un module, sur sa branche, fusionnée seulement si tout est correct.**

Les règles complètes sont dans [`AGENTS.md`](AGENTS.md), obligatoires pour l'équipe comme pour les agents, et leur raison dans [`organisation.md`](docs/plan/organisation.md).

1. Ouvrir [`docs/plan/suivi.md`](docs/plan/suivi.md) et prendre une fonction **d'un chantier ouvert** (un bloc du pilote), dont les dépendances sont faites.
2. Créer sa branche, nommée par son type puis son identifiant (`feat/`, `fix/`, `etude/`, `refactor/`, `test/`, `doc/`, `chore/`, `mkt/`), dans son propre dossier de travail. On ne travaille jamais à deux dans le même.
   ```powershell
   git fetch origin
   git worktree add "..\travaux-planner\edt-09-studio" -b "feat/edt-09-studio" origin/main
   ```
3. Poser ses questions, puis écrire le **plan de conception** ([modèle](docs/plan/modeles/conception.md), dans `docs/conception/<module>/`) et le faire valider par le chef, ou par le coordinateur pour une fonction S ou M sans migration ni enjeu de sécurité. **Aucun code avant ce « validé ».** Puis coder, avec un test qui fige chaque correctif.
4. Écrire la **fiche de session** (`docs/sessions/AAAA-MM-JJ-<branche>.md`, avec son prompt de reprise). Le chef pousse et ouvre la PR ; le [modèle de PR](.github/pull_request_template.md) affiche la liste « terminé ».
5. Fusionner seulement quand la définition de « terminé » ([plan, § 4](docs/plan/README.md)) est tenue : CI verte, critère de la fonction atteint, tests, migration réservée auprès du coordinateur, documentation à jour.

**Règles de code** :
- un fichier, une responsabilité ;
- environ 300 lignes au plus (200 pour un contrôleur) ;
- la règle métier dans `services/`, jamais dans une page ni un contrôleur ;
- un commentaire de rôle en tête de chaque fichier ;
- les noms en français ;
- `git add <fichiers>`, jamais `git add .`.

**Ton des textes** : « vous », phrases courtes, sans jargon. Une erreur dit ce qui s'est passé et quoi faire. Dans les écrans, on dit « Quiz », « Bibliothèque », « Activités ».

---

## Pour les agents IA

Contexte à charger avant toute tâche, dans cet ordre :

1. **[`AGENTS.md`](AGENTS.md)** : les règles obligatoires de toute session (et [`CLAUDE.md`](CLAUDE.md) pour Claude Code).
2. **Ce README** : produit, architecture, commandes.
3. **[`docs/plan/README.md`](docs/plan/README.md)** : modules, étapes, routine de session, définition de « terminé ». Puis **[`docs/plan/suivi.md`](docs/plan/suivi.md)** : où en est chaque fonction, chantiers ouverts, missions en cours.
4. **La fiche de mission** reçue, s'il y en a une (`docs/plan/missions/<identifiant>.md`) : fonction, branche, dossier et fichiers que l'agent peut écrire.
5. **Le fichier du module** concerné (`docs/plan/modules/<CODE>-*.md`) et sa conception (`docs/conception/<module>/`).
6. **[`docs/plan/decisions.md`](docs/plan/decisions.md)** avant de proposer un choix : il est peut-être déjà tranché.
7. **La dernière fiche de session** de la fonction dans [`docs/sessions/`](docs/sessions/).

Règles qui ne se discutent pas :
- **Le dépôt est public.** Aucune donnée réelle (noms, adresses, mots de passe), aucun secret, **aucune adresse ni aucun accès de serveur** dans un fichier versionné.
- **Seul le chef de projet** pousse, fusionne les PR, lance les commandes sur le serveur, ouvre ou ferme un chantier et tranche une décision. Un agent prépare des commits locaux et des commandes prêtes à copier ; il ne fait jamais `git push`.
- **Le coordinateur**, une session Claude désignée par le chef, répartit le travail entre les agents (Claude, Codex, agent de Cursor), le relit, tient `suivi.md` et tranche ce qui est réversible à l'intérieur d'un module. Une branche de fonction ne modifie pas `suivi.md`.
- **Une fonction par branche**, dans son propre dossier de travail (`..\travaux-planner\<id>`), avec sa propre base de test.
- **Pas de nom d'école dans le code** (`npm run verifier:neutre`).
- **Un test de régression avant d'annoncer** un correctif. Si le poste ne peut pas lancer les parcours, le dire : c'est la CI de la PR qui tranche.
- **Le serveur de production est partagé avec n8n** : ne jamais toucher n8n, ne jamais redémarrer ni mettre à jour Docker, ne jamais lancer `docker-compose.yml` seul (il prend les ports 80 et 443).
- Les anciens plans de [`docs/archives/`](docs/archives/README.md) servent à retrouver l'origine d'une fonction (colonne « ancien nom »), **jamais de consigne**.

---

## Déploiement

Tout tourne en **conteneurs Docker** :
- le serveur, le site, le solveur, Caddy ;
- MySQL ;
- la Bibliothèque (StudyLib, Redis, MinIO, Meilisearch) ;
- le Quiz (ClassQuiz et PostgreSQL), facultatif.

Sur un serveur **partagé** (cas de la production, où tourne aussi n8n) :
- on lance la surcharge [`deploy/vps/docker-compose.vps.yml`](deploy/vps/docker-compose.vps.yml) ;
- notre Caddy n'a **aucun port public** ;
- le proxy de l'hôte termine le TLS et lui transmet les requêtes.

```bash
deploy/vps/generer-env.sh <site> <fichiers> <quiz> <fuseau>   # crée .env.docker (secrets générés ; fuseau obligatoire, M-10)
docker compose -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml --env-file .env.docker up -d
deploy/vps/deployer.sh --essai <commit>                  # mise en ligne d'une version publiée par la CI
deploy/vps/deployer.sh <commit>                          #   (images ghcr.io, version vérifiée par /health)
deploy/vps/deployer.sh --retour                          # retour à la version précédente
```

**Sauvegardes** :
- chaque nuit et toutes les 15 minutes (journaux binaires) ;
- chiffrées avec une **clé publique** (la clé privée n'est jamais sur le serveur) ;
- envoyées sur un stockage verrouillé 30 jours ;
- un essai de restauration chaque mois.

**Supervision** : `/api/supervision/sante` est interrogé par une sonde extérieure ; aucune erreur n'est envoyée hors du serveur.

Le pas à pas, les secrets à préparer et le retour arrière sont dans [`DEPLOIEMENT.md`](DEPLOIEMENT.md). L'installation sur le nouveau serveur suit le module [EXP](docs/plan/modules/EXP-exploitation.md).

---

## Sécurité

- **Sessions** :
  - jeton d'accès RS256 de 15 minutes, en cookie `HttpOnly` et `SameSite=Strict` ;
  - jeton de renouvellement à rotation : un jeton rejoué révoque toute la famille ;
  - clés publiques sur `/api/.well-known/jwks.json`.
- **CSRF** : double soumission signée, liée à la session. L'application mobile s'authentifie par en-tête `Authorization`.
- **Comptes** :
  - pas d'inscription publique ; invitation par l'administration ;
  - changement de mot de passe à la première connexion ;
  - double authentification de l'administration ;
  - désactivation plutôt que suppression.
- **Droits** : par rôle et par périmètre (un responsable n'agit que sur ses filières). Réponse 404 hors de ses classes.
- **Services internes** (solveur, synchronisation) : protégés par des jetons dédiés, comparés en temps constant ; requêtes bornées ; limite d'appels par compte.
- **IA** : elle ne reçoit jamais de données d'élève, et sa sortie est relue par l'enseignant.
- **Secrets** : jamais versionnés. Seuls les modèles `*.example` le sont.
- **Signaler une faille** : en privé, comme le dit [SECURITY.md](SECURITY.md) (accusé de réception sous 7 jours, correctif ou avis sous 90 jours au plus).
- **Ce que Planner envoie hors de son installation** : [docs/envois-sortants.md](docs/envois-sortants.md). Rien ne part chez ses auteurs.

---

## Documentation

| Document | Contenu |
|---|---|
| [AGENTS.md](AGENTS.md) | Les règles obligatoires de toute session, pour l'équipe et les agents |
| [docs/plan/](docs/plan/README.md) | **Le plan** : modules, suivi, décisions, routine de session |
| [docs/plan/feuille-de-route.md](docs/plan/feuille-de-route.md) | Le pilote du supérieur, bloc par bloc |
| [docs/plan/prd-par-role.md](docs/plan/prd-par-role.md) | Ce que chacun des douze rôles peut faire, avec l'état réel |
| [docs/cahier-des-charges/](docs/cahier-des-charges/README.md) | Cahier des charges (QUA-18) : contexte, besoins, architecture, exploitation, recette |
| [docs/conception/](docs/conception/README.md) | Architecture multi-écoles, moteur et catalogue, déploiement, supervision, socle neutre, modèle du scolaire, contrat des jeux |
| [docs/README.md](docs/README.md) | Index complet de la documentation |
| [DEPLOIEMENT.md](DEPLOIEMENT.md) | Production : installation, mise à jour, sauvegardes, supervision, retour arrière |
| [DESIGN.md](DESIGN.md) | Charte et règles d'interface (détail : [regles-interface.md](docs/plan/regles-interface.md), [design-brief.md](docs/plan/design-brief.md)) |
| [PRODUCT.md](PRODUCT.md) | Utilisateurs, contexte, fonctions et principes du produit |
| [docs/etude-marche/](docs/etude-marche/README.md) | Concurrents, problèmes des écoles, arguments |
| [docs/recette/](docs/recette/scenarios-de-test.md) | Scénarios de recette, essais de restauration et de supervision |
| [mobile/README.md](mobile/README.md) | Application mobile |
| [docs/ecole/plan.txt](docs/ecole/plan.txt) | Vision à long terme (ERP modulaire pour l'Afrique) ; ce n'est pas un plan |

---

**Composants libres utilisés** :
- Timefold Solver (Apache 2.0) ;
- React, MUI, Express, Sequelize, Expo, Laravel ;
- Terminal Quest (MIT), pour les défis du terminal Linux ;
- ClassQuiz (MPL 2.0, voir le [FORK.md](https://github.com/Claude20022002/ClassQuiz/blob/hestim/FORK.md)).

Licence du projet : tous droits réservés, voir [LICENSE](LICENSE).
