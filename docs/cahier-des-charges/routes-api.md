<!-- Produit par routes-api.mjs d'après backend/routes/ : ne pas modifier à la main. -->

| Préfixe | Routes | Par verbe | Rôle (fichier) |
|------------------------|--------:|----------------------|----------------------------------------------|
| `/api` | 29 | 12 GET, 9 POST, 5 PUT, 3 DELETE | gérer les supports, sections, appels, présences et cours étudiant. (`espaceCoursRoutes.js`) |
| `/api/.well-known/jwks.json` | 2 | 2 GET | publier les clés publiques et fournir le référentiel avec un jeton. (`integrationRoutes.js`) |
| `/api/activites` | 1 | 1 GET | donner à l'utilisateur les activités proposées dans ses modules. (`activiteRoutes.js`) |
| `/api/affectations` | 9 | 4 GET, 2 POST, 2 PUT, 1 DELETE | lire, vérifier, créer, modifier ou supprimer les séances. (`affectationRoutes.js`) |
| `/api/agenda` | 5 | 3 GET, 2 POST | gérer l'abonnement ICS, publier l'emploi du temps mensuel et servir le flux. (`agendaRoutes.js`) |
| `/api/anciens` | 6 | 3 GET, 1 PUT, 2 DELETE | lire et gérer les fiches d'anciens élèves, avec statistiques pour l'administration. (`ancienRoutes.js`) |
| `/api/annonces` | 11 | 6 GET, 3 POST, 1 PUT, 1 DELETE | lire, publier, relancer, supprimer et joindre des fichiers aux annonces. (`annonceRoutes.js`) |
| `/api/appartenances` | 5 | 3 GET, 1 POST, 1 DELETE | lire et gérer les groupes des étudiants selon les droits. (`appartenirRoutes.js`) |
| `/api/assistant-planification` | 2 | 2 POST | routes de l'assistant de planification (/api/assistant-planification, IAG-02 étape 2). (`assistantPlanificationRoutes.js`) |
| `/api/auth` | 19 | 5 GET, 13 POST, 1 DELETE | gérer la connexion, les sessions, le mot de passe, la double authentification et la passerelle mobile. (`authRoutes.js`) |
| `/api/avis-stage` | 6 | 3 GET, 2 POST, 1 PUT | lire, publier, retirer les avis et gérer leurs photos. (`avisStageRoutes.js`) |
| `/api/bibliotheque` | 9 | 5 GET, 2 POST, 1 PUT, 1 DELETE | lister, déposer, télécharger, modérer et noter les documents. (`bibliothequeRoutes.js`) |
| `/api/bibliotheque/liens` | 4 | 2 GET, 1 POST, 1 PATCH | lire les liens et gérer ceux de l'école avec droit dédié. (`liensBibliothequeRoutes.js`) |
| `/api/calendrier` | 8 | 1 GET, 3 POST, 2 PUT, 2 DELETE | lire les années universitaires et permettre à l'administration de gérer les années, périodes et jours fériés. (`calendrierRoutes.js`) |
| `/api/campus` | 6 | 2 GET, 1 POST, 2 PUT, 1 DELETE | lire les campus et leurs trajets, puis gérer ces données pour l'administration. (`campusRoutes.js`) |
| `/api/classes` | 6 | 1 GET, 3 POST, 1 PUT, 1 DELETE | créer, lire, répondre, clôturer, dépouiller et supprimer les sondages. (`sondageRoutes.js`) |
| `/api/composantes` | 2 | 1 PUT, 1 DELETE | modifier ou supprimer une composante selon les droits sur sa filière. (`composanteRoutes.js`) |
| `/api/conflits` | 8 | 3 GET, 2 POST, 1 PUT, 2 DELETE | lire, créer, résoudre, supprimer et associer les conflits d'affectations. (`conflitRoutes.js`) |
| `/api/conventions-stage` | 8 | 2 GET, 4 POST, 1 PUT, 1 DELETE | créer, lire, modifier, déposer, signer, refuser ou supprimer une convention. (`conventionStageRoutes.js`) |
| `/api/conventions-stage/:id` | 7 | 3 GET, 1 POST, 2 PUT, 1 PATCH | Routes privées de Mon stage : remises, fichiers et fil, sous /api/conventions-stage/:id. (`remisesStageRoutes.js`) |
| `/api/conventions-stage/:id` | 9 | 2 GET, 4 POST, 1 PUT, 2 DELETE | suivre les présences et jalons, choisir le référent et gérer le lien du tuteur. (`suiviStageRoutes.js`) |
| `/api/cours` | 7 | 3 GET, 2 POST, 1 PUT, 1 DELETE | lire les cours et leurs composantes, puis gérer les cours et la maquette selon les droits. (`coursRoutes.js`) |
| `/api/creneaux` | 5 | 2 GET, 1 POST, 1 PUT, 1 DELETE | lire les créneaux et permettre à l'administration de les créer, modifier ou supprimer. (`creneauRoutes.js`) |
| `/api/demandes-documents` | 15 | 6 GET, 8 POST, 1 PUT | créer, suivre, retirer, traiter et délivrer les demandes. (`demandeDocumentRoutes.js`) |
| `/api/demandes-report` | 13 | 5 GET, 2 POST, 1 PUT, 4 PATCH, 1 DELETE | lire, créer, proposer, traiter et confirmer les reports. (`demandeReportRoutes.js`) |
| `/api/devoirs` | 9 | 5 GET, 1 POST, 3 PUT | créer, lister, déposer, lire et noter les énoncés et les copies. (`devoirFichierRoutes.js`) |
| `/api/devoirs` | 7 | 4 GET, 2 POST, 1 DELETE | lire les quiz disponibles, gérer les devoirs quiz et monter les routes des devoirs fichier. (`devoirRoutes.js`) |
| `/api/disponibilites` | 7 | 4 GET, 1 POST, 1 PUT, 1 DELETE | lire, créer, modifier ou supprimer les disponibilités des enseignants. (`disponibiliteRoutes.js`) |
| `/api/documents` | 11 | 5 GET, 5 POST, 1 PUT | gérer les modèles et le registre, puis vérifier sans session par code. (`documentRoutes.js`) |
| `/api/emplois-du-temps` | 8 | 7 GET, 1 POST | lire les séances, préparer le mois et générer le planning. (`emploiDuTempsRoutes.js`) |
| `/api/enseignants` | 12 | 7 GET, 2 POST, 2 PUT, 1 DELETE | lire les profils, les charges, les classes, les compétences et gérer les enseignants. (`enseignantRoutes.js`) |
| `/api/enseignements` | 10 | 2 GET, 4 POST, 2 PUT, 2 DELETE | lire, générer, fusionner, scinder et gérer les services des enseignements. (`enseignementRoutes.js`) |
| `/api/etablissement` | 9 | 4 GET, 1 POST, 3 PUT, 1 DELETE | lire publiquement l'identité et permettre à l'administration de gérer la configuration et le logo. (`etablissementRoutes.js`) |
| `/api/etudiants` | 7 | 2 GET, 3 POST, 1 PUT, 1 DELETE | lire, créer, modifier, supprimer, importer et synchroniser les étudiants selon les droits. (`etudiantRoutes.js`) |
| `/api/evaluations` | 33 | 15 GET, 16 POST, 2 PUT | Routes privées de gestion et de saisie des évaluations du supérieur. (`evaluationRoutes.js`) |
| `/api/evenements` | 10 | 4 GET, 3 POST, 1 PUT, 1 PATCH, 1 DELETE | lire le calendrier, gérer les événements, les périodes saisonnières et leurs fichiers. (`evenementRoutes.js`) |
| `/api/evenements/:id/fichiers` | 4 | 2 GET, 1 PUT, 1 DELETE | lire, déposer et retirer les affiches et pièces privées. (`evenementFichiersRoutes.js`) |
| `/api/examens` | 14 | 7 GET, 3 POST, 2 PUT, 1 PATCH, 1 DELETE | lire les examens et surveillances, puis gérer les épreuves, les surveillants et les impressions. (`examenRoutes.js`) |
| `/api/filieres` | 8 | 3 GET, 2 POST, 1 PUT, 2 DELETE | lire les filières et leurs responsables, puis permettre à l'administration de les gérer. (`filiereRoutes.js`) |
| `/api/generation-automatique` | 9 | 5 GET, 4 POST | lancer le calcul, suivre les sessions et gérer les snapshots. (`generationAutomatiqueRoutes.js`) |
| `/api/groupes` | 6 | 3 GET, 1 POST, 1 PUT, 1 DELETE | lire les groupes et leur arbre, puis gérer les groupes selon les droits sur la filière. (`groupeRoutes.js`) |
| `/api/idees-projet` | 5 | 2 GET, 3 POST | lire les idées publiées, déposer une idée ou demander des idées à l'IA. (`ideeProjetRoutes.js`) |
| `/api/imprevus` | 8 | 2 GET, 6 POST | proposer des créneaux, gérer les absences, remplacements, salles et journées pour l'administration. (`imprevuRoutes.js`) |
| `/api/jeux` | 11 | 5 GET, 4 POST, 1 PUT, 1 DELETE | gérer le profil, la progression, les défis, les simulations et les propositions pour les enseignants et étudiants. (`jeuxRoutes.js`) |
| `/api/journal-securite` | 2 | 2 GET | permettre à l'administration de lire les événements et leurs filtres. (`journalSecuriteRoutes.js`) |
| `/api/justificatifs` | 10 | 6 GET, 3 POST, 1 DELETE | déposer, lire, retirer et décider des absences selon les droits. (`justificatifRoutes.js`) |
| `/api/moteur/contraintes` | 4 | 3 GET, 1 POST | lire les gabarits et profils, puis vérifier les contraintes pour l'administration. (`moteurContraintesRoutes.js`) |
| `/api/moteur/valeurs` | 9 | 4 GET, 5 POST | lire les réglages et gérer les versions du moteur pour l'administration. (`moteurValeursRoutes.js`) |
| `/api/notifications` | 7 | 3 GET, 3 PATCH, 1 DELETE | lire, marquer comme lues ou supprimer les notifications du compte. (`notificationRoutes.js`) |
| `/api/offres-stage` | 7 | 3 GET, 2 POST, 1 PUT, 1 DELETE | routes des offres de stage, avec un droit nommé pour les lectures privées et une fiche publique par jeton. (`offreStageRoutes.js`) |
| `/api/oidc` | 1 | 1 GET | interaction avec session optionnelle, puis découverte, autorisation, jetons et fin de session par le fournisseur. (`oidcRoutes.js`) |
| `/api/parametres-planning` | 3 | 1 GET, 1 PUT, 1 DELETE | lire, modifier et réinitialiser les paramètres pour l'administration. (`parametrePlanningRoutes.js`) |
| `/api/passations` | 7 | 3 GET, 3 POST, 1 PUT | rejoindre un quiz, suivre les tentatives, enregistrer les réponses, rendre la copie et lire les médias. (`passationRoutes.js`) |
| `/api/preparation` | 2 | 1 GET, 1 POST | lire la préparation du semestre et relancer les calculs selon les droits. (`preparationRoutes.js`) |
| `/api/presences` | 19 | 8 GET, 8 POST, 2 PUT, 1 DELETE | gérer les appels, les vérifications, les présences et les changements de téléphone. (`presenceRoutes.js`) |
| `/api/presences/seances/:id/hors-ligne` | 4 | 1 GET, 3 POST | préparer, déverrouiller et envoyer les données hors ligne. (`appelHorsLigneRoutes.js`) |
| `/api/projets-filiere` | 11 | 6 GET, 3 PUT, 2 PATCH | Sous-routes privées des livrables, sur le même montage authentifié et CSRF que VSC-15. (`livrablesProjetsFiliereRoutes.js`) |
| `/api/projets-filiere` | 8 | 3 GET, 1 POST, 1 PUT, 1 PATCH, 2 DELETE | API privée des projets de filière, y compris le dépôt brut après contrôle de la portée. (`projetsFiliereRoutes.js`) |
| `/api/push-tokens` | 2 | 1 POST, 1 DELETE | enregistrer ou supprimer le jeton push du compte connecté. (`pushTokenRoutes.js`) |
| `/api/questions-classe` | 13 | 7 GET, 3 POST, 1 PATCH, 2 DELETE | lire, publier, répondre, signaler et modérer les fils de discussion. (`questionsClasseRoutes.js`) |
| `/api/quiz` | 8 | 5 GET, 2 POST, 1 PUT | recevoir le webhook signé, lire la configuration et lancer ou suivre les parties. (`quizRoutes.js`) |
| `/api/quiz-direct` | 7 | 3 GET, 4 POST | lancer, piloter, rejoindre et répondre aux parties du Studio. (`quizDirectRoutes.js`) |
| `/api/quiz-ia` | 7 | 3 GET, 3 POST, 1 PUT | vérifier la disponibilité, générer des quiz, relire les brouillons et les créer dans ClassQuiz. (`quizIaRoutes.js`) |
| `/api/reservations` | 7 | 2 GET, 2 POST, 3 PATCH | consulter, vérifier, créer, valider, refuser ou annuler les réservations pour l'administration. (`reservationRoutes.js`) |
| `/api/salles` | 8 | 4 GET, 2 POST, 1 PUT, 1 DELETE | lire les salles et leur référentiel, puis créer, modifier, supprimer ou importer les salles. (`salleRoutes.js`) |
| `/api/services` | 2 | 1 GET, 1 PATCH | lire les services proposés à l'enseignant et répondre à une proposition. (`serviceRoutes.js`) |
| `/api/sessions-jeu` | 11 | 3 GET, 6 POST, 1 PUT, 1 DELETE | lancer, suivre, piloter, rejoindre et répondre aux sessions de jeu en classe. (`sessionJeuRoutes.js`) |
| `/api/statistiques` | 11 | 11 GET | lire les occupations, charges, tableaux de bord, KPI et compteurs d'usage pour l'administration. (`statistiquesRoutes.js`) |
| `/api/studio-planification` | 3 | 2 GET, 1 POST | routes du studio de planification (/api/studio-planification, EDT-09). (`studioPlanificationRoutes.js`) |
| `/api/studio-quiz` | 44 | 14 GET, 16 POST, 9 PUT, 5 DELETE | gérer les questionnaires, questions, médias, générations IA, sessions et copies pour les enseignants. (`studioQuizRoutes.js`) |
| `/api/suivi` | 6 | 4 GET, 1 POST, 1 PUT | actualiser les séances, lire l'avancement et confirmer ou écarter les séances à vérifier. (`suiviRoutes.js`) |
| `/api/supervision` | 2 | 2 GET | donner la santé publiquement et les mesures à la sonde avec le jeton X-Supervision-Jeton. (`supervisionRoutes.js`) |
| `/api/users` | 17 | 5 GET, 7 POST, 2 PUT, 3 DELETE | lire, créer, modifier, supprimer, importer, réinitialiser, désactiver, réactiver et anonymiser les comptes. (`userRoutes.js`) |
| — | 6 | 5 GET, 1 POST | **non monté** · lire, créer et filtrer l'historique. (`historiqueAffectationRoutes.js`) |
| **Total des routes montées** | **632** | 278 GET, 205 POST, 73 PUT, 19 PATCH, 57 DELETE | 73 fichiers montés sur 74 |

Table: Les routes de l'API, par fichier de routes : préfixe, nombre, verbes et rôle.
