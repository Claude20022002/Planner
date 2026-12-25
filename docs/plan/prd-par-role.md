# Planner, rôle par rôle (PRD)

| | |
|---|---|
| Fonction | QUA-16a ([plan validé le 11 déc.](../conception/qualite/qua-16-prd-app-flow.md)) |
| Relevé sur | `origin/main` à `b0bf708a` (11 déc. 2026, 0 h 30 UTC) et les 30 PR ouvertes le même jour |
| Rôles | les douze d'ADM-01 ([conception](../conception/administration/adm-01-roles-habilitations.md), § 4.1, avenant du 6 déc.) |
| Tenu par | le coordinateur, après la fusion. Un écart avec le code se corrige ici, pas dans le code |

Ce document dit **ce que chaque rôle peut faire aujourd'hui**, sur le site et sur l'application, et ce qui lui est promis. Il ne décide rien : les droits sont ceux d'ADM-01, l'ordre est celui de la [feuille de route](feuille-de-route.md). Ce qui manque est une question, au § 17.

## 1. Trois faits à connaître avant de lire

1. **Les douze rôles existent dans la base, pas encore dans les écrans.** La migration 0112 (#435) a créé les rôles. Un compte `admin` d'avant reçoit les **huit rôles du personnel** (1, 2, 3, 4, 6, 7, 9, 12 : `backend/services/habilitations/codes.js:44`). Un enseignant reçoit le rôle 5 ; s'il est responsable de filière, il reçoit aussi les rôles 4 et 9 à portée « filière » (`synchro.js:33`). Un étudiant reçoit le rôle 8.
2. **Les droits nommés sont écrits, pas branchés.** `backend/services/habilitations/matrice.js` en compte 75. Aucune route de `backend/routes/` n'appelle encore `exigerDroit` ni `exigerPortee` (`backend/middleware/habilitationMiddleware.js:15`, `:30`). Les routes gardent leurs contrôles d'avant : `requireAdmin`, `requireRole`, ou un contrôle `user.role` dans le service. Les lots b et c d'ADM-01 les branchent : #437 (b), #441 (c1a), #444 (c2a), #445 (c2c), #438 (c3a), #440 (c3b), #439 (c3d), tous ouverts.
3. **Les écrans connaissent trois profils.** Le menu du site choisit selon `user.role` : `admin` (`frontend/src/components/layouts/navigation.jsx:54`), `enseignant` (`:114`), sinon étudiant ; le responsable de filière passe par `estResponsable` (`frontend/src/utils/droits.js`). L'application **refuse tout compte qui n'est pas étudiant** (`mobile/src/auth/AuthContext.jsx:49`).

Conséquence : sur `main`, les rôles 1, 2, 3, 4, 6, 7, 9 et 12 sont tous tenus par le même compte `admin`, qui voit tout le menu de l'administration. **L'intervenant (10) et l'observateur (11) ne peuvent être donnés à personne** : seul le lot b (#437) ouvre l'attribution d'un rôle.

## 2. Légende

| Colonne | Sens |
|---|---|
| Id. | Identifiant de la fonction dans son module (`EDT-06`). « *MOD*, existant » : une fonction d'avant le plan du 7 nov., décrite dans « Ce qui existe » du fichier du module, sans identifiant (question 1, § 17) |
| Garde sur `main` | Ce qui protège aujourd'hui : la page (`pages/…` désigne `frontend/src/pages/…`) (`requiredRole` de `frontend/src/App.jsx`, ligne citée) ; l'API est dans l'[annexe des routes d'ADM-01](../conception/administration/adm-01-routes.md), colonne « Aujourd'hui » |
| Droit d'ADM-01 | Le droit nommé de `matrice.js`, avec sa ligne. Il protégera la route quand le lot c qui la concerne sera fusionné. « — » : aucun droit nommé |
| Plat. | **site**, **mobile**, ou **les deux** |
| État | **fait** (code sur `main`) · **en partie** (des lots sur `main`, d'autres non) · **masqué** (fait, éteint par un interrupteur de `shared/fonctions.js`) · **PR #n** (ouverte) · **à faire** · **reporté** (décision datée ou étape 4 à 7) |

Les sigles des rôles sont ceux d'ADM-01 : SYS, DIR, SCO, PED, ENS, SAL, CPT, ETU, PLN, INT, OBS, VIE. « PED-é » : le rôle à portée école seulement.

## 3. Les douze rôles

| N° | Rôle | Sigle | Portée | Application propriétaire (ADM-01, § 4.5) | Qui le porte sur `main` |
|---|---|---|---|---|---|
| 1 | Administrateur système | SYS | — | Administration système | compte `admin` |
| 2 | Direction | DIR | — | Direction | compte `admin` |
| 3 | Secrétariat et scolarité | SCO | — | Scolarité | compte `admin` |
| 4 | Responsable pédagogique | PED | une ou plusieurs | Pédagogie | compte `admin` (école) ; responsable de filière (sa filière) |
| 5 | Enseignant | ENS | — | Espace enseignant | compte `enseignant` |
| 6 | Responsable des salles | SAL | — | Salles | compte `admin` |
| 7 | Comptabilité | CPT | — | Comptabilité | compte `admin` |
| 8 | Étudiant | ETU | — | Portail étudiant | compte `etudiant` |
| 9 | Responsable de planification | PLN | une ou plusieurs | Planification | compte `admin` (école) ; responsable de filière (sa filière) |
| 10 | Intervenant | INT | ses séances | Espace enseignant (« aussi ») | **personne** (attribution : #437) |
| 11 | Observateur | OBS | une ou plusieurs, avec date de fin | Observation | **personne** (attribution : #437) |
| 12 | Vie scolaire | VIE | toute l'école | Vie scolaire | compte `admin` |

Tout compte a, hors application : se connecter, ses notifications, ses paramètres, les annonces reçues (§ 16).

## 4. Administrateur système (1, SYS)

Il tient les comptes, les rôles, la sécurité et l'identité de l'école. Il n'a pas accès aux données métier (ADM-01, § 4.2, écart « CRUD partout » non retenu).

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Créer, modifier, désactiver un compte | ADM, existant | page admin (`App.jsx:186`) ; API `requireAdmin` (`backend/routes/userRoutes.js:30`) | `comptes.ecrire` (`matrice.js:48`) | site | fait | `frontend/src/pages/gestion/Utilisateurs.jsx` |
| Donner ou retirer un rôle, une portée, une date de fin | ADM-01 (lot b) | — | `comptes.roles` (`:49`) | site | PR #437 | ADM-01, § 4.6 |
| Garder au moins un administrateur système | ADM-01 | règle du dernier admin | — | site | fait | `backend/services/desactivation/regles.js:17` |
| Lire le journal de sécurité | ADM, existant | page admin (`App.jsx:509`) | `journal.lire` (`:50`) | site | fait | `pages/gestion/JournalSecurite.jsx` |
| Régler l'identité de l'école : nom, couleurs, pays et fériés, en-tête des PDF | ADM-11, EDT-04 | page admin (`App.jsx:268`) | `etablissement.ecrire` (`:55`) | site | fait (#341, #265) | `pages/gestion/IdentiteEcole.jsx` |
| Lire les statistiques d'usage | ADM, existant | page admin (`App.jsx:366`) | `statistiques.usage` (`:66`) | site | fait | `pages/Statistiques.jsx` |
| Allumer la Bibliothèque pour l'école | BIB-06 | aucun écran ni route : colonne `bibliotheque_active` en base (migration 0092) | — | — | en partie : l'interrupteur existe (#432), sans écran | `backend/services/etablissement/fonctionnalites.js:33` |
| Allumer l'IA pour l'école (aujourd'hui, la clé du serveur l'allume pour toutes) | QJE-16 | — | — | site | à faire | `modules/IAG-ia.md` |
| Importer les données de l'école (classeur unique, tout ou rien) | ADM-03 | — | — | site | à faire (bloc B) | `modules/ADM-administration.md` |
| Recevoir les données d'Odoo pour le pilote (synchronisation continue) | ADM-03b | — | — | serveur | à faire (bloc D, lot 6) | `missions/adm-03b-synchro-odoo.md` |
| Démarrer une école avec un modèle de son type | ADM-04 | — | — | site | à faire (bloc B) | `modules/ADM-administration.md` |
| Activer sa double authentification (obligatoire pour le personnel) | ADM-01 | page admin, enseignant (`App.jsx:361`) | `compte.soi` (`:42`) | site | fait | `pages/Securite.jsx` |

À venir : annuaire de l'école (ADM-08) et OneRoster (ADM-09), reportés ; registre des modules (VEN-01, étape 2).

## 5. Direction (2, DIR)

Elle lit tout, valide l'emploi du temps et règle le moteur.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Voir le tableau de bord de l'école | UIX-11 | page admin (`frontend/src/routes/applications.jsx:14`) | `statistiques.ecole` (`:63`) | site | fait (#327) | `pages/dashboard/AdminDashboard.jsx` |
| Lire les statistiques | ADM, existant | page admin (`App.jsx:366`) | `statistiques.ecole` (`:63`) | site | fait | `pages/Statistiques.jsx` |
| Régler les contraintes de l'école et les réglages du moteur | ADM-02, MOT-13 | page admin (`App.jsx:261`) | `moteur.appliquer` (`:58`), `parametres.modifier` (`:60`) | site | fait (#281 ; #178, #182, #238) | `pages/gestion/ParametresPlanning.jsx` |
| Valider une version de l'emploi du temps avant publication | EDT-10 | — | `planning.valider` (`:100`) | site | à faire (après le lot c2 d'ADM-01) | `modules/EDT-emploi-du-temps.md` |
| Écrire une annonce à toute l'école | ADM, existant ; COU-12 | API : `user.role === "admin"` (`backend/services/annonces/annonces.js:62`) | `annonces.ecole` (`:131`) | site | fait | `pages/Annonces.jsx` |
| Lire l'emploi du temps, la préparation, les étudiants, les examens | EDT, existant | pages admin | `planning.lire` (`:93`), `preparation.lire` (`:72`), `etudiants.lire` (`:79`), `examens.lire` (`:105`) | site | fait | ADM-01, § 4.2 |
| Signer les documents délivrés | DOC | — | — | site | à faire, rôle à préciser par DOC (ADM-01, § 4.5) | `modules/DOC-documents-verifiables.md` |
| Tenir les jurys | VSC-08 | — | — | site | à faire | `modules/VSC-vie-scolaire.md` |

À venir : tableaux de pilotage (PIL-01 à PIL-03, étape 7).

## 6. Secrétariat et scolarité (3, SCO)

Il tient les étudiants, leurs groupes, les changements et les documents.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Créer et modifier les étudiants, les mettre dans leurs groupes | ADM, existant | page admin (`App.jsx:196`) | `etudiants.ecrire` (`:80`), `appartenances.ecrire` (`:81`) | site | fait | `pages/gestion/Etudiants.jsx` |
| Créer les groupes et les cours | EDT, existant ; EDT-01 | page admin ou responsable (`App.jsx:206`, `:216`) | `referentiel.ecrire` (`:71`) | site | fait ; refus d'un changement structurel après génération (#425) | `pages/gestion/Groupes.jsx`, `pages/gestion/Cours.jsx` |
| Traiter les demandes de report et les imprévus | EDT, existant | page admin (`App.jsx:236`, `:489`) | `changements.traiter` (`:109`), `imprevus.salles` (`:111`) | site | fait | `pages/gestion/DemandesReportAdmin.jsx`, `pages/gestion/Imprevus.jsx` |
| Écrire une annonce à toute l'école | ADM, existant | API admin (`backend/services/annonces/annonces.js:62`) | `annonces.ecole` (`:131`) | site | fait | `pages/Annonces.jsx` |
| Délivrer un certificat ou une attestation avec code de vérification ; révoquer ; archiver | DOC-01 | page admin, étudiant (`App.jsx:350`) ; API : `exigerAdmin` (`backend/services/documents/commun.js:10`) | — (absent de la matrice, § 17, question 3) | site | fait (#419, #433) | `backend/routes/documentRoutes.js` |
| Délivrer un diplôme vérifiable | DOC-02 | idem | — | site | fait (#419, #431 ; migration 0096) | idem |
| Traiter la file des demandes de documents (prendre, bloquer, refuser, délivrer) | DOC-03 | API : `exigerAdmin` (`backend/services/documents/demandes.js:196`) | — | site | en partie : serveur (#464, migration 0113) ; écrans (lots 2 et 3) à faire | `backend/routes/demandeDocumentRoutes.js` |
| Publier les offres de stage ; tenir les conventions et le suivi des stages | STA-01, STA-02 | API : `user.role === "admin"` (`backend/services/stages/offres.js:45`, `conventions.js:50`, `suivi.js:64`) | — | site | fait (#230 ; 0106 pour le lot 2 de STA-02) | `pages/offres-stage/OffresStage.jsx`, `pages/conventions-stage/Conventions.jsx` |
| Retirer une fiche d'ancien | STA, existant | API `requireAdmin` (`backend/routes/ancienRoutes.js:42`) | — | site | fait | `pages/anciens/Annuaire.jsx` |
| Recevoir les candidatures ; liste d'attente | INS-01 | — | — | site | à faire (plan validé, #315) | `docs/conception/admissions/` |
| Afficher l'accréditation de chaque filière | INS-03 | — | — | site | à faire (plan validé, #320) | idem |
| Lire les examens et les convocations | EDT-06 | page admin (`App.jsx:479`) | `examens.lire` (`:105`) | site | fait (#452, migration 0111) | `pages/gestion/Examens.jsx` |
| Éditer relevés et bulletins | VSC-08 | — | — | site | à faire | `modules/VSC-vie-scolaire.md` |

À venir : acompte et contrat (INS-02, étape 3, à faire), dossier de l'élève et responsables (VSC-02, étape 6, PR #269), échanges avec l'État (ETA, étape 6).

## 7. Responsable pédagogique (4, PED)

Il décrit l'enseignement de sa portée : filières, groupes, cours, enseignements, enseignants, suivi.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Créer les filières | EDT, existant | page admin (`App.jsx:201`) | `filieres.ecrire`, PED-é (`:69`) | site | fait | `pages/gestion/Filieres.jsx` |
| Créer groupes, cours et composantes de sa portée | EDT, existant ; EDT-01 | page admin ou responsable (`App.jsx:206`, `:216`) | `referentiel.ecrire` (`:71`) | site | fait (#425) | `pages/gestion/Groupes.jsx`, `pages/gestion/Cours.jsx` |
| Répartir les enseignements (volumes, enseignant de chaque cours) ; préparer | EDT, existant | page admin ou responsable (`App.jsx:256`, `:499`) | `preparation.ecrire` (`:73`) | site | fait | `pages/gestion/Enseignements.jsx`, `pages/gestion/Preparation.jsx` |
| Tenir les fiches des enseignants | EDT, existant | page admin (`App.jsx:191`) | `enseignants.ecrire`, PED-é (`:77`) | site | fait | `pages/gestion/Enseignants.jsx` |
| Lire les disponibilités des enseignants | EDT, existant | API admin | `disponibilites.lire` (`:113`) | site | fait | ADM-01, V13 |
| Suivre les heures réalisées et viser les séances | SUI, existant | page admin ou responsable (`App.jsx:494`) ; visa : API admin (annexe R384) | `suivi.gerer` (`:118`) | site | fait | `pages/gestion/Suivi.jsx` |
| Exporter les heures des vacataires | SUI, existant | API admin (`GET /api/suivi/vacataires.csv`, annexe R382) | `vacataires.exporter`, PED-é (`:120`) | site | fait | `modules/SUI-suivi.md` |
| Envoyer l'emploi du temps du mois | EDT, existant ; EDT-04 | page connecté (`App.jsx:514`) ; API admin ou responsable | `edt_mensuel.publier` (`:101`) | site | fait (#265) | `pages/EdtMensuel.jsx` |
| Corriger un appel dans sa portée | SUI, existant | API admin | `presences.corriger` (`:125`) | site | fait | ADM-01, A13 |
| Écrire une annonce à sa portée | COU-12 | API : responsable de filière (`backend/services/annonces/quotaEmail.js:21`) | `annonces.portee` (`:132`) | site | fait (#380) | `pages/Annonces.jsx` |
| Lire la charge des enseignants | ADM, existant | page admin (`App.jsx:366`) | `statistiques.charges` (`:65`) | site | fait | `pages/Statistiques.jsx` |
| Modérer la Bibliothèque | BIB-06 | API : admin ou enseignant (`backend/services/bibliotheque/visibilite.js:13`) | — | site | en partie : API faite (#432) ; écrans (BIB-09) à faire | `backend/routes/bibliothequeRoutes.js:57` |
| Modérer l'espace de cours de sa portée | COU, existant | API admin | `espace_cours.ecrire` (`:138`) | site | fait | ADM-01, § 4.5 |
| Créer les comptes des enseignants | ADM-01 (lot b) | page admin (`App.jsx:186`) | `comptes.ecrire` reste SYS ; création limitée (ADM-01, réponse 10) | site | PR #437 | ADM-01, § 4.1 |
| Tenir maquettes et crédits | VSC-08 | — | — | site | à faire | `modules/VSC-vie-scolaire.md` |

## 8. Enseignant (5, ENS)

Il voit son emploi du temps, fait l'appel, anime ses classes et ses quiz.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Lire son emploi du temps et ses affectations | EDT, existant | page enseignant (`App.jsx:280`, `:373`) | `compte.soi` | site | fait ; mobile : PR #450 (plan MOB-02) | `pages/emploi-du-temps/EmploiDuTempsEnseignant.jsx` |
| Faire l'appel par QR projeté | SUI, existant | page enseignant, admin (`App.jsx:297`, `routes/projection.jsx:22`) | `presences.saisir` (`:124`) | site | fait | `pages/Appel.jsx` |
| Faire l'appel à la main sans réseau | MOB-08 | API : `req.user.role === "enseignant"` (`backend/routes/appelHorsLigneRoutes.js:34`) | `presences.saisir` | site ; mobile à faire | en partie : serveur et site (#308, migration 0089) ; natif (bloc D, lot 2) à faire | `modules/MOB-application.md` |
| Fermer l'appel ; le compléter après coup, jusqu'au 7e jour | SUI, existant | API : contrôle dans le service (annexe R259, R261) | `presences.saisir` (`:124`) | site | fait | `backend/services/presences/apresCoup.js` |
| Ouvrir ses classes : supports, liens, sondages | COU, existant ; COU-01 | page enseignant (`App.jsx:394`, `:379`) | `espace_cours.ecrire` (`:138`) | site | fait (#148) | `pages/EspaceClasse.jsx` |
| Répondre aux questions de la classe | COU-04 | API enseignant affecté | `espace_cours.ecrire` | site | fait (#392, migration 0109) | `backend/routes/questionsClasseRoutes.js` |
| Savoir qui a ouvert un support ou une annonce | COU-05 | API enseignant affecté | `espace_cours.lire` | site | fait (#390, #394, #397 ; migration 0102) | `backend/services/cours/lecturesSupports.js` |
| Donner des devoirs, avec ou sans fichier | COU-02 | interrupteurs `DEVOIRS_ACTIFS`, `DEVOIRS_FICHIER_ACTIFS` à `false` (`shared/fonctions.js:9`, `:16`) | `devoirs.lire` (`:139`) | site | **masqué** (#385, #386, #387 ; migration 0101) | `routes/jeux.jsx:29` |
| Écrire une annonce à ses groupes | COU-12 | menu ouvert (`ANNONCES_ENSEIGNANTS_ACTIVES`, `shared/fonctions.js`) ; envoi selon la variable du serveur | `annonces.groupes` (`:133`) | site | fait (#380) | `pages/Annonces.jsx` |
| Créer des quiz dans le Studio ; les lancer en direct ; voir les résultats | QUI, existant ; QJE-01 | page enseignant (`App.jsx:424` à `:445`) | `quiz.creer` (`:144`) | site | fait (#208) | `pages/studio/MesQuiz.jsx`, `pages/studio/EditeurQuiz.jsx` |
| Générer un quiz par l'IA | IAG, existant | API enseignant (annexe, § quizIa) | — (ENS seul, ADM-01, V14) | site | fait, sous la règle « aucune donnée d'élève » (README, § 5) | `backend/services/ia/client.js` |
| Lancer un jeu à sa classe | JEU, existant ; QJE-04, QJE-15 | page enseignant (`routes/jeux.jsx:26`) | `jeux.jouer` (`:145`) | site | fait (#196, #285) | `pages/jeux/Jeux.jsx` |
| Donner ses disponibilités ; demander un report | EDT, existant | page enseignant (`App.jsx:409`, `:399`) | `disponibilites.saisir` (`:115`), `changements.demander` (`:110`) | site | fait | `pages/Disponibilites.jsx`, `pages/DemandesReport.jsx` |
| Voir et confirmer son service | EDT, existant | page enseignant (`App.jsx:404`) | `services.repondre` (`:147`) | site | fait | `pages/MesServices.jsx` |
| Voir ses surveillances d'examen | EDT, existant | `SURVEILLANCES_ACTIVES` à `false` ; la page n'admet pas l'enseignant (`App.jsx:484`) | `examens.lire` n'admet pas ENS (`:105`) | site | **masqué**, et absent pour l'enseignant (§ 17, question 4) | `pages/MesExamens.jsx:23` |
| Déposer et modérer dans la Bibliothèque | BIB-06 | API : admin ou enseignant (`backend/services/bibliotheque/visibilite.js:13`) | — | site | en partie : API (#432) ; écrans (BIB-09) à faire | `backend/routes/bibliothequeRoutes.js` |
| Suivre un stage comme référent | STA-02 | API (`backend/services/stages/suivi.js:180`) | — | site | fait | `pages/conventions-stage/Conventions.jsx` |
| Noter ses étudiants ; évaluation notée en ligne | VSC-08, QJE-10 | — | — | site | à faire | `modules/QUI-quiz.md` |
| Importer GIFT et Moodle XML ; Studio « comme Google Forms » | QJE-02, QJE-14 | — | — | site | à faire (QJE-14 : plan validé, #248) | `modules/QUI-quiz.md` |
| Tout cela sur le téléphone | MOB-02 | l'application refuse l'enseignant (`mobile/src/auth/AuthContext.jsx:49`) | — | mobile | à faire (bloc D, lot 1 ; plan #450 ; versions A #471, C #457) | `docs/conception/application/mob-finir-application.md` |

À venir : cahier de textes (COU-13, libre, à faire), commentaires (COU-03) et export des notes d'un devoir (COU-06), étape 3, à faire.

## 9. Responsable des salles (6, SAL)

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Créer les campus et les salles (capacités, équipements, indisponibilités) | RES, existant | page admin (`App.jsx:211`, `:246`) | `salles.ecrire` (`:87`) | site | fait | `pages/gestion/Salles.jsx`, `pages/gestion/Campus.jsx` |
| Gérer les réservations | RES, existant | page admin (`App.jsx:474`) | `reservations.gerer` (`:89`) | site | fait | `pages/Reservations.jsx` |
| Traiter un imprévu de salle | EDT, existant | page admin (`App.jsx:489`) | `imprevus.salles` (`:111`) | site | fait | `pages/gestion/Imprevus.jsx` |
| Lire l'occupation des salles | ADM, existant | page admin (`App.jsx:366`) | `statistiques.salles` (`:64`) | site | fait | `pages/Statistiques.jsx` |
| Matériel réservable ; tickets de maintenance | EDT-07, RES-01 | — | — | site | à faire ; à concevoir | `modules/RES-ressources.md` |

## 10. Comptabilité (7, CPT)

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Exporter les heures des vacataires | SUI, existant | API admin (annexe R382) | `vacataires.exporter` (`:120`) | site | fait | `modules/SUI-suivi.md` |
| Relevé mensuel des vacataires pour la paie | RHP-01 | — | — | site | à faire (plan validé, #313, migration 0093 réservée) | `modules/RHP-personnel-paie.md` |
| Frais, échéanciers, caisse, reçus | FIN-01 | — | — | site | à faire (plan validé, #316 ; code après VEN-02) | `modules/FIN-finance-ecole.md` |
| Relances, export comptable ; bourses et remises | FIN-02, FIN-04 | — | — | site | à faire | idem |

À venir : paiements en ligne (PAI, étape 6), paie (RHP-02 à RHP-04).

## 11. Étudiant (8, ETU)

Le seul rôle qui a aujourd'hui l'application.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Entrer : adresse de l'école, connexion, premier mot de passe, oubli | MOB-07, MOB-11 | public | `compte.soi` (`:42`) | les deux | fait (#393, #326, #366) | `mobile/src/app/installation.jsx`, `connexion.jsx` |
| Lire sa journée et sa semaine, même sans réseau | EDT, existant ; MOB-06 | page étudiant (`App.jsx:285`) | `compte.soi` | les deux | en partie : préchargement de 28 jours (#470) ; lecture hors ligne vérifiée sur un vrai téléphone (MOB-01) à faire | `mobile/src/app/(onglets)/semaine.jsx` |
| Scanner le QR de l'appel | SUI, existant | page étudiant (`App.jsx:304`) | `presences.scanner` (`:128`) | les deux | fait | `pages/Presence.jsx`, `mobile/src/app/(onglets)/scan.jsx` |
| Demander le changement de son téléphone d'appel | SUI, existant | API : contrôle dans le service (annexe R267) | — (le traitement : `presences.telephone`, `:127`) | mobile | fait | `mobile/src/app/telephone.jsx` |
| Lire ses cours, supports et documents ; répondre aux sondages ; poser une question à la classe | COU, existant ; COU-01, COU-04 | page étudiant (`App.jsx:384`, `:389`) | `espace_cours.lire` (`:137`), `sondages.repondre` (`:141`) | les deux | fait | `pages/MesCours.jsx`, `mobile/src/app/cours/[classe].jsx` |
| Rendre un devoir | COU-02 | interrupteurs à `false` | `devoirs.rendre` (`:140`) | les deux | **masqué** | `shared/fonctions.js:9` |
| Jouer un quiz (code, direct) | QUI, existant | page étudiant (`App.jsx:440`, `:451`, `:462`) ; API : contrôle dans le service (annexe R244, R274) | — (aucun droit nommé ; `activites.lire`, `:146`, pour la liste) | les deux | fait ; sur le téléphone, le quiz s'ouvre dans une vue navigateur (`QUIZ_DANS_L_APPLICATION` à `false`) | `mobile/src/app/quiz-direct/[id].jsx` |
| Jouer aux jeux (terminal, simulations, parties en direct) | JEU, existant ; QJE-15 | page connecté (`routes/jeux.jsx:24` à `:32`) | `jeux.jouer` | les deux | fait | `mobile/src/app/jeux.jsx`, `terminal.jsx`, `simulation.jsx` |
| Lire ses examens et sa convocation | EDT-06 | page étudiant (`App.jsx:484`) | `compte.soi` | site | fait (#452) | `pages/MesExamens.jsx:46` |
| Lire les documents qu'on lui a délivrés | DOC-01 | page admin, étudiant (`App.jsx:350`) | — | site | fait | `pages/Documents.jsx` |
| Demander un document et suivre la demande | DOC-03 | API (`backend/services/documents/demandes.js:88`) | — | site | en partie : serveur (#464) ; écrans à faire ; version C (#457, M4) | `backend/routes/demandeDocumentRoutes.js` |
| Chercher dans la Bibliothèque | BIB, existant ; BIB-10 | onglet de l'application | — | mobile | fait ; sur l'API de Planner : BIB-10 à faire, version C (#457) | `mobile/src/app/(onglets)/bibliotheque.jsx` |
| Voir les offres de stage, partager un avis, proposer une idée, tenir sa fiche d'ancien | STA-01, STA-03, STA, existant | page connecté (`App.jsx:319` à `:339`) | — | les deux | fait (#230, #373, #411) | `pages/offres-stage/OffresStage.jsx`, `mobile/src/app/stage/partager.jsx` |
| Déposer sa convention de stage | STA-02 | page connecté (`App.jsx:344`) ; API (`backend/services/stages/conventions.js:118`) | — | site | fait | `pages/conventions-stage/Conventions.jsx` |
| Justifier une absence | VSC-03a | — | — | les deux | PR #478 (lot 1, serveur) ; plan validé (#475) | `docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md` |
| Recevoir les alertes (notifications) | MOB, existant | — | `notifications.soi` (`:43`) | mobile | fait ; texte générique par défaut (QUA-10) | `mobile/src/app/alertes.jsx` |

À venir : lecteur natif des quiz (QJE-03, PR #280), notes et relevés (VSC-08).

## 12. Responsable de planification (9, PLN)

Il calcule, ajuste, propose et publie l'emploi du temps de sa portée (ADM-01, A1).

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Construire et ajuster les séances | EDT, existant | page admin (`App.jsx:275`, `:226`) | `planning.ecrire` (`:94`) | site | fait | `pages/emploi-du-temps/EmploiDuTempsAdmin.jsx`, `pages/gestion/Affectations.jsx` |
| Générer l'emploi du temps, avec la validation avant le calcul | EDT, existant ; MOT-03, MOT-13 | page admin (`App.jsx:241`) | `planning.generer`, PLN-é (`:97`) | site | fait (#183 ; #178, #182, #238) | `pages/gestion/GenerationAutomatique.jsx` |
| Lire et régler les conflits | EDT, existant | page admin (`App.jsx:231`) | `conflits.gerer` (`:104`) | site | fait ; l'écran qui explique chaque refus (EDT-03) est à faire | `pages/gestion/Conflits.jsx` |
| Tenir le calendrier et les créneaux, avec les fériés du pays | EDT, existant ; ADM-11 | page admin (`App.jsx:251`, `:221`) | `calendrier.ecrire` (`:84`) | site | fait (#341) | `pages/gestion/Calendrier.jsx`, `pages/gestion/Creneaux.jsx` |
| Placer les examens, les surveillances et les convocations | EDT, existant ; EDT-06 | page admin (`App.jsx:479`) | `examens.gerer` (`:106`) | site | fait (#452) | `pages/gestion/Examens.jsx` |
| Gérer les disponibilités des enseignants | EDT, existant | API admin | `disponibilites.gerer` (`:114`) | site | fait | ADM-01, A1 |
| Traiter reports et imprévus | EDT, existant | page admin (`App.jsx:236`, `:489`) | `changements.traiter` (`:109`) | site | fait | ADM-01, V11 |
| Publier l'emploi du temps du mois | EDT, existant ; EDT-04 | page connecté (`App.jsx:514`) | `edt_mensuel.publier` (`:101`) | site | fait (#265) | `pages/EdtMensuel.jsx` |
| Proposer une version, puis la publier après validation | EDT-10 | — | `planning.proposer` (`:95`), `planning.publier` (`:99`) | site | à faire | `modules/EDT-emploi-du-temps.md` |
| Lire la configuration et la vérifier à blanc | ADM-02 | page admin (`App.jsx:261`) | `moteur.verifier`, PLN-é (`:57`) | site | fait (#281) | ADM-01, V12 |
| Déplacer une séance sur la grille (Studio de planification) | EDT-09 | — | `planning.ecrire` | site | à faire : plan à valider (#381 fusionné comme document ; corrections #467) ; bloc C en pause | `docs/conception/emploi-du-temps/edt-09-studio-planification.md` |
| Horaires saisonniers sans tout regénérer | EDT-02 | — | — | site | PR #391 (bloc C en pause) | `modules/EDT-emploi-du-temps.md` |
| Demander un changement en langage naturel | IAG-02 | — | — | site | à faire : plan (#382 fusionné comme document) | `docs/conception/ia/iag-02-assistant-planification.md` |

## 13. Intervenant (10, INT)

**Sur `main`, personne n'a ce rôle** : il n'existe que dans la matrice (§ 1, fait 1). Les vacataires d'aujourd'hui restent enseignants (ADM-01, A7). Ce que lui donnera ADM-01 (A5, A6, V14) : comme l'enseignant pour ses séances, sans écrire le cours.

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Lire son emploi du temps, faire l'appel et viser ses séances | ADM-01 (lot c3a) | — | `planning.lire` (`:93`), `presences.saisir` (`:124`), `seances.viser` (`:119`, question 6) | site | PR #438 | ADM-01, A6 |
| Donner ses disponibilités, demander un report, voir ses surveillances | ADM-01 (lot c3a) | — | `disponibilites.saisir` (`:115`), `changements.demander` (`:110`), `examens.lire` (`:105`) | site | PR #438 | idem |
| Lire l'espace de cours de ses classes | ADM-01 (lot c3b) | — | `espace_cours.lire` (`:137`) | site | PR #440 | idem |
| Créer des quiz, lancer des quiz en direct et des jeux, sans l'IA | ADM-01 (lot c3d) | — | `quiz.creer` (`:144`), `jeux.jouer` (`:145`) | site | PR #439 | ADM-01, A6, V14 |
| Voir et confirmer son service | ADM-01 | — | `services.repondre` (`:147`) | site | PR (lots c) | ADM-01, V14 |

## 14. Observateur (11, OBS)

**Sur `main`, personne n'a ce rôle** (§ 1). ADM-01 lui donne la lecture seule, dans sa portée, avec une date de fin, sans aucune donnée nominative d'étudiant (A9 à A12, V15).

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Lire l'emploi du temps, les enseignements et les volumes de sa portée | ADM-01 | — | `planning.lire` (`:93`), `preparation.lire` (`:72`) | site | PR (lots c) | ADM-01, A9 |
| Lire les heures réalisées | ADM-01 | — | `observation.lire`, OBS-é (`:150`) | site | PR (lots c) | ADM-01, § 4.5 |
| Lire les statistiques de la direction (portée école) | ADM-01 | — | `statistiques.ecole` (`:63`) | site | PR (lots c) | ADM-01, V15 |
| Lire les supports des cours | ADM-01 | — | `espace_cours.lire` (`:137`) | site | PR #440 | idem |
| Avoir son application « Observation » | UIX-14 | — | — | site | à faire : plan en attente du chef | `suivi.md`, ligne UIX-14 |

## 15. Vie scolaire (12, VIE)

Elle tient les présences de toute l'école (ADM-01, A13, A14).

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Traiter les signalements de présence | SUI, existant | page admin (`App.jsx:504`) | `presences.signalements` (`:126`) | site | fait | `pages/gestion/SignalementsPresence.jsx` |
| Traiter les demandes de changement de téléphone | SUI, existant | API : « admin » dans le service (annexe R269 à R271) | `presences.telephone` (`:127`) | site | fait | ADM-01, A13 |
| Corriger un appel | SUI, existant | API admin | `presences.corriger` (`:125`) | site | fait | idem |
| Lire les étudiants, leurs groupes et l'assiduité | SUI, existant | page admin (`App.jsx:196`) | `etudiants.lire` (`:79`) | site | fait | ADM-01, A14, V16 |
| Recevoir et traiter les justificatifs d'absence | VSC-03a | — | — | site | PR #478 (lot 1, serveur, migration 0115) ; écran de la scolarité : lot 3 | `docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md` |
| Alertes d'assiduité par classe et par élève | SUI-01 | — | — | site | à concevoir | `modules/SUI-suivi.md` |

À venir : absences prévenues (VSC-03) et discipline (VSC-13), étape 6.

## 16. Communs à tout compte, et le parent

| Fonction | Id. | Garde sur `main` | Droit d'ADM-01 | Plat. | État | Source |
|---|---|---|---|---|---|---|
| Lire ses notifications | ADM, existant | page connecté (`App.jsx:292`) | `notifications.soi` (`:43`) | les deux | fait | `pages/Notifications.jsx`, `mobile/src/app/alertes.jsx` |
| Lire les annonces reçues | ADM, existant | page connecté (`App.jsx:309`) | `annonces.lire` (`:44`) | les deux | fait | `pages/Annonces.jsx`, `mobile/src/app/annonce/[id].jsx` |
| Régler sa langue et son profil | UIX, existant | page connecté (`App.jsx:355`) | `compte.soi` (`:42`) | les deux | fait | `pages/Parametres.jsx`, `mobile/src/app/(onglets)/compte.jsx` |
| Lire l'emploi du temps du mois | EDT-04 | page connecté (`App.jsx:514`) | — (tout compte connecté) | site | fait | `pages/EdtMensuel.jsx` |

**Le parent** (rôle 8 bis) n'est pas attribuable avant ADM-05 (ADM-01, § 4.1 ; `codes.js:23` le connaît, l'attribution le refuse). Son espace vient à l'étape 6 avec VSC-02 à VSC-04 et MOB-05.

## 17. Écarts et questions

### Fonctions sans rôle

Ces fonctions du produit n'ont pas de rôle dans ADM-01 (§ 4.2, § 4.5) ni de droit nommé :

- **Documents (DOC-01 à DOC-03), stages (STA-01 à STA-03), anciens, Bibliothèque (BIB-06)** : codés sur `main`, gardés par `user.role === "admin"` dans leurs services, **sans droit dans `matrice.js`** (question 3).
- **Cahier de textes (COU-13)**, **bibliothèque physique (BIB-13)**, **mémoires et projets de fin d'études (VSC-11)**, **infirmerie (VSC-14)** : à faire, sans rôle désigné (encadrant, bibliothécaire, infirmier ne sont pas des rôles).
- **Tuteur de stage** et **formateur** : viendront avec STA et FOR (ADM-01, § 3 bis). Le tuteur saisit aujourd'hui par un lien sans compte (`App.jsx:179`).
- **Candidat** (INS-01) et **vérificateur d'un document** (DOC-01, `App.jsx:174`) : publics, sans compte, par choix.
- **Salles de travail pour l'étudiant** (RES-02) : à concevoir, aucun droit prévu.

### Rôles sans fonction

- **Intervenant et observateur** : aucun compte ne peut les porter sur `main` (§ 13, § 14).
- **Comptabilité** : une seule fonction sur `main`, l'export des vacataires ; FIN et RHP-01 n'ont que leur plan.
- **Parent** : non attribuable avant ADM-05.

### Écarts relevés, pour le coordinateur

L'état écrit dans le fichier du module ne suit pas `main` :

| Fichier | Il dit | `main` montre |
|---|---|---|
| `ADM-administration.md` | ADM-01 « à faire » ; ADM-11 « code écrit, à relire » | lot a et avenant fusionnés (#395, #435) ; ADM-11 fusionnée (#341) |
| `COU-espace-de-cours.md` | COU-02 « lot a sur branche » ; COU-05 « à faire » ; COU-12 « à relire » | COU-02 fusionnée et masquée (#385 à #387) ; COU-05 fusionnée (#390, #394, #397) ; COU-12 fusionnée (#380) |
| `DOC-documents-verifiables.md` | DOC-01 et DOC-02 « livré en branche » ; DOC-03 « lot 1 en branche » | fusionnées (#419, #464) |
| `EDT-emploi-du-temps.md` | EDT-01, EDT-06 « PR à relire » ; EDT-04 « à faire » | fusionnées (#425, #452, #265) |
| `MOB-application.md` | MOB-06 « à faire » ; MOB-07, MOB-09, MOB-11 « codée » | préchargement fusionné (#470) ; MOB-07 (#393), MOB-09 (#384), MOB-11 (#326, #366) fusionnées |
| `BIB-bibliotheque.md` | BIB-05 « à faire » ; BIB-06 « en attente de fusion » | fusionnées (#252 ; #432) |
| `QUA-qualite-docs.md` | « pas de `SECURITY.md` » | `SECURITY.md` est à la racine (la même page le dit plus haut) |

### Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Les fonctions d'avant le plan du 7 nov. n'ont pas d'identifiant. Faut-il leur en donner ? | Non. Elles restent « *MOD*, existant ». Une fonction qui les modifie prend un identifiant, comme aujourd'hui |
| 2 | Le menu de `main` ne montre que trois profils, alors que la base porte douze rôles. Le PRD doit-il, après le lot d d'ADM-01, décrire les douze menus ? | Oui, à la fusion du lot d : le coordinateur remplace alors la colonne « Garde sur `main` » par les droits branchés |
| 3 | Documents, stages, anciens et Bibliothèque n'ont pas de droit nommé. Faut-il les ajouter à la matrice ? | Oui, par un avenant d'ADM-01 au chef (sécurité) : `documents.delivrer` (SCO), `documents.demander` (ETU), `stages.gerer` (SCO), `bibliotheque.moderer` (PED) ; la signature (DIR) attend DOC |
| 4 | Les surveillances de l'enseignant : la page `/mes-examens` ne l'admet pas, et `examens.lire` non plus, alors qu'ADM-01 lui donne « ses surveillances » (§ 4.2). | Écart à porter au lot c3a d'ADM-01 (#438) : `examens.lire` admet ENS pour ses surveillances, comme INT |
| 5 | Les rôles sans portée sur `main` (SAL, CPT, VIE) sont tenus par le même compte `admin`. Faut-il, pour le pilote, des comptes séparés ? | Non avant le lot b (#437) : sans attribution, un compte séparé est impossible. Le pilote commence avec l'administrateur de l'école, comme aujourd'hui |
| 6 | `seances.viser` (`matrice.js:119`, ENS et INT) n'est admis par aucune ligne de l'annexe des routes : le visa (R384) va à PED*. Que vise l'enseignant ? | À trancher dans le lot c3a d'ADM-01 (#438) : soit le droit sert à fermer l'appel (R259), soit il est retiré de la matrice |
