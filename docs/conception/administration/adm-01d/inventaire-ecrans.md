# ADM-01 lot d · Inventaire des écrans par rôle : aujourd'hui, après le lot d, ce qui manque

Annexe du [plan du lot d](../adm-01d-navigation.md). Écrite par l'équipe 5 de la nuit du 24 déc. (Claude Code, Opus 5.5), partagée avec l'équipe 7 (UIX-14).

**Ce que ce document ajoute.** L'[annexe des tâches d'UIX-14](../../interface/uix-14/taches-par-role.md) (visée le 20 déc., sur `main` depuis #577) dit, pour chaque rôle, ses tâches et l'outil de chacune. Elle ne dit pas **si le rôle atteint cet outil**. Ici : écran par écran, ce que le site montre à chaque rôle seul **aujourd'hui** (lu dans le code), ce qu'il montrera **après le lot d** (calculé depuis la matrice du serveur), et, pour la tâche la plus fréquente de chaque rôle, le chemin et ce qui manque.

**Sources**, sur `main` à `9a646b43` : `frontend/src/components/layouts/navigation.jsx` (menus), `App.jsx` et `routes/*.jsx` (gardes), `backend/services/habilitations/matrice.js` (droits), `roles.js` (valeur de compatibilité). La table « après » est calculée par un script qui lit la matrice, pas recopiée à la main ; elle suit la table page → droit du [plan](../adm-01d-navigation.md), § 4.3, **en attente du visa du chef**.

Sigles d'ADM-01 § 4.1. « Seul » : le compte n'a que ce rôle. ✓ : la page s'ouvre ; — : message « pas d'accès » (Q4 du plan). Le serveur décide de toute façon (403, 404 hors portée).

## 1. Aujourd'hui : le site lit l'ancienne valeur `role`

| Rôle seul | Valeur `role` | Menu montré | Ce qu'il atteint vraiment |
|---|---|---|---|
| SYS | `admin` | les **29** entrées de l'administration (30 avec les surveillances) | ses pages (utilisateurs, journal, identité, signatures, statistiques d'usage, liens de l'école) et les pages « connecté » ; **les autres échouent** (403 sur les données) |
| DIR, SCO, SAL, CPT, PLN, VIE, OBS | `personnel` | **le menu de l'étudiant** (emploi du temps, mes examens, mes cours, quiz, Carrière) | **rien** de son métier : chaque page de gestion est gardée `admin` et le renvoie à la grille ; les pages de l'étudiant aussi (gardées `etudiant`) |
| PED (non enseignant) | `personnel` | le menu de l'étudiant | rien (la section « Préparation » exige `role === 'enseignant'` et une ligne dans `ResponsablesFilieres`) |
| PED + ENS (ancien responsable de filière) | `enseignant` | menu de l'enseignant et section « Préparation » | préparation, cours, groupes, enseignements, suivi, mensuel ; pas les filières, les enseignants, les étudiants, ni les corrections d'appel |
| ENS | `enseignant` | menu de l'enseignant | tout son menu |
| INT | `personnel` | le menu de l'étudiant | **rien** : ni son emploi du temps, ni l'appel, ni ses quiz (gardés `enseignant`) |
| ETU | `etudiant` | menu de l'étudiant | tout son menu |
| Compte `admin` repris (huit rôles) | `admin` | les 29 entrées | toutes |

**Constat** : aujourd'hui, **seuls l'enseignant, l'étudiant et le compte `admin` repris** peuvent travailler dans le site. Les neuf autres rôles attribuables, donnés seuls, sont bloqués, alors que le serveur leur ouvre leurs routes depuis les lots a à c. C'est ce que le lot d corrige.

## 2. Après le lot d : page × rôle seul

Calculé depuis `matrice.js`. Les rôles à portée (PED, PLN, OBS) changent selon leur portée : deux tables.

### 2.1. Portée « école » (PED, PLN, OBS)

| Page | SYS | DIR | SCO | PED | PLN | SAL | CPT | ENS | INT | ETU | VIE | OBS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/gestion/utilisateurs` | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| `/gestion/journal-securite` | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| `/gestion/identite` | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| `/gestion/liens-ecole` | ✓ | ✓ | — | — | — | — | — | — | — | — | — | — |
| `/dashboard/admin` (Q2) | — | ✓ | — | — | — | — | — | — | — | — | — | — |
| `/statistiques` | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — | — | ✓ |
| `/gestion/configuration` | — | ✓ | — | — | ✓ | — | — | — | — | — | — | — |
| `/gestion/etudiants` | — | ✓ | ✓ | ✓ | — | — | — | — | — | — | ✓ | — |
| `/gestion/justificatifs` | — | — | ✓ | — | — | — | — | — | — | — | — | — |
| `/gestion/demandes-report` | — | — | ✓ | — | ✓ | — | — | — | — | — | — | — |
| `/gestion/imprevus` | — | — | ✓ | — | ✓ | ✓ | — | — | — | — | — | — |
| `/gestion/signalements-presence` | — | — | — | — | — | — | — | — | — | — | ✓ | — |
| `/gestion/filieres` | — | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — |
| `/gestion/enseignants` | — | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — |
| `/gestion/groupes`, `/gestion/cours` | — | — | ✓ | ✓ | — | — | — | — | — | — | — | — |
| `/gestion/enseignements` | — | ✓ | — | ✓ | — | — | — | — | — | — | — | ✓ |
| `/gestion/preparation` | — | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | ✓ |
| `/gestion/suivi` | — | ✓ | — | ✓ | — | — | ✓ | — | — | — | — | ✓ |
| `/gestion/emplois-du-temps` | — | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | ✓ | ✓ |
| `/gestion/conflits` | — | ✓ | — | ✓ | ✓ | — | — | — | — | — | — | — |
| `/gestion/generation-automatique` | — | ✓ | — | — | ✓ | — | — | — | — | — | — | — |
| `/gestion/examens` | — | ✓ | ✓ | — | ✓ | — | — | — | — | — | — | — |
| `/gestion/calendrier`, `/gestion/creneaux` | — | ✓ | — | — | ✓ | — | — | — | — | — | — | — |
| `/gestion/salles`, `/gestion/campus` | — | — | — | — | — | ✓ | — | — | — | — | — | — |
| `/reservations` | — | ✓ | — | — | ✓ | ✓ | — | — | — | — | — | — |
| `/appel/:id` | — | — | — | ✓ | — | — | — | ✓ | ✓ | — | ✓ | — |
| `/mes-classes` | — | — | — | — | — | — | — | ✓ | ✓ | — | — | — |
| `/mes-services`, `/studio-quiz` | — | — | — | — | — | — | — | ✓ | ✓ | — | — | — |
| `/jeux` | — | — | — | — | — | — | — | ✓ | ✓ | ✓ | — | — |

Pages de l'étudiant (`/emploi-du-temps/etudiant`, `/mes-cours`, `/quiz`, `/presence`, `/mes-absences`) : ETU seul. Pages de l'enseignant sans droit propre (`/emploi-du-temps/enseignant`, `/mes-affectations`, `/dashboard/enseignant`) : ENS et INT (Q3 du plan). Pages « connecté » (annonces, notifications, paramètres, mensuel, documents, conventions, offres, anciens, projets) : tout compte.

### 2.2. Portée étroite (filière, filière et niveau, cycle)

Mêmes lignes, sauf :

| Page | PED étroit | PLN étroit | OBS étroit |
|---|---|---|---|
| `/statistiques` | ✓ (charges de sa portée) | — | **—** (V15 : école seulement) |
| `/gestion/configuration` | — | **—** | — |
| `/gestion/demandes-report`, `/gestion/imprevus` | — | **—** | — |
| `/gestion/conflits` | **—** | **—** | — |
| `/gestion/generation-automatique`, `/gestion/examens`, `/gestion/calendrier` | — | **—** | — |
| `/gestion/emplois-du-temps`, `/gestion/preparation`, `/reservations` | ✓ / ✓ / — | ✓ / ✓ / ✓ | ✓ / ✓ / — |

Un responsable de planification à portée « filière » ne garde que les emplois du temps, la préparation (lecture) et les réservations (lecture) : générer, publier, conflits, examens et calendrier exigent la portée école (A2). C'est voulu.

## 3. Tâche la plus fréquente de chaque rôle : chemin et manque

Tâches de l'annexe d'UIX-14 (fréquence « chaque jour » ou « chaque semaine »). Chemin après le lot d, avant les Vues d'ensemble (une tuile ouvre la première rubrique de son application).

| Rôle | Tâche | Écran | Chemin après le lot d | Manque (écran, accès ou donnée) |
|---|---|---|---|---|
| SYS | créer, désactiver un compte ; donner un rôle | `/gestion/utilisateurs`, panneau « Rôles » | grille → Administration système (1 clic, première rubrique) | — |
| SYS | allumer une fonction de l'école (T2) | — | — | **aucun écran** (interrupteurs de `shared/fonctions.js`, fixés au déploiement) |
| DIR | savoir où en est l'école | `/dashboard/admin` (Q2), `/statistiques` | grille → Direction (1 clic) | l'ancien tableau montre les blocs de quatre rôles (UIX-14c le réduit) |
| DIR | valider une version | — | — | **EDT-10** |
| DIR | lire les groupes et les cours | — | — | **pas de page** : `referentiel.ecrire` n'est qu'à PED et SCO, et aucun droit de lecture n'existe (le serveur lit les listes « connecté ») ; table d'ADM-01 § 4.5 cohérente |
| SCO | décider les justificatifs, les reports, délivrer un document | `/gestion/justificatifs`, `/gestion/demandes-report`, `/documents` | grille → Scolarité → rubrique (2 clics) | — |
| PED | suivre les heures, viser | `/gestion/suivi` | grille → Pédagogie → Suivi (2 clics) | — |
| PED, VIE | corriger un appel | `/appel/:id` | **aucune entrée de menu** : la page s'ouvre, mais on n'y arrive que par un lien | **pas de liste des séances à corriger** pour PED et VIE (`/mes-classes` est à ENS et INT) |
| VIE | changer un téléphone | `/gestion/signalements-presence` | grille → Vie scolaire (1 clic) | — |
| VIE | voir l'assiduité d'une classe | espace de classe | **aucune entrée** (même raison) | **pas de vue d'assiduité** hors de l'enseignant (T13, VSC-03) |
| ENS | voir sa journée, faire l'appel | `/emploi-du-temps/enseignant`, `/appel/:id` | grille → Espace enseignant (1 clic) puis la séance | — |
| INT | voir ses séances, faire l'appel | idem | idem (aujourd'hui : **bloqué**, § 1) | — |
| SAL | décider une réservation | `/reservations` | grille → Salles → Réservations (2 clics) | — |
| CPT | exporter les heures des vacataires | `/gestion/suivi` (export) | grille → Comptabilité (1 clic) | la page montre aussi les visas et les écritures du suivi, qu'il ne peut pas faire : **à rendre en lecture seule pour CPT** (bouton d'export seul) |
| PLN | corriger l'emploi du temps, résoudre un conflit | `/gestion/emplois-du-temps`, `/gestion/conflits` | grille → Planification (1 clic) | Studio (EDT-09), explications (EDT-03) |
| PLN | savoir quels enseignants ont donné leurs disponibilités (T11) | — | — | **aucun écran** |
| OBS | consulter emplois du temps, enseignements, heures | pages de gestion en lecture | grille → Observation (1 clic) | **sa portée et sa date de fin ne s'affichent nulle part** (T14) ; les pages de gestion montrent des boutons d'écriture que le serveur refuse : **mode lecture à prévoir** |
| OBS | lire les supports de cours de sa portée | — | — | **aucune page** : l'espace de cours ne s'ouvre que par `/mes-classes` (ENS, INT) et `/mes-cours` (ETU) |
| ETU | voir sa journée | `/emploi-du-temps/etudiant` | grille → Portail étudiant (1 clic) | — |

## 4. Ce qui en sort

**Pour le lot d (dans son plan)** : rien de neuf ; la table du § 2 est celle du plan, § 4.3. Le lot d débloque les neuf rôles du § 1.

**Pour UIX-14 (équipe 7, au coordinateur)**, des pages qui s'ouvriront à des rôles pour qui elles ne sont pas faites :

1. Comptabilité sur `/gestion/suivi` : un mode « export seul ».
2. Observateur sur les pages de gestion (emplois du temps, enseignements, suivi, préparation) : un mode lecture (aucun bouton d'écriture), et le bandeau permanent de sa portée et de sa date de fin (T14, Q16 d'UIX-14).
3. Responsable pédagogique et vie scolaire : une liste des séances dont l'appel est à corriger, pour atteindre `/appel/:id` sans lien extérieur.

**Au chef, par le coordinateur, avec leur proposition** :

4. Observateur et supports de cours (A9 dit « espace de cours en lecture ») : aucune page ne le permet. Proposition : une rubrique « Supports des cours » dans Observation, à concevoir avec UIX-14b ; rien dans le lot d.
5. Direction et groupes, cours : la direction n'a aucune page pour les lire. Proposition : l'ouvrir en lecture par `enseignants.fiche` (DIR, SCO, PED) dans la garde du site, sans droit nouveau ; ou laisser tel quel (la direction lit les statistiques). Je propose la première : la direction « lit tout » selon ADM-01 § 4.2.
6. Fonctions de l'école (T2) : aucun écran. Proposition : hors du lot d, un lot d'ADM à part.

## 5. Croisement avec la colonne de l'équipe 7 (24 déc.)

Colonne d'UIX-14 : `docs/conception/interface/uix-14/inventaire-ecrans-roles.md` (équipe 7, `15111a01`, branche `doc/uix-14-inventaire-roles`).

- Points 1 et 2 du § 4 (comptabilité en export seul, observateur en lecture avec bandeau) : **déjà tranchés** par UIX-14 (Q8 « tableau du propriétaire filtré, bandeau Lecture seule » ; Q16 bandeau permanent). Ils se codent dans les pages (UIX-14b), sans toucher la navigation.
- Point 3 (appels à corriger) : question au chef Q-U1 d'UIX-14 (une rubrique « Corrections d'appel » dans Vie scolaire). Sa porte est reprise dans le plan du lot d en **Q11**.
- Point 5 (direction, groupes et cours) : repris dans le plan en **Q12**.
- Les six écarts que l'équipe 7 a relevés entre les maquettes de #632 et le plan UIX-14 (E1 à E6) portent sur le contenu des Vues d'ensemble : **aucun** ne touche la porte (garde, catalogue, menu). Rien à reprendre dans le lot d.
