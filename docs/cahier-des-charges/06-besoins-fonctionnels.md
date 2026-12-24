# Besoins fonctionnels par module

Planner se découpe en **modules**. Chacun a un fichier dans `docs/plan/modules/` qui dit son objet, ce qui existe, les fonctions à faire et leur critère de « terminé ». Une **table de la base a un seul module propriétaire** ; un autre module passe par son service ou par un contrat d'API relu. Un module éteint par un interrupteur d'école disparaît du menu : on masque plutôt que supprimer.

Ce chapitre donne l'objet de chaque module en une ou deux lignes, par famille, puis l'état des fonctions. Le détail ne se recopie pas : le fichier du module fait foi.

## Planification et ressources

| Module | Besoin couvert | Fichier |
|---|---|---|
| MOT, moteur de planification | un moteur central **configurable par profil pédagogique** (primaire, collège, lycée, formation, université), jamais un générateur par type d'école : solveur, catalogue de paramètres, valeurs datées, validation avant le calcul, performances | `MOT-moteur.md` |
| EDT, planification | concevoir, calculer et publier les emplois du temps : enseignements, séances et créneaux, préparation, publication, reports et imprévus, disponibilités, examens et surveillances, calendrier, PDF et agenda | `EDT-emploi-du-temps.md` |
| RES, ressources | sites, campus, salles, équipements, matériel réservable, réservations, maintenance ; plus tard stocks et achats | `RES-ressources.md` |
| SUI, suivi | appel, présences, visas et heures réalisées, lus sur la planification | `SUI-suivi.md` |

## Vie scolaire, pédagogie et savoirs

| Module | Besoin couvert | Fichier |
|---|---|---|
| VSC, vie scolaire | élèves et familles, inscriptions, groupes de langue et d'option, absences prévenues aux parents, notes, bulletins, conseil de classe, évaluations et jurys du supérieur, projets de filière | `VSC-vie-scolaire.md` |
| COU, espace de cours | supports en sections, annonces, dates d'ouverture, visio, sondages, devoirs, échanges | `COU-espace-de-cours.md` |
| BIB, bibliothèque | documents et fichiers (service StudyLib, reconstruit dans la pile de Planner : voie B du 21 nov.), médias des quiz, documents source de l'IA | `BIB-bibliotheque.md` |
| QUI, quiz | Studio quiz natif, quiz en direct ou à son rythme, questionnaires non notés, évaluation notée | `QUI-quiz.md` |
| JEU, jeux pédagogiques | terminal Linux, simulations à défis vérifiés par un moteur, atelier des jeux | `JEU-jeux-pedagogiques.md` |
| IAG, intelligence artificielle | client d'IA, quotas, interrupteur par école, assistant de l'enseignant, tuteur de l'élève ; **l'IA ne reçoit jamais de donnée d'élève** | `IAG-ia.md` |

## Plateforme, administration et exploitation

| Module | Besoin couvert | Fichier |
|---|---|---|
| PLA, plateforme multi-écoles | plusieurs écoles sur une installation, **une base par école** (D-01), contexte d'école, registre des écoles, base neuve, tests d'isolation, export d'une école | `PLA-plateforme.md` |
| ADM, administration | comptes, **douze rôles** et droits, configuration de l'école, import, assistant de démarrage, années et passage d'année, statistiques, journal de sécurité | `ADM-administration.md` |
| VEN, vente et modules | registre des modules d'une école, dépendances, menu qui suit ; la vente elle-même est **gelée** | `VEN-vente-modules.md` |
| EXP, exploitation | conteneurs, mise à jour sans casse, sauvegarde, supervision ; seul le chef lance les commandes du serveur | `EXP-exploitation.md` |
| QUA, qualité | règles de code, tests et CI, pile, documentation d'entrée, plan de conformité | `QUA-qualite-docs.md` |

## Interfaces

| Module | Besoin couvert | Fichier |
|---|---|---|
| UIX, interface du site | système de design, socle neutre, accessibilité, trois langues dont l'arabe de droite à gauche, vocabulaire selon le profil de l'école, ton des textes | `UIX-interface.md` |
| MOB, application mobile | application Expo sur téléphone : étudiants aujourd'hui, enseignants et parents ensuite ; hors ligne | `MOB-application.md` |
| VIT, site vitrine | site public qui présente le produit et reçoit les demandes de contact | `VIT-site-vitrine.md` |

## Gestion de l'école (étapes 3 à 6)

| Module | Besoin couvert | Fichier |
|---|---|---|
| FIN, finance de l'école | frais et échéanciers, caisse et reçus, relances, export comptable | `FIN-finance-ecole.md` |
| PAI, paiements | une référence par élève, encaissement en ligne, rapprochement des relevés, alerte sur tout paiement non imputé | `PAI-paiements.md` |
| RHP, personnel et paie | dossier du vacataire, plafond d'heures, chaîne « heure prévue, faite, visée, payée », état mensuel | `RHP-personnel-paie.md` |
| FOR, formation continue | sessions, cohortes, émargement signé, dossiers par financeur, preuves qualité | `FOR-formation-continue.md` |
| DOC, documents vérifiables | certificats, attestations, relevés, diplômes avec code ou QR de vérification | `DOC-documents-verifiables.md` |
| INS, admissions | candidature publique, liste d'attente, acompte, contrat signé, réinscription | `INS-admissions.md` |
| STA, stages et alternance | offres, conventions, tuteur, présence en entreprise, insertion | `STA-stages-alternance.md` |
| COM, communication | service d'envoi commun : application, courriel, SMS ; règles de silence, résumé, compte famille | `COM-communication.md` |
| ETA, échanges avec l'État | cadre de connecteurs par pays ; un premier connecteur d'un système national d'élèves | `ETA-echanges-etat.md` |
| PIL, pilotage | tableaux de bord de la direction, tirés de données vérifiées et traçables | `PIL-pilotage.md` |
| GRP, SER, STK | groupes et réseaux, cantine et transport, stocks : reportés | `GRP-groupes-reseaux.md`, `SER-services-annexes.md`, `STK-stocks-achats.md` |
| MKT, marketing | contenus préparés par des agents spécialisés ; publication gelée | `MKT-marketing.md` |

## Ce qui a avancé du 20 au 24 décembre 2026

Fusionné sur `main` depuis la version 1.2. Chaque ligne renvoie à sa PR ; le fichier du module fait foi.

| Module | Ce qui est fait | PR |
|---|---|---|
| EDT, studio de planification | verdict partagé de toutes les règles de placement (D1) ; caractérisation des conflits, jeu de la semaine et banc (étape 1) ; l'enseignant lit la **version publiée** de ses séances, en 5 requêtes SQL (E9) ; le site affiche l'issue de la publication d'une séance créée ; explication des refus et des conflits (EDT-03, étapes 1 et 2) ; attente de la génération (EDT-11) | #589, #599, #626, #640, #634, #592, #636 |
| MOB, application mobile | étudiant : postuler aux offres, déposer son rendu de projet, liste des documents (MOB-21) ; coefficients ou crédits au choix de l'école, signature des annonces, référent de l'école (MOB-21 B1 à B3) ; enseignant : classes et direct (MOB-23 lot 1), serveur des demandes de documents (lot 7a) | #600, #643, #602, #605, #606, #610, #624 |
| ADM, administration | recherche des comptes et des étudiants sur toute la liste ; lecture des offres de stage et garde des notifications | #645, #584 |
| QUI, quiz | l'éditeur du Studio quiz sur une page (QJE-14b) | #583 |
| IAG, IA | contrat des données de l'assistant de planification, avec un client simulé (IAG-02, étape 1) | #590 |
| UIX, interface | audits axe-core des pages 4 à 10, avec leurs corrections (UIX-03) ; règle RI-60 sur les textes des interfaces | #633, #585 |
| QUA et EXP | durcissements de sécurité (lot 0), garde de session et lecteur du mobile (QUA-19) ; remise à zéro rapide de la base d'intégration (QUA-20) ; correctifs d'audit des dépendances | #620, #635, #639, #591, #596, #614 |

En PR ou en branche, **pas encore sur `main`**, au 24 déc. à 10 h : le studio en lecture (E2, #608), les lots et « Appliquer » (E3a et E3b), les actions de la séance de l'enseignant sur le téléphone (MOB-16 1b, #637), la fiche de l'enseignant (MOB-22, #615 et #616), et les écrans des documents de l'enseignant (MOB-23 7a, #625).

### Le site

![Figure 6.1 — La connexion (données fictives, 24 déc. 2026).](images/site-connexion.png){width=70%}

![Figure 6.2 — La grille des applications de l'administrateur.](images/site-applications.png){width=100%}

![Figure 6.3 — Le tableau de bord de la planification : séances à traiter, prochains départs, la semaine et le suivi.](images/site-tableau-de-bord-admin.png){width=100%}

### Le studio de planification (à venir : branche E3b, `318c9797`)

Ces captures montrent le studio **tel qu'il sera après la fusion d'E2 et d'E3**, et non `main`. Elles reprennent l'organisation de l'[avenant d'après nOS](../conception/emploi-du-temps/edt-09-avenant-nos.md) (visé le 21 déc.) : les quatre indicateurs en tête, la semaine, et les changements en attente jusqu'à « Appliquer ». Le **tableau du jour** par salle, par enseignant ou par groupe (étape N-a), les onglets Problèmes, Séance et Règles, et les quatre temps viennent après.

![Figure 6.4 — La semaine d'un groupe, avec les quatre indicateurs.](images/studio-semaine.png){width=100%}

![Figure 6.5 — Pendant le glisser, chaque case dit son verdict par un mot et un signe : « Libre », « Possible, mais », « Impossible ».](images/studio-geste-verdicts.png){width=100%}

![Figure 6.6 — Après la dépose, la carte attend dans « Changements » : rien n'est écrit avant « Appliquer ».](images/studio-lot-en-attente.png){width=100%}

![Figure 6.7 — À 1 280 px, la semaine passe en liste.](images/studio-liste-1280.png){width=100%}

![Figure 6.8 — Le thème sombre.](images/studio-sombre.png){width=100%}

## Règles qui valent pour tous les modules

- **Données** : un seul module propriétaire par table ; le contrat d'API d'abord, l'écran ensuite.
- **Code** : fichiers courts (300 lignes, 200 pour un contrôleur), un test de régression par correctif, noms en français.
- **Sécurité** : le serveur ne croit jamais le client ; 404 hors de ses classes ; exports protégés contre les formules.
- **Texte** : « vous », phrases courtes, le même mot partout.

## État des fonctions par module

Le tableau suivant est **produit** par `etat-modules.mjs`. Pour la version 1.3, il est lu dans le `suivi.md` de la branche de coordination, état du 24 déc. 2026 à 9 h 59 (`--suivi`) : c'est ce fichier qui porte l'état du jour, et `main` le reçoit à la fusion de cette branche. La règle de classement est écrite dans le script : « fait » compte les états qui commencent par « fait » ou « fusionnée » ; « autre » regroupe les états composés.

