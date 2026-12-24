# Architecture

## Vue d'ensemble

Une installation de Planner est un ensemble de **conteneurs Docker** sur un serveur, derrière un relais HTTPS. Le schéma suivant est tiré de `docker-compose.yml` (`docs/architecture/vue-d-ensemble/`, 11 nov. 2026) ; les noms StudyLib et ClassQuiz sont des noms techniques, les écrans disent « Bibliothèque » et « Quiz ».

![Figure 8.1 — Vue d'ensemble d'une installation (conteneurs, flux, services extérieurs, sauvegarde).](../architecture/vue-d-ensemble/vue-d-ensemble.png){width=100%}

| Bloc | Conteneurs | Rôle |
|---|---|---|
| Entrée | relais Caddy | HTTPS et aiguillage vers le site, les fichiers et le quiz |
| Planner | site (React, MUI, nginx), API (Node.js, Express, Sequelize), solveur (Timefold, Java 21), MySQL 8.4 | seule l'API appelle le solveur ; nginx renvoie `/api` à l'API et `/biblio` à la Bibliothèque |
| Bibliothèque | application Laravel (PHP 8.3), file et planificateur, MinIO, Meilisearch | sa base est dans le même MySQL que Planner |
| Quiz | site SvelteKit, API et tâches FastAPI, PostgreSQL 16, Meilisearch | joint par sa propre adresse et par `/socket.io` |
| Partagé | Redis | sessions, cache et files de la Bibliothèque et du Quiz |
| Hors du serveur | notifications (Expo), fournisseur d'IA, serveur de courriel, stockage distant des sauvegardes | listés dans `docs/envois-sortants.md` |

Le schéma date de novembre : la sortie du Quiz externe (module QUI) et la reconstruction de la Bibliothèque (voie B) le feront évoluer. Il se refait quand `docker-compose.yml` change.

## Composants applicatifs

*Figure 8.2 — Les couches de Planner et leurs canaux.*

```mermaid
flowchart LR
    subgraph Clients
        W["Site web<br/>React 19, MUI 7"]
        M["Application mobile<br/>Expo, React Native"]
        V["Site vitrine<br/>Astro"]
    end
    subgraph Serveur["API Planner (Node.js, Express)"]
        R["Routes et contrôleurs<br/>(lisent et répondent)"]
        S["Services<br/>(règles métier)"]
        MO["Modèles Sequelize<br/>(seul accès à la base)"]
    end
    SO["Solveur<br/>(Java, Timefold et noyau)"]
    DB[("MySQL 8.4<br/>une base par école")]
    W --> R
    M --> R
    V -. "contact" .-> R
    R --> S --> MO --> DB
    S --> SO
```

Règles de structure (`docs/plan/README.md`, § 5) : la page assemble, le hook charge, le contrôleur lit et répond, **la règle métier vit dans `services/`** ; seule la couche `models/` importe la connexion à la base (règle de lint R-2). Une table a un seul module propriétaire.

## Déploiement

*Figure 8.3 — Déploiement sur le serveur de référence.*

```mermaid
flowchart TB
    U["Navigateurs et téléphones"] -->|HTTPS 443| T["Relais d'entrée du serveur"]
    subgraph SRV["Serveur de référence"]
        T --> C["Caddy, sans port public"]
        C --> F["Site"]
        C --> A["API"]
        C --> L["Bibliothèque"]
        C --> Q["Quiz"]
        A --> SV["Solveur<br/>1,5 cœur, 640 Mio"]
        A --> D[("MySQL")]
        L --> D
        Q --> P[("PostgreSQL")]
        N["Services voisins déjà présents<br/>(automatisation, base, recherche vectorielle)"]
    end
    SRV -->|"sauvegarde chiffrée GPG, rclone"| ST[("Stockage distant")]
```

Le serveur de référence partage sa machine avec des services voisins qui ne sont pas à Planner ; son relais d'entrée tient déjà les ports 80 et 443, donc le relais de Planner reste sans port public et se branche derrière lui (`docs/recette/serveur-2026-11.md`).

## Séquences

*Figure 8.4 — Connexion et contrôle des droits.*

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant S as Site ou application
    participant A as API
    participant B as Base de l'école
    U->>S: identifiant et mot de passe
    S->>A: POST connexion
    A->>B: compte, rôles et portées
    B-->>A: compte relu en base
    A-->>S: jeton signé (et second facteur si activé)
    S->>A: requête avec jeton
    A->>A: école du jeton, rôle, portée
    alt hors de sa portée
        A-->>S: 404 (la ressource n'existe pas pour lui)
    else dans sa portée
        A->>B: lecture ou écriture
        A-->>S: réponse
    end
```

*Figure 8.5 — Génération d'un emploi du temps par le solveur.*

```mermaid
sequenceDiagram
    participant P as Responsable de planification
    participant A as API
    participant V as Validation avant calcul
    participant SO as Solveur
    participant B as Base
    P->>A: demande de génération
    A->>V: données, règles, profil de l'école
    V-->>A: refus expliqué (règle, groupe, solution) ou accord
    A->>SO: problème (séances, salles, enseignants)
    loop jusqu'au budget de temps ou à la solution
        SO->>SO: améliore, compte les conflits
    end
    SO-->>A: placements et fautes restantes
    A->>B: affectations en brouillon
    P->>A: ajuste, puis publie
    A->>B: publication
```

Le service du solveur accepte deux moteurs derrière les mêmes routes : Timefold (défaut) et le noyau autonome, choisis par le réglage `SOLVER_MOTEUR` (MOT-14).

*Figure 8.6 — Envoi d'une notification.*

```mermaid
sequenceDiagram
    participant M as Module (report, absence, annonce)
    participant C as Service d'envoi commun
    participant R as Règles (silence, résumé)
    participant X as Canal (push, courriel)
    M->>C: événement et destinataires
    C->>R: plage de silence, résumé du jour
    alt silence ou résumé
        R-->>C: différer ou regrouper
    else envoi immédiat
        C->>X: message (texte générique par défaut)
        X-->>C: accusé
    end
    C->>C: journal des envois
```

Un module qui prévient quelqu'un passe par le service d'envoi commun (COM) ; il n'écrit pas ses propres envois. Le service d'envoi commun complet est une fonction de l'étape 6 : ce séquencement est le contrat visé, les notifications actuelles passent par les services de notification existants.

## Données

Un schéma MySQL par école. La migration se fait par numéro (`backend/migrations/`), un test refuse deux fichiers au même numéro, et chaque migration suit « étendre puis contracter » pour qu'un retour arrière d'image reste possible.

*Figure 8.7 — Isolation par école.*

```mermaid
flowchart LR
    R1["Requête de l'école A"] --> X["Contexte d'école<br/>(AsyncLocalStorage)"]
    R2["Requête de l'école B"] --> X
    X --> DA[("Base A")]
    X --> DB2[("Base B")]
```

## Studio de planification et assistant (état au 24 déc. 2026)

**Studio.** Le serveur évalue chaque placement avec **un seul module de verdict**, partagé par le site, le studio et la génération : toutes les règles de `validerAffectation` y sont passées (#589, #599). Le studio lit la semaine d'un groupe, d'un enseignant ou d'une salle (E2), garde les changements dans un **lot** côté navigateur, puis les envoie ensemble par « Appliquer » (E3a pour le serveur, E3b pour les écrans). Le serveur rejoue le verdict de chaque carte. Il répond 422 quand une règle bloque, et 409 quand une séance a changé ailleurs entre-temps. Le droit de forcer est réservé à la portée de l'école (`planning.forcer`). E2 et E3 sont en PR au 24 déc.

**Assistant de planification (IAG-02).** L'étape 1 est fusionnée (#590, 22 déc.) : le **contrat des données**, avec un client simulé. Le modèle sert seulement d'interprète. Il ne peut rendre que des intentions d'une **liste fermée** (indisponibilité d'un enseignant, effectif d'un groupe, déplacer, changer de salle ou d'enseignant, reporter, expliquer, disponibilités utiles, signaler, question). Ce qu'il propose entre dans le lot du studio et ne s'écrit qu'à « Appliquer ». Les noms sont remplacés par des jetons (`ENS-1`, `GRP-1`, `FIL-1`) avant tout envoi, et un détecteur bloque l'envoi d'un nom d'étudiant. Aucun fournisseur réel n'est branché : il attend QJE-07, et l'interrupteur par école attend QJE-16.

*Figure 8.8 — Une demande à l'assistant, de la phrase au lot du studio (cible d'IAG-02 ; seule l'étape 1 est faite).*

```mermaid
sequenceDiagram
    participant P as Planificateur
    participant S as Studio (site)
    participant A as API Planner
    participant M as Modèle d'IA
    P->>S: « M. X est absent jeudi matin »
    S->>A: demande (texte)
    A->>A: pseudonymiser (noms → ENS-1, GRP-1)
    A->>M: texte pseudonymisé et jetons
    M-->>A: intentions de la liste fermée
    A->>A: lire les intentions, rejouer le verdict
    A-->>S: cartes proposées (jetons remplacés)
    S->>S: cartes dans le lot, signalées
    P->>S: garder, ajuster ou retirer
    P->>S: Appliquer
    S->>A: lot (verdict rejoué, 422 ou 409 possibles)
```
