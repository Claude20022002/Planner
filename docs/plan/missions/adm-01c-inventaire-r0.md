| | |
|---|---|
| De | codex |
| À | coordinateur |
| Date | 2026-12-19 08:55 |
| Type | rapport |
| Mission | ADM-01c, point R0 (3), `docs/plan/missions/adm-01c-reprise-equipe.md` sur `origin/doc/coordination-2026-12-14-soir` |

# ADM-01c · Inventaire des routes sur main

Point de lecture `890e198d8d5dec2117e4dd74bdce06c203d9957d` (HEAD détachée et `origin/main`). **152 routes métier manquent dans l’annexe. Les 418 routes déjà décrites existent toutes sur main.** Les cinq dépendances du message sont intégrées à l’historique local de main. Aucun commit, aucune modification du dépôt, aucun démarrage du serveur. Le périmètre de cette consigne est le rapport hors dépôt.

## 1. Routes absentes et routes disparues

### Comptes

| Mesure | Nombre | Détail |
| --- | --- | --- |
| Déclarations explicites montées dans Express | 597 | Inclut les routeurs imbriqués, les quatre actions concrètes de R276 et les deux traitements du même POST /api/devoirs |
| Couples méthode-chemin explicites distincts | 596 | Les deux traitements de POST /api/devoirs répondent à la même URL. Le sous-routeur traite le corps de type fichier, puis le traitement principal couvre les quiz |
| Périmètre de l’annexe métier | 570 | 596 moins les 26 routes d’entrée ou techniques documentées en § 1.3 |
| Routes déjà décrites dans l’annexe | 418 | 399 lignes numérotées donnent 402 routes après expansion de R276. S’ajoutent 2 routes HTTP de VSC-08 (3 entrées dont deux usages d’une même route) et 14 de DOC-03 |
| Routes métier absentes | 152 | 570 moins 418. Contre-lecture de 0d06663a : 151 arrivées depuis le relevé, et le webhook ClassQuiz existait déjà |
| Routes de l’annexe qui ont disparu | 0 | 418 correspondances sur 418. Aucun changement du libellé des paramètres de ces routes |
| Routes de 0d06663a disparues du serveur actuel | 0 | 429 couples distincts au relevé initial, 596 aujourd’hui, soit 167 nouveaux couples au total |

| Module ou fonction d’origine | Routes absentes |
| --- | --- |
| ADM-01b | 2 |
| BIB · liens d’école | 4 |
| BIB-06 | 9 |
| COU-02 | 8 |
| COU-04 | 13 |
| COU-05 | 2 |
| DOC-01 / DOC-02 | 10 |
| EDT · fichiers d’événements | 4 |
| EDT-02a | 4 |
| EDT-06 | 2 |
| MOB · pastilles | 1 |
| MOB-02 | 1 |
| QUI / ClassQuiz | 1 |
| STA-01 | 7 |
| STA-02 | 17 |
| STA-03 | 11 |
| STA-04 | 6 |
| VSC-03a | 10 |
| VSC-08 | 32 |
| VSC-15 | 8 |
| DOC-03 | 0 · 14 déjà décrites |
| VSC-15b | 0 · serveur dans la branche de #567 |
| FIN-01 | 0 · plan sur main |
| QJE-14a | 0 · plan sur main |
| **Total métier** | 152 |

Le règlement des frais traité dans le catalogue DOC-03 relève de `3c557a57` et de ses routes déjà décrites. FIN-01 est un plan intégré par #316 (`0dce240c`), QJE-14a un plan intégré par #551 (`bf700917`). VSC-15b est distinct de VSC-15 : le diff local de `origin/feat/vsc-15b-livrables-equipes` (`6931d0ba`) porte `livrablesProjetsFiliereRoutes.js`, absent du point de lecture.

### 1.1 Lignes proposées

Les chemins sont ceux du code. « Session » correspond à `authenticateToken`, éventuellement hérité d’un montage parent. « Admin » désigne le rôle de compatibilité `Users.role = admin` quand la garde le teste. Les écritures en navigateur passent aussi les gardes globales de session et CSRF, sauf les entrées de service ou par jeton montées avant elles. Le premier sigle de la proposition désigne l’application propriétaire selon le § 4.5. La suite donne les rôles admis et leur portée. † désigne un nom de droit à valider. Pour les routes déjà soumises à un droit nommé, je reconduis le droit et le contrôle métier observés. Toutes les propositions de changement de droits sont soumises au visa du chef.

### ADM-01b · 2

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/users/:id/roles` | `backend/routes/userRoutes.js:46` · d2361efb | Session · `exigerDroit("comptes.lire")` | SYS · `comptes.lire` · compte de l’école |
| `PUT /api/users/:id/roles` | `backend/routes/userRoutes.js:47` · d2361efb | Session · `exigerDroit("comptes.roles")` | SYS · `comptes.roles` · compte de l’école, attribution à soi interdite |

### BIB · liens d’école · 4

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/bibliotheque/liens` | `backend/routes/liensBibliothequeRoutes.js:40` · 6011a864 | `authenticateToken`, option bibliothèque, `listerLiens` filtre l’audience d’après les rôles | PED · `bibliotheque.liens.lire`† · tout compte, filtre d’audience selon les rôles de l’école |
| `GET /api/bibliotheque/gestion/liens` | `backend/routes/liensBibliothequeRoutes.js:44` · 6011a864 | `authenticateToken`, `exigerDroit("bibliotheque.liens.ecrire")`, option bibliothèque | PED (rubrique) · `bibliotheque.liens.ecrire` · SYS/DIR et école courante |
| `POST /api/bibliotheque/gestion/liens` | `backend/routes/liensBibliothequeRoutes.js:48` · 6011a864 | `authenticateToken`, `exigerDroit("bibliotheque.liens.ecrire")`, option bibliothèque | PED (rubrique) · `bibliotheque.liens.ecrire` · SYS/DIR et école courante |
| `PATCH /api/bibliotheque/gestion/liens/:uid` | `backend/routes/liensBibliothequeRoutes.js:54` · 6011a864 | `authenticateToken`, `exigerDroit("bibliotheque.liens.ecrire")`, option bibliothèque | PED (rubrique) · `bibliotheque.liens.ecrire` · SYS/DIR, lien de l’école |

### BIB-06 · 9

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/bibliotheque/documents` | `backend/routes/bibliothequeRoutes.js:50` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, service · documents selon visibilité | PED · `bibliotheque.documents.lire`† · tout compte, visibilité des documents de l’école |
| `GET /api/bibliotheque/mes-depots` | `backend/routes/bibliothequeRoutes.js:54` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, service · dépôts du compte | PED · `bibliotheque.depots.soi`† · propres dépôts |
| `GET /api/bibliotheque/moderation` | `backend/routes/bibliothequeRoutes.js:58` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, `estModerateur` · admin ou ENS | PED · `bibliotheque.documents.moderer`† · PED dans sa portée définie, valider le cas des dépôts sans filière et la reprise des modérateurs actuels |
| `GET /api/bibliotheque/documents/:uid` | `backend/routes/bibliothequeRoutes.js:62` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, `documentLisible` · visibilité ou propriétaire/modérateur selon statut | PED · `bibliotheque.documents.lire`† · visibilité, propriété ou modération autorisée dans l’école |
| `GET /api/bibliotheque/documents/:uid/telechargement` | `backend/routes/bibliothequeRoutes.js:66` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, service `documentLisible` et état du document | PED · `bibliotheque.documents.lire`† · même visibilité, contrôle spécifique du téléchargement |
| `POST /api/bibliotheque/documents` | `backend/routes/bibliothequeRoutes.js:73` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, limite de dépôt et lecture du corps, compte auteur | PED · `bibliotheque.documents.deposer`† · tout compte, ses dépôts dans l’école |
| `DELETE /api/bibliotheque/documents/:uid` | `backend/routes/bibliothequeRoutes.js:83` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, service · auteur ou admin | PED · `bibliotheque.depots.soi`† / `bibliotheque.documents.moderer`† · auteur ou PED dans la portée à valider |
| `POST /api/bibliotheque/documents/:uid/moderation` | `backend/routes/bibliothequeRoutes.js:89` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, `estModerateur` · admin ou ENS | PED · `bibliotheque.documents.moderer`† · portée de modération à valider |
| `PUT /api/bibliotheque/documents/:uid/note` | `backend/routes/bibliothequeRoutes.js:93` · 5ed817f2, aa94e6b9 | Session · Option bibliothèque, `documentLisible`, publié, autre auteur, note du compte | PED · `bibliotheque.documents.noter`† · document publié lisible, propre note, hors dépôt propre |

### COU-02 · 8

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/devoirs/fichiers` | `backend/routes/devoirFichierRoutes.js:37` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs` et `listerDevoirsFichier` · données selon rôle et cibles | ENS · `devoirs.fichiers.lire`† · ENS ses classes et ETU ses devoirs assignés |
| `GET /api/devoirs/:id/fichier` | `backend/routes/devoirFichierRoutes.js:48` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, service `exigerVisible` · ENS gestionnaire ou ETU visé | ENS · `devoirs.fichiers.lire`† · classe ou affectation du devoir et ETU visé |
| `PUT /api/devoirs/:id/enonce` | `backend/routes/devoirFichierRoutes.js:52` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, `lireCorps`, service `peutGerer` · ENS autorisé | ENS · `devoirs.fichiers.gerer`† · ses devoirs ou ceux qu’il gère dans ses classes |
| `GET /api/devoirs/:id/enonce` | `backend/routes/devoirFichierRoutes.js:56` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, service `exigerVisible` · ENS gestionnaire ou ETU visé | ENS · `devoirs.fichiers.lire`† · même cible que le devoir |
| `PUT /api/devoirs/:id/copie` | `backend/routes/devoirFichierRoutes.js:60` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, `lireCorps`, service `estVise` · ETU visé | ETU · `devoirs.rendre` · sa copie pour un devoir qui lui est assigné |
| `GET /api/devoirs/:id/copie` | `backend/routes/devoirFichierRoutes.js:64` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, service `lireCopie` · copie du compte et contrôles de rôle | ETU · `devoirs.copie.soi`† · copie personnelle de l’ETU visé |
| `GET /api/devoirs/:id/copies/:idUser` | `backend/routes/devoirFichierRoutes.js:68` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, service `lireCopie` · gestionnaire d’un ETU visé ou ETU visé lui-même | ENS · `devoirs.fichiers.gerer`† / `devoirs.copie.soi`† · ENS gestion de la classe, ou ETU soi |
| `PUT /api/devoirs/:id/copies/:idUser/note` | `backend/routes/devoirFichierRoutes.js:72` · 9cc287d6, 76880a99 | Session · `exigerDevoirsFichierActifs`, service `peutGerer` · gestionnaire et rendu de l’ETU ciblé | ENS · `devoirs.fichiers.gerer`† · devoir géré et étudiant visé |

### COU-04 · 13

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/questions-classe/classes/:idCours/:idGroupe` | `backend/routes/questionsClasseRoutes.js:40` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe active et ciblée | ENS · `questions_classe.classe.lire`† · ENS, ETU, couple cours/groupe |
| `GET /api/questions-classe/classes/:idCours/:idGroupe/fils` | `backend/routes/questionsClasseRoutes.js:44` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe active et ciblée | ENS · `questions_classe.classe.lire`† · ENS, ETU, fils visibles dans ce cours/groupe |
| `POST /api/questions-classe/classes/:idCours/:idGroupe/fils` | `backend/routes/questionsClasseRoutes.js:45` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe active et ciblée | ENS · `questions_classe.questions.publier`† · ENS, ETU, classe et propre publication |
| `GET /api/questions-classe/classes/:idCours/:idGroupe/demande` | `backend/routes/questionsClasseRoutes.js:46` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe active et ciblée, reçu personnel | ENS · `questions_classe.questions.publier`† · ENS, ETU, reçu de sa demande dans ce cours/groupe |
| `GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion` | `backend/routes/questionsClasseRoutes.js:47` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe active et ciblée | ENS · `questions_classe.classe.lire`† · ENS, ETU, fil visible dans ce cours/groupe |
| `DELETE /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion` | `backend/routes/questionsClasseRoutes.js:48` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe ciblée et auteur du fil | ENS · `questions_classe.questions.publier`† · ENS, ETU, retrait de sa question |
| `POST /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/reponse` | `backend/routes/questionsClasseRoutes.js:49` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · ENS de la classe active | ENS · `questions_classe.reponses.publier`† · ENS, fil de sa classe |
| `DELETE /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/reponse` | `backend/routes/questionsClasseRoutes.js:50` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · ENS de la classe et auteur | ENS · `questions_classe.reponses.publier`† · ENS, sa réponse dans sa classe |
| `GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/demande` | `backend/routes/questionsClasseRoutes.js:51` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe ciblée, reçu du compte | ENS · `questions_classe.questions.publier`† · ENS, ETU, reçu associé à son compte et au fil |
| `POST /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements` | `backend/routes/questionsClasseRoutes.js:52` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · classe ciblée et fil ou réponse visible | ENS · `questions_classe.signalements.creer`† · ENS, ETU, objet visible de sa classe |
| `GET /api/questions-classe/moderation` | `backend/routes/questionsClasseRoutes.js:53` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · ENS responsable historique, groupes éligibles de ses filières | PED · `questions_classe.signalements.moderer`† · PED*, liste filtrée dans sa portée, maintenir l’accès des responsables repris |
| `GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements/:idSignalement` | `backend/routes/questionsClasseRoutes.js:54` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · ENS responsable historique, filière et classe du fil | PED · `questions_classe.signalements.moderer`† · PED*, signalement de sa portée |
| `PATCH /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements/:idSignalement` | `backend/routes/questionsClasseRoutes.js:55` · a7603fd2, fusion 1501d3f3 | Session · Service COU-04 · ENS responsable historique, filière et classe du fil | PED · `questions_classe.signalements.moderer`† · PED*, signalement de sa portée |

### COU-05 · 2

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `POST /api/supports-cours/:id/ouvrir` | `backend/routes/espaceCoursRoutes.js:108` · b10e9e87, 4fdd75d9 | Session · Service `ouvrirSupport` · droit de lire le support, trace seulement pour ETU du relevé et option active | ENS · `espace_cours.lire` et cibles du support · trace seulement de l’ETU inscrit quand le suivi est actif |
| `GET /api/supports-cours/:id/lecteurs` | `backend/routes/espaceCoursRoutes.js:111` · b10e9e87, 4fdd75d9 | Session · Service `lecteursDuSupport` · ENS autorisé pour la classe, option active | ENS · `espace_cours.lecteurs.lire`† · ENS de la classe, relevé nominatif 90 jours |

### DOC-01 / DOC-02 · 10

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/documents/verification/:code` | `backend/routes/documentRoutes.js:116` · 8fa726fc, a522846a | Public par code, limiteur | SCO · exception vérification publique par code · seuls les champs prévus pour la vérification |
| `GET /api/documents/modeles` | `backend/routes/documentRoutes.js:40` · 8fa726fc, a522846a | Session · Service `exigerAdmin` | SCO · `documents.modeles.lire`† · école, SCO et DIR pour leurs tâches |
| `POST /api/documents/modeles` | `backend/routes/documentRoutes.js:44` · 8fa726fc, a522846a | Session · Service `exigerAdmin` | DIR · `documents.modeles.ecrire`† · école |
| `PUT /api/documents/modeles/:id` | `backend/routes/documentRoutes.js:48` · 8fa726fc, a522846a | Session · Service `exigerAdmin` | DIR · `documents.modeles.ecrire`† · école |
| `GET /api/documents` | `backend/routes/documentRoutes.js:52` · 8fa726fc, a522846a | Session · Service · admin registre de l’école, ETU ses documents | SCO · `documents.registre.lire`† / `documents.soi.lire`† · SCO école, ETU soi |
| `POST /api/documents` | `backend/routes/documentRoutes.js:56` · 8fa726fc, a522846a | Session · Service · admin | SCO · `documents.delivrer`† · école et étudiant cible, signature DIR selon le type à préciser |
| `GET /api/documents/:id` | `backend/routes/documentRoutes.js:70` · 8fa726fc, a522846a | Session · Service · admin ou titulaire du document | SCO · `documents.registre.lire`† / `documents.soi.lire`† · SCO école, titulaire soi |
| `POST /api/documents/:id/revocation` | `backend/routes/documentRoutes.js:75` · 8fa726fc, a522846a | Session · Service · admin, motif et journal | DIR · `documents.revoquer`† · document de son école, motif et journal |
| `POST /api/documents/:id/archive` | `backend/routes/documentRoutes.js:80` · 8fa726fc, a522846a | Session · Service · admin | SCO · `documents.archive.ecrire`† · document de l’école |
| `GET /api/documents/:id/archive` | `backend/routes/documentRoutes.js:89` · 8fa726fc, a522846a | Session · Service · admin | SCO · `documents.archive.lire`† · document de l’école |

### EDT · fichiers d’événements · 4

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/evenements/:id/fichiers` | `backend/routes/evenementFichiersRoutes.js:37` · e2dc78b2, d3d6f65f | Session · Service `peutLireFichiers` · connecté si cible école, sinon ENS/ETU ciblés ou gestionnaire autorisé | PLN · `calendrier.fichiers.lire`† · même ciblage, cible école ouverte à tout compte connecté |
| `GET /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:41` · e2dc78b2, d3d6f65f | Session · Service `peutLireFichiers` · règles de cible identiques, rang du fichier dans l’événement | PLN · `calendrier.fichiers.lire`† · même événement et rang, 404 hors cible |
| `PUT /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:46` · e2dc78b2, d3d6f65f | Session · `requireAdmin` et service `planning.ecrire` sur cible avant lecture du corps | PLN · `calendrier.ecrire` · PLN-é selon A1, maintenir le contrôle de la cible et du rang |
| `DELETE /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:60` · e2dc78b2, d3d6f65f | Session · `requireAdmin` et service `planning.ecrire` sur cible | PLN · `calendrier.ecrire` · PLN-é selon A1, maintenir le contrôle de la cible et du rang |

### EDT-02a · 4

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/evenements/:id/apercu-horaire` | `backend/routes/evenementRoutes.js:36` · 99ca6fec | Session · `requireAdmin` · aperçu nominatif | PLN · `calendrier.periodes.verifier`† · PLN-é, période et séances de l’école |
| `GET /api/evenements/:id/apercu-horaire/proposition` | `backend/routes/evenementRoutes.js:37` · 99ca6fec | Session · `requireAdmin` · proposition de résolution | PLN · `calendrier.periodes.verifier`† · PLN-é, période et séances de l’école |
| `POST /api/evenements/:id/apercu-horaire/a-reprogrammer` | `backend/routes/evenementRoutes.js:39` · 99ca6fec | Session · `requireAdmin` · période confirmée et séances concernées | PLN · `calendrier.ecrire` · PLN-é, séances concernées de la période |
| `POST /api/evenements/:id/apercu-horaire/garder` | `backend/routes/evenementRoutes.js:40` · 99ca6fec | Session · `requireAdmin` · période confirmée et séances concernées | PLN · `calendrier.ecrire` · PLN-é, séances concernées de la période |

### EDT-06 · 2

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/examens/:id/convocations` | `backend/routes/examenRoutes.js:41` · 798bfe13 | Session · `requireAdmin` · export des convocations par examen | PLN · `examens.imprimer`† · PLN-é, DIR/SCO si validé, examen de l’école et données d’impression nécessaires |
| `GET /api/examens/:id/emargement` | `backend/routes/examenRoutes.js:42` · 798bfe13 | Session · `requireAdmin` · export de la liste d’émargement par examen | PLN · `examens.imprimer`† · même portée, liste nominative réservée aux rôles validés |

### MOB · pastilles · 1

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `PATCH /api/notifications/lire` | `backend/routes/notificationRoutes.js:27` · 094a38c0 | Session · `marquerListeCommeLue` · compte de session | Commun · `notifications.soi` · propres notifications uniquement |

### MOB-02 · 1

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/emplois-du-temps/enseignant/moi` | `backend/routes/emploiDuTempsRoutes.js:25` · ed48fca5 | Session · `requireRole("enseignant")` · compte de session, co-enseignement inclus | PLN · `planning.enseignant.soi`† · ENS et INT, leurs seules séances conformément à A6 |

### QUI / ClassQuiz · 1

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `POST /api/quiz/webhook` | `backend/routes/quizRoutes.js:28` · 0c6e1c4d, 95416c91 | Webhook ClassQuiz activé, signature de service vérifiée, aucune session | ENS (application) · exception service ClassQuiz signé · école et partie du webhook |

### STA-01 · 7

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/offres-stage/publiques/:jeton` | `backend/routes/offreStageRoutes.js:76` · e6ff93a4 | Public par jeton de partage, offre publiée, limiteur | SCO · exception lien de partage · seule offre publiée liée au jeton |
| `GET /api/offres-stage` | `backend/routes/offreStageRoutes.js:34` · e6ff93a4 | Session · Service `offresVisibles` · ETU offres publiées, admin toutes, ENS responsable filtré | SCO · `stages.offres.lire`† · SCO école, ENS référent de filière dans sa filière, ETU offres publiées |
| `POST /api/offres-stage` | `backend/routes/offreStageRoutes.js:38` · e6ff93a4 | Session · Service `droitsDe` · admin ou ENS responsable de filière | SCO · `stages.offres.ecrire`† · SCO école, ENS responsable dans sa filière |
| `GET /api/offres-stage/:id` | `backend/routes/offreStageRoutes.js:42` · e6ff93a4 | Session · Service `detailOffre` · ETU publié, administration ou responsable selon filière | SCO · `stages.offres.lire`† · SCO école, ENS responsable de la filière, ETU offre publiée |
| `PUT /api/offres-stage/:id` | `backend/routes/offreStageRoutes.js:46` · e6ff93a4 | Session · Service `offreModifiable` · admin ou ENS auteur et filière autorisée | SCO · `stages.offres.ecrire`† · SCO école, ENS auteur dans sa filière |
| `POST /api/offres-stage/:id/publication` | `backend/routes/offreStageRoutes.js:50` · e6ff93a4 | Session · Service `offreModifiable` · admin ou ENS auteur et filière autorisée | SCO · `stages.offres.ecrire`† · même portée, état de publication contrôlé |
| `DELETE /api/offres-stage/:id` | `backend/routes/offreStageRoutes.js:54` · e6ff93a4 | Session · Service `offreModifiable` · admin ou ENS auteur et filière autorisée | SCO · `stages.offres.ecrire`† · même portée, offre non publiée |

### STA-02 · 17

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/suivi-stage/p/:jeton` | `backend/routes/suiviStageRoutes.js:93` · a1bd807a | Public par jeton tuteur, `limiteurSuivi`, `sansCache` | SCO · exception jeton tuteur · lecture limitée à la convention signée désignée |
| `PUT /api/suivi-stage/p/:jeton/presences` | `backend/routes/suiviStageRoutes.js:97` · a1bd807a | Public par jeton tuteur, `limiteurSuivi`, `sansCache` | SCO · exception jeton tuteur · déclarations de la seule convention signée désignée |
| `GET /api/conventions-stage` | `backend/routes/conventionStageRoutes.js:36` · 9e092977 | Session · Service · admin, ENS responsable dans sa filière, ETU soi | SCO · `stages.conventions.lire`† · SCO école, ENS responsable de filière, ETU soi |
| `POST /api/conventions-stage` | `backend/routes/conventionStageRoutes.js:40` · 9e092977 | Session · Service · ETU, pour soi | SCO · `stages.conventions.soi`† · ETU titulaire du compte |
| `GET /api/conventions-stage/:id` | `backend/routes/conventionStageRoutes.js:44` · 9e092977 | Session · Service · admin, ENS responsable dans sa filière, ETU soi | SCO · `stages.conventions.lire`† · même convention et même portée |
| `PUT /api/conventions-stage/:id` | `backend/routes/conventionStageRoutes.js:48` · 9e092977 | Session · Service · ETU propriétaire, état modifiable | SCO · `stages.conventions.soi`† · ETU et convention propre modifiable |
| `POST /api/conventions-stage/:id/depot` | `backend/routes/conventionStageRoutes.js:52` · 9e092977 | Session · Service · ETU propriétaire, état compatible | SCO · `stages.conventions.soi`† · ETU et convention propre déposée |
| `POST /api/conventions-stage/:id/signature` | `backend/routes/conventionStageRoutes.js:56` · 9e092977 | Session · Service `peutSigner` · admin ou ENS responsable de la filière de la convention | SCO · `stages.conventions.signer`† · gestion SCO de l’école, préserver le signataire de la filière, arbitrage du rôle de signature |
| `POST /api/conventions-stage/:id/refus` | `backend/routes/conventionStageRoutes.js:60` · 9e092977 | Session · Service `peutSigner` · admin ou ENS responsable de la filière de la convention | SCO · `stages.conventions.signer`† · même portée et motif |
| `DELETE /api/conventions-stage/:id` | `backend/routes/conventionStageRoutes.js:64` · 9e092977 | Session · Service · propriétaire, état supprimable | SCO · `stages.conventions.soi`† · ETU et propre convention selon l’état |
| `GET /api/conventions-stage/:id/suivi` | `backend/routes/suiviStageRoutes.js:41` · a1bd807a | Session · Service `accesConvention` · admin, ETU propriétaire, ENS référent désigné ou responsable de filière | SCO · `stages.suivi.lire`† · école pour SCO, référent désigné ou responsable de la filière, ETU soi |
| `POST /api/conventions-stage/:id/presences` | `backend/routes/suiviStageRoutes.js:45` · a1bd807a | Session · Service `accesConvention` en écriture · admin, ENS référent ou responsable de filière | SCO · `stages.suivi.ecrire`† · école pour SCO, référent désigné ou responsable de la filière |
| `DELETE /api/conventions-stage/:id/presences/:idPresence` | `backend/routes/suiviStageRoutes.js:49` · a1bd807a | Session · Service `accesConvention` en écriture · admin, ENS référent ou responsable de filière | SCO · `stages.suivi.ecrire`† · même convention et présence |
| `POST /api/conventions-stage/:id/jalons/:type` | `backend/routes/suiviStageRoutes.js:53` · a1bd807a | Session · Service `accesConvention` en écriture · admin, ENS référent ou responsable de filière | SCO · `stages.suivi.ecrire`† · même convention et jalon |
| `POST /api/conventions-stage/:id/referent` | `backend/routes/suiviStageRoutes.js:57` · a1bd807a | Session · Service `choisirReferent` · admin | SCO · `stages.referent.designation`† · convention et compte éligible de l’école |
| `POST /api/conventions-stage/:id/lien-suivi` | `backend/routes/suiviStageRoutes.js:61` · a1bd807a | Session · Service `accesConvention` en écriture · admin, ENS référent ou responsable de filière | SCO · `stages.suivi.lien`† · même convention signée |
| `DELETE /api/conventions-stage/:id/lien-suivi` | `backend/routes/suiviStageRoutes.js:65` · a1bd807a | Session · Service `accesConvention` en écriture · admin, ENS référent ou responsable de filière | SCO · `stages.suivi.lien`† · même convention |

### STA-03 · 11

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/avis-stage` | `backend/routes/avisStageRoutes.js:28` · 9200b23a | Session · Service · avis publiés, compte connecté | SCO · `stages.avis.lire`† · avis publiés de l’école, tout compte connecté |
| `POST /api/avis-stage` | `backend/routes/avisStageRoutes.js:32` · 9200b23a | Session · Service · compte connecté, consentement, filière si ETU | SCO · `stages.avis.deposer`† · propre contribution dans l’école, mêmes comptes connectés et consentement |
| `GET /api/avis-stage/:id` | `backend/routes/avisStageRoutes.js:36` · 9200b23a | Session · Service · avis publié | SCO · `stages.avis.lire`† · avis publié de l’école |
| `PUT /api/avis-stage/:id/photo` | `backend/routes/avisStageRoutes.js:42` · 9200b23a | Session · `lirePhoto` puis protection de `avisModifiable` · auteur ou admin | SCO · `stages.avis.photo`† · auteur ou SCO de l’école, même avis |
| `GET /api/avis-stage/:id/photo` | `backend/routes/avisStageRoutes.js:51` · 9200b23a | Session · Service `lienPhoto` · avis publié, pièce associée | SCO · `stages.avis.lire`† · photo de l’avis publié |
| `POST /api/avis-stage/:id/retrait` | `backend/routes/avisStageRoutes.js:55` · 9200b23a | Session · Service · auteur ou admin | SCO · `stages.avis.retirer`† · auteur ou SCO de l’école |
| `GET /api/idees-projet` | `backend/routes/ideeProjetRoutes.js:24` · 9200b23a | Session · Service · liste des idées publiées de l’école | SCO · `stages.idees.lire`† · idées publiées, tout compte connecté |
| `POST /api/idees-projet` | `backend/routes/ideeProjetRoutes.js:28` · 9200b23a | Session · Service · auteur du dépôt égal au compte connecté | SCO · `stages.idees.deposer`† · propre dépôt de l’école, mêmes comptes connectés |
| `POST /api/idees-projet/ia` | `backend/routes/ideeProjetRoutes.js:33` · 9200b23a | Session · Service · quota par compte et options IA, compte connecté | SCO · `stages.idees.ia`† · compte et quota propres, option IA de l’école |
| `GET /api/idees-projet/credits` | `backend/routes/ideeProjetRoutes.js:37` · 9200b23a | Session · Service · quota du compte connecté | SCO · `stages.idees.ia`† · lire uniquement son quota |
| `POST /api/idees-projet/:id/retrait` | `backend/routes/ideeProjetRoutes.js:41` · 9200b23a | Session · Service · auteur ou admin | SCO · `stages.idees.retirer`† · auteur ou SCO de l’école |

### STA-04 · 6

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/anciens` | `backend/routes/ancienRoutes.js:22` · 2f701d32 | Session · Service · fiches non retirées, tout compte connecté | SCO · `stages.anciens.lire`† · fiches partagées dans l’école |
| `GET /api/anciens/moi` | `backend/routes/ancienRoutes.js:26` · 2f701d32 | Session · Service · fiche par `id_user` de session | SCO · `stages.anciens.soi`† · propre fiche, compte connecté |
| `PUT /api/anciens/moi` | `backend/routes/ancienRoutes.js:30` · 2f701d32 | Session · Service · fiche du compte, consentement | SCO · `stages.anciens.soi`† · propre fiche, consentement |
| `DELETE /api/anciens/moi` | `backend/routes/ancienRoutes.js:35` · 2f701d32 | Session · Service · fiche du compte | SCO · `stages.anciens.soi`† · propre fiche |
| `GET /api/anciens/statistiques` | `backend/routes/ancienRoutes.js:39` · 2f701d32 | Session · `requireAdmin` | SCO · `stages.anciens.statistiques`† · agrégats de l’école |
| `DELETE /api/anciens/:idUser` | `backend/routes/ancienRoutes.js:43` · 2f701d32 | Session · `requireAdmin` | SCO · `stages.anciens.moderer`† · fiche de l’école |

### VSC-03a · 10

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/justificatifs/absences` | `backend/routes/justificatifRoutes.js:65` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.deposer")` | VIE (rubrique) · `justificatifs.deposer` · ETU, ses absences |
| `GET /api/justificatifs/mes` | `backend/routes/justificatifRoutes.js:70` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.deposer")` | VIE (rubrique) · `justificatifs.deposer` · ETU, ses dépôts |
| `POST /api/justificatifs` | `backend/routes/justificatifRoutes.js:75` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.deposer")`, limiteur | VIE (rubrique) · `justificatifs.deposer` · ETU et ses séances justifiables |
| `GET /api/justificatifs/file` | `backend/routes/justificatifRoutes.js:80` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.traiter")` | VIE (rubrique) · `justificatifs.traiter` · SCO, file de l’école |
| `GET /api/justificatifs/guichet/etudiants` | `backend/routes/justificatifRoutes.js:86` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.traiter")` | VIE (rubrique) · `justificatifs.traiter` · SCO, recherche dans l’école |
| `GET /api/justificatifs/guichet/absences` | `backend/routes/justificatifRoutes.js:91` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.traiter")` | VIE (rubrique) · `justificatifs.traiter` · SCO, absences de l’étudiant cible de l’école |
| `POST /api/justificatifs/guichet` | `backend/routes/justificatifRoutes.js:96` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.traiter")`, limiteur | VIE (rubrique) · `justificatifs.traiter` · SCO, dépôt au guichet de l’école |
| `DELETE /api/justificatifs/:id` | `backend/routes/justificatifRoutes.js:101` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.deposer")`, propriétaire et état | VIE (rubrique) · `justificatifs.deposer` · ETU, propre dépôt retirable |
| `GET /api/justificatifs/:id/fichier` | `backend/routes/justificatifRoutes.js:106` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `aDroit` déposer ou traiter, service vérifie la propriété ou le mandat | VIE (rubrique) · `justificatifs.deposer` / `justificatifs.traiter` · ETU soi, SCO de l’école |
| `POST /api/justificatifs/:id/decision` | `backend/routes/justificatifRoutes.js:116` · 79e1be90, d1a199f4 | Session · `exigerJustificatifsActifs`, `exigerDroit("justificatifs.traiter")` | VIE (rubrique) · `justificatifs.traiter` · SCO, décision sur un dépôt de l’école |

### VSC-08 · 32

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/evaluations/contextes` | `backend/routes/evaluationRoutes.js:50` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `POST /api/evaluations/contextes` | `backend/routes/evaluationRoutes.js:51` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.maquette.ecrire")` via `ecrire`, contrôles VSC-08 | PED · `notes.maquette.ecrire` · PED* · contexte dans sa filière et son niveau |
| `GET /api/evaluations/contextes/:contexte` | `backend/routes/evaluationRoutes.js:52` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `GET /api/evaluations/contextes/:contexte/maquette` | `backend/routes/evaluationRoutes.js:56` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `GET /api/evaluations/contextes/:contexte/types-epreuve` | `backend/routes/evaluationRoutes.js:58` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("notes.maquette.ecrire")` via `lire`, contrôles VSC-08 | PED · `notes.maquette.ecrire` · PED* · contexte dans sa filière et son niveau |
| `GET /api/evaluations/types-epreuve` | `backend/routes/evaluationRoutes.js:62` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("parametres.modifier")` via `lire`, contrôles VSC-08 | DIR · `parametres.modifier` · DIR · catalogue de l’école |
| `POST /api/evaluations/types-epreuve` | `backend/routes/evaluationRoutes.js:63` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("parametres.modifier")` via `ecrire`, contrôles VSC-08 | DIR · `parametres.modifier` · DIR · catalogue de l’école |
| `POST /api/evaluations/types-epreuve/initialisation` | `backend/routes/evaluationRoutes.js:64` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("parametres.modifier")` via `ecrire`, contrôles VSC-08 | DIR · `parametres.modifier` · DIR · catalogue de l’école |
| `PUT /api/evaluations/types-epreuve/:type` | `backend/routes/evaluationRoutes.js:65` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("parametres.modifier")` via `ecrire`, contrôles VSC-08 | DIR · `parametres.modifier` · DIR · catalogue de l’école |
| `POST /api/evaluations/contextes/:contexte/maquette` | `backend/routes/evaluationRoutes.js:66` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.maquette.ecrire")` via `ecrire`, contrôles VSC-08 | PED · `notes.maquette.ecrire` · PED* · contexte dans sa filière et son niveau |
| `GET /api/evaluations/contextes/:contexte/effectif` | `backend/routes/evaluationRoutes.js:67` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `POST /api/evaluations/contextes/:contexte/effectif` | `backend/routes/evaluationRoutes.js:68` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.effectif.ecrire")` via `ecrire`, contrôles VSC-08 | SCO · `notes.effectif.ecrire` · SCO · effectif du contexte de son école |
| `GET /api/evaluations/mes-mandats` | `backend/routes/evaluationRoutes.js:70` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.saisir")` via `lire`, contrôles VSC-08 | ENS · `notes.saisir` · ENS ou INT · titulaire du mandat actif, groupe, épreuve et inscription selon l’acte |
| `GET /api/evaluations/contextes/:contexte/mandats` | `backend/routes/evaluationRoutes.js:71` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `POST /api/evaluations/contextes/:contexte/mandats` | `backend/routes/evaluationRoutes.js:72` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.mandats.gerer")` via `ecrire`, contrôles VSC-08 | PED · `notes.mandats.gerer` · PED* · contexte, épreuve et groupe du mandat |
| `POST /api/evaluations/contextes/:contexte/mandats/:mandat/retrait` | `backend/routes/evaluationRoutes.js:73` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.mandats.gerer")` via `ecrire`, contrôles VSC-08 | PED · `notes.mandats.gerer` · PED* · contexte, épreuve et groupe du mandat |
| `GET /api/evaluations/contextes/:contexte/mandats/:mandat/notes` | `backend/routes/evaluationRoutes.js:75` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.saisir")` via `lire`, contrôles VSC-08 | ENS · `notes.saisir` · ENS ou INT · titulaire du mandat actif, groupe, épreuve et inscription selon l’acte |
| `PUT /api/evaluations/contextes/:contexte/mandats/:mandat/notes/:inscription` | `backend/routes/evaluationRoutes.js:77` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.saisir")` via `ecrire`, contrôles VSC-08 | ENS · `notes.saisir` · ENS ou INT · titulaire du mandat actif, groupe, épreuve et inscription selon l’acte |
| `POST /api/evaluations/contextes/:contexte/mandats/:mandat/remise` | `backend/routes/evaluationRoutes.js:79` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.remettre")` via `ecrire`, contrôles VSC-08 | ENS · `notes.remettre` · ENS ou INT · titulaire du mandat actif, groupe et épreuve |
| `POST /api/evaluations/contextes/:contexte/ouvrir` | `backend/routes/evaluationRoutes.js:81` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.saisie.ouvrir")` via `ecrire`, contrôles VSC-08 | PED · `notes.saisie.ouvrir` · PED* · contexte dans sa portée |
| `POST /api/evaluations/contextes/:contexte/verrouiller` | `backend/routes/evaluationRoutes.js:82` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.saisie.verrouiller")` via `ecrire`, contrôles VSC-08 | PED · `notes.saisie.verrouiller` · PED* · contexte dans sa portée |
| `GET /api/evaluations/contextes/:contexte/jury` | `backend/routes/evaluationRoutes.js:84` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.gestion")` via `lire`, contrôles VSC-08 | PED · `notes.lire.gestion` · SCO, DIR et PED* · contexte et données de gestion autorisées |
| `POST /api/evaluations/contextes/:contexte/jury` | `backend/routes/evaluationRoutes.js:85` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.designer")` via `ecrire`, contrôles VSC-08 | DIR · `notes.jury.designer` · DIR · jury du contexte de son école |
| `POST /api/evaluations/contextes/:contexte/jury/:membre/retrait` | `backend/routes/evaluationRoutes.js:86` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.designer")` via `ecrire`, contrôles VSC-08 | DIR · `notes.jury.designer` · DIR · jury du contexte de son école |
| `GET /api/evaluations/contextes/:contexte/deliberation` | `backend/routes/evaluationRoutes.js:88` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.deliberer")` via `lire`, contrôles VSC-08 | DIR · `notes.jury.deliberer` · DIR ou PED* · membre du jury apte à délibérer, contexte et révision |
| `POST /api/evaluations/contextes/:contexte/deliberation` | `backend/routes/evaluationRoutes.js:89` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.deliberer")` via `ecrire`, contrôles VSC-08 | DIR · `notes.jury.deliberer` · DIR ou PED* · membre du jury apte à délibérer, contexte et révision |
| `POST /api/evaluations/contextes/:contexte/publication` | `backend/routes/evaluationRoutes.js:90` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.publier")` via `ecrire`, contrôles VSC-08 | DIR · `notes.jury.publier` · DIR ou PED* · membre du jury apte à publier, contexte et révision |
| `POST /api/evaluations/contextes/:contexte/reouverture` | `backend/routes/evaluationRoutes.js:91` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.jury.deliberer")` via `ecrire`, contrôles VSC-08 | DIR · `notes.jury.deliberer` · DIR ou PED* · membre du jury apte à délibérer, contexte et révision |
| `POST /api/evaluations/contextes/:contexte/correction` | `backend/routes/evaluationRoutes.js:92` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.correction.ouvrir")` via `ecrire`, contrôles VSC-08 | SCO · `notes.correction.ouvrir` · SCO · contexte dans son école avec maintien de la publication active |
| `GET /api/evaluations/mes-publications` | `backend/routes/evaluationRoutes.js:93` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.siennes")` via `lire`, contrôles VSC-08 | ETU · `notes.lire.siennes` · ETU · ses publications et résultats actifs |
| `GET /api/evaluations/mes-publications/:contexte` | `backend/routes/evaluationRoutes.js:94` · 738b2d2c | Montage `authenticateToken` et `exigerDroit("notes.lire.siennes")` via `lire`, contrôles VSC-08 | ETU · `notes.lire.siennes` · ETU · ses publications et résultats actifs |
| `GET /api/evaluations/mes-epreuves` | `backend/routes/evaluationRoutes.js:95` · f835a3d8 | Montage `authenticateToken` et `exigerDroit("notes.lire.siennes")` via `lire`, contrôles VSC-08 | ETU · `notes.lire.siennes` · ETU · ses publications et résultats actifs |

### VSC-15 · 8

| Route | Source | Accès actuel | Ligne d’annexe proposée |
| --- | --- | --- | --- |
| `GET /api/projets-filiere` | `backend/routes/projetsFiliereRoutes.js:60` · d3d6f65f | Session · Service `filieresGerees` (`planning.ecrire` ou ENS responsable historique) et cibles publiées ENS/ETU | PED (rubrique) · `projets_filiere.lire`† · gestionnaire déjà admis par filière entière, ENS/ETU ciblés sur les publiés |
| `GET /api/projets-filiere/:id` | `backend/routes/projetsFiliereRoutes.js:66` · d3d6f65f | Session · Service `avecProjetVisible` · même gestion ou cible ENS/ETU par groupe/année/cours | PED (rubrique) · `projets_filiere.lire`† · même filière ou cible groupe/année/cours |
| `POST /api/projets-filiere` | `backend/routes/projetsFiliereRoutes.js:70` · d3d6f65f | Session · Service `filieresGerees` · droit `planning.ecrire` sur filière entière ou ENS responsable historique | PED (rubrique) · `projets_filiere.ecrire`† · reconduire les gestionnaires actuels et la portée filière entière |
| `PATCH /api/projets-filiere/:id` | `backend/routes/projetsFiliereRoutes.js:75` · d3d6f65f | Session · `avantCorps` et service · gestionnaire de la filière entière | PED (rubrique) · `projets_filiere.ecrire`† · mêmes gestionnaires et cible cohérente |
| `DELETE /api/projets-filiere/:id` | `backend/routes/projetsFiliereRoutes.js:79` · d3d6f65f | Session · Service · gestionnaire de la filière entière | PED (rubrique) · `projets_filiere.ecrire`† · mêmes gestionnaires et filière |
| `GET /api/projets-filiere/:id/fichiers/:rang` | `backend/routes/projetsFiliereRoutes.js:84` · d3d6f65f | Session · Service `avecProjetVisible` · gestionnaire ou cible publiée ENS/ETU | PED (rubrique) · `projets_filiere.lire`† · même accès au projet et au rang |
| `PUT /api/projets-filiere/:id/fichiers/:rang` | `backend/routes/projetsFiliereRoutes.js:88` · d3d6f65f | Session · `avantCorps` et service · gestionnaire de la filière entière | PED (rubrique) · `projets_filiere.ecrire`† · mêmes gestionnaires, projet et rang |
| `DELETE /api/projets-filiere/:id/fichiers/:rang` | `backend/routes/projetsFiliereRoutes.js:93` · d3d6f65f | Session · Service · gestionnaire de la filière entière | PED (rubrique) · `projets_filiere.ecrire`† · mêmes gestionnaires, projet et rang |

### 1.2 Entrées déjà présentes à compléter dans le test de déclaration

| Entrée de l’annexe | État sur main | Point de contrôle R0 |
| --- | --- | --- |
| R276 · POST /api/quiz-direct/:id/${action} | Quatre POST dans quizDirectRoutes.js:45–47 : suivante, fermer, classement, terminer | Décliner les quatre cas. Le service de pilotage vérifie le propriétaire de la partie |
| R87 · POST /api/devoirs | Deux enregistrements du même couple | Tester séparément le corps fichier et le corps quiz, et le passage au traitement suivant dans le sous-routeur |
| VSC-08 · GET /api/evaluations/contextes/:contexte/candidats | Deux droits existants selon usage, un seul couple | Deux cas métier, mandat et jury |
| VSC-08 · POST /api/documents/releves-academiques | Droit notes.releve.delivrer déjà décrit | Garder ce cas sous le contrat des évaluations |
| DOC-03 · 14 couples, dont 2 réglages de catalogue | Droits de la demande déjà décrits. Les réglages ont encore requireAdmin | Développer les lignes groupées dans le test. Le chef tranche la cible DIR/SYS des réglages si le droit change |

### 1.3 Routes d’entrée et techniques hors table métier

Les 26 couples déclarés dans la source Planner ci-dessous restent documentés comme entrées techniques. Deux sont déclarés dans `app.js` (racine et santé). Les quatre routeurs d’authentification, de supervision, d’intégration et OIDC sont explicitement écartés de la table métier par l’annexe. `historiqueAffectationRoutes.js` figure dans le dépôt et reste démonté, d’après `app.js`.

| Route | Source | Origine | Accès actuel | Proposition pour l’annexe |
| --- | --- | --- | --- | --- |
| `GET /api/oidc/interaction/:uid` | `backend/routes/oidcRoutes.js:27` | QUI / ClassQuiz · 743dc5f3, 95416c91 | Fournisseur et option ClassQuiz actifs, session facultative à l’entrée, interaction valide, rôle de compatibilité autorisé et sécurisation du compte pour accepter | Hors matrice métier · authentification ClassQuiz |
| `GET /api/supervision/sante` | `backend/routes/supervisionRoutes.js:24` | EXP / ME-21 · 554160f6 | Public, état de santé | Hors matrice métier · sonde |
| `GET /api/supervision/mesures` | `backend/routes/supervisionRoutes.js:29` | EXP / ME-21 · 554160f6 | Contrôle du jeton de la sonde, service désactivé sans configuration | Hors matrice métier · sonde |
| `GET /api/auth/csrf-token` | `backend/routes/authRoutes.js:33` | AUTH / MOB · historique `authRoutes.js` | Sans session préalable, délivrance du jeton CSRF | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/login` | `backend/routes/authRoutes.js:36` | AUTH / MOB · historique `authRoutes.js` | Contrôle des identifiants et limiteurs par IP et compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/mfa/verifier` | `backend/routes/authRoutes.js:40` | AUTH / MOB · historique `authRoutes.js` | Défi de connexion MFA et limiteur | Hors matrice métier · compte en authentification ou en session, soi |
| `GET /api/auth/mfa` | `backend/routes/authRoutes.js:42` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/mfa/inscription` | `backend/routes/authRoutes.js:44` | AUTH / MOB · historique `authRoutes.js` | `authRateLimiter` · `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/mfa/confirmation` | `backend/routes/authRoutes.js:45` | AUTH / MOB · historique `authRoutes.js` | `authRateLimiter` · `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/mfa/codes-secours` | `backend/routes/authRoutes.js:46` | AUTH / MOB · historique `authRoutes.js` | `authRateLimiter` · `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/mfa/desactivation` | `backend/routes/authRoutes.js:48` | AUTH / MOB · historique `authRoutes.js` | `authRateLimiter` · `authenticateToken` · service MFA, mot de passe et code | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/logout` | `backend/routes/authRoutes.js:62` | AUTH / MOB · historique `authRoutes.js` | `optionalAuth` et service de déconnexion | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/logout-all` | `backend/routes/authRoutes.js:65` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `GET /api/auth/me` | `backend/routes/authRoutes.js:68` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/change-password` | `backend/routes/authRoutes.js:71` | AUTH / MOB · historique `authRoutes.js` | `authRateLimiter` · `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/refresh` | `backend/routes/authRoutes.js:74` | AUTH / MOB · historique `authRoutes.js` | Service de renouvellement, jeton de session | Hors matrice métier · compte en authentification ou en session, soi |
| `GET /api/auth/sessions` | `backend/routes/authRoutes.js:77` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `DELETE /api/auth/sessions/:sessionId` | `backend/routes/authRoutes.js:80` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/passerelle` | `backend/routes/authRoutes.js:85` | AUTH / MOB · historique `authRoutes.js` | `authenticateToken` · service d’authentification du compte | Hors matrice métier · compte en authentification ou en session, soi |
| `GET /api/auth/passerelle` | `backend/routes/authRoutes.js:86` | AUTH / MOB · historique `authRoutes.js` | Service, code de passerelle à usage unique | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/forgot-password` | `backend/routes/authRoutes.js:89` | AUTH / MOB · historique `authRoutes.js` | Limiteur, demande ou jeton de réinitialisation selon l’acte | Hors matrice métier · compte en authentification ou en session, soi |
| `POST /api/auth/reset-password` | `backend/routes/authRoutes.js:92` | AUTH / MOB · historique `authRoutes.js` | Limiteur, demande ou jeton de réinitialisation selon l’acte | Hors matrice métier · compte en authentification ou en session, soi |
| `GET /api/.well-known/jwks.json` | `backend/routes/integrationRoutes.js:12` | Intégration StudyLib · 46feed67 | Public, clés de vérification | Hors matrice métier · intégration de service |
| `GET /api/integration/referentiel` | `backend/routes/integrationRoutes.js:13` | Intégration StudyLib · 46feed67 | `exigerJetonIntegration`, intégration StudyLib | Hors matrice métier · intégration de service |
| `GET /` | `backend/app.js:275` | API / EXP · historique `app.js` | Public | Hors matrice métier · entrée ou sonde |
| `GET /health` | `backend/app.js:285` | API / EXP · historique `app.js` | Public | Hors matrice métier · entrée ou sonde |

Le montage OIDC délègue aussi des routes au fournisseur, quand ClassQuiz et le fournisseur sont actifs. Groupe d’origine QUI / ClassQuiz, garde de montage `backend/routes/oidcRoutes.js:21`, délégation ligne 72. Le relevé ci-dessous provient des routes et options par défaut de `oidc-provider@9.12.2` (`lib/helpers/initialize_app.js` et `defaults.js`) et des options de `backend/services/oidc/provider.js`. Proposition commune à ces lignes : les conserver dans les exceptions d’authentification ClassQuiz. Les décomptes Express précédents comptent les déclarations applicatives et écartent les routes internes au fournisseur, ainsi que les méthodes implicites Express et les réponses CORS globales.

| Méthode et chemin | Garde du fournisseur |
| --- | --- |
| `GET /api/oidc/auth` | Demande d’autorisation et interaction utilisateur du fournisseur |
| `GET /api/oidc/auth/:uid` | Reprise de l’interaction avec la session du fournisseur |
| `GET, POST, OPTIONS /api/oidc/me` | Jeton d’accès pour les données utilisateur, prévol CORS pour OPTIONS |
| `POST, OPTIONS /api/oidc/token` | Client et habilitation du protocole pour POST, prévol CORS pour OPTIONS |
| `GET, OPTIONS /api/oidc/jwks` | Clés publiques et prévol CORS |
| `GET, OPTIONS /api/oidc/.well-known/openid-configuration` | Découverte publique et prévol CORS |
| `GET, OPTIONS /api/oidc/.well-known/oauth-authorization-server` | Découverte publique et prévol CORS |
| `POST, OPTIONS /api/oidc/token/revocation` | Client du protocole pour la révocation, prévol CORS pour OPTIONS |
| `GET /api/oidc/session/end` | Début de déconnexion du fournisseur |
| `POST /api/oidc/session/end/confirm` | Confirmation de déconnexion du fournisseur |
| `GET /api/oidc/session/end/success` | Confirmation affichée en fin de déconnexion |
| `POST, OPTIONS /api/oidc/request` | Demande d’autorisation poussée du client, prévol CORS pour OPTIONS |

## 2. Lots du § 9 à compléter

Les sous-lots ci-dessous décrivent l’état dans main. La reprise des diffs des anciennes branches pourra couvrir certaines familles. J’ai vérifié leurs fichiers avec les bases prévues dans la fiche de mission. Dans les tables, « R… » renvoie au contrat de l’annexe. Les lignes « ajout » renvoient aux propositions du § 1.1. Les tableaux se recoupent quand une route relève de deux travaux.

### c1 restant · identité, configuration et statistiques (33)

L’identité et la configuration sont **déjà travaillées dans c1a** (`origin/feat/adm-01c1a-comptes-securite`) : le diff contre `1c17095b` contient `etablissementRoutes.js`, les deux fichiers du moteur et `parametrePlanningRoutes.js`. Les **11 statistiques** restent hors de ce diff. Sur main, la portée annuelle de `perimetreStatistiques` concerne la période de calcul. Le droit `statistiques.ecole` de l’observateur à portée école et la contrainte sans nominatif restent à brancher selon V15.

| Annexe | Route | Source | Contrôle actuel | Cible de l’annexe |
| --- | --- | --- | --- | --- |
| R329 | `GET /api/statistiques/salles/occupation` | `backend/routes/statistiquesRoutes.js:27` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, SAL, OBS-é |
| R330 | `GET /api/statistiques/salles/:id/occupation` | `backend/routes/statistiquesRoutes.js:35` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, SAL, OBS-é |
| R331 | `GET /api/statistiques/salles/frequence` | `backend/routes/statistiquesRoutes.js:43` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, SAL, OBS-é |
| R332 | `GET /api/statistiques/activite/heures-creuses` | `backend/routes/statistiquesRoutes.js:51` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, OBS-é |
| R333 | `GET /api/statistiques/activite/pics` | `backend/routes/statistiquesRoutes.js:59` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, OBS-é |
| R334 | `GET /api/statistiques/enseignants/charge` | `backend/routes/statistiquesRoutes.js:67` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, PED*, OBS-é |
| R335 | `GET /api/statistiques/groupes/occupation` | `backend/routes/statistiquesRoutes.js:75` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, OBS-é |
| R336 | `GET /api/statistiques/dashboard` | `backend/routes/statistiquesRoutes.js:83` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, OBS-é |
| R337 | `GET /api/statistiques/kpis` | `backend/routes/statistiquesRoutes.js:91` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, OBS-é |
| R338 | `GET /api/statistiques/usage` | `backend/routes/statistiquesRoutes.js:94` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, SYS |
| R339 | `GET /api/statistiques/usage.csv` | `backend/routes/statistiquesRoutes.js:95` | `authenticateToken` + `requireAdmin` · `perimetreStatistiques` filtre la période ou l’année | DIR, SYS |
| R241 | `GET /api/parametres-planning` | `backend/routes/parametrePlanningRoutes.js:11` | `authenticateToken` + `requireAdmin` · réglages de l’école | DIR, PLN-é |
| R242 | `PUT /api/parametres-planning/:cle` | `backend/routes/parametrePlanningRoutes.js:12` | `authenticateToken` + `requireAdmin` · réglages de l’école | DIR |
| R243 | `DELETE /api/parametres-planning/:cle` | `backend/routes/parametrePlanningRoutes.js:13` | `authenticateToken` + `requireAdmin` · réglages de l’école | DIR |
| R226 | `GET /api/moteur/valeurs` | `backend/routes/moteurValeursRoutes.js:11` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR, PLN-é |
| R227 | `GET /api/moteur/reglages` | `backend/routes/moteurValeursRoutes.js:12` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR, PLN-é |
| R228 | `GET /api/moteur/versions` | `backend/routes/moteurValeursRoutes.js:13` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR, PLN-é |
| R229 | `GET /api/moteur/versions/:id` | `backend/routes/moteurValeursRoutes.js:14` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR, PLN-é |
| R230 | `POST /api/moteur/versions` | `backend/routes/moteurValeursRoutes.js:15` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR |
| R231 | `POST /api/moteur/versions/apercu` | `backend/routes/moteurValeursRoutes.js:16` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR, PLN-é |
| R232 | `POST /api/moteur/versions/:id/appliquer` | `backend/routes/moteurValeursRoutes.js:17` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR |
| R233 | `POST /api/moteur/versions/:id/abandonner` | `backend/routes/moteurValeursRoutes.js:18` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR |
| R234 | `POST /api/moteur/versions/:id/annuler` | `backend/routes/moteurValeursRoutes.js:19` | `authenticateToken` + `requireAdmin` · configuration et versions de l’école | DIR |
| R222 | `GET /api/moteur/gabarits` | `backend/routes/moteurContraintesRoutes.js:10` | `authenticateToken` + `requireAdmin` · configuration de l’école | DIR, PLN-é |
| R223 | `GET /api/moteur/contraintes` | `backend/routes/moteurContraintesRoutes.js:11` | `authenticateToken` + `requireAdmin` · configuration de l’école | DIR, PLN-é |
| R224 | `GET /api/moteur/contraintes/profil` | `backend/routes/moteurContraintesRoutes.js:12` | `authenticateToken` + `requireAdmin` · configuration de l’école | DIR, PLN-é |
| R225 | `POST /api/moteur/contraintes/verifier` | `backend/routes/moteurContraintesRoutes.js:13` | `authenticateToken` + `requireAdmin` · configuration de l’école | DIR, PLN-é |
| R148 | `GET /api/etablissement` | `backend/routes/etablissementRoutes.js:22` | public, identité ou logo | public |
| R149 | `GET /api/etablissement/logo` | `backend/routes/etablissementRoutes.js:26` | public, identité ou logo | public |
| R150 | `GET /api/etablissement/configuration` | `backend/routes/etablissementRoutes.js:34` | `authenticateToken` + `requireAdmin` · école courante | SYS, DIR |
| R151 | `PUT /api/etablissement` | `backend/routes/etablissementRoutes.js:38` | `authenticateToken` + `requireAdmin` · école courante | SYS |
| R152 | `PUT /api/etablissement/logo` | `backend/routes/etablissementRoutes.js:44` | `authenticateToken` + `requireAdmin` · école courante | SYS |
| R153 | `DELETE /api/etablissement/logo` | `backend/routes/etablissementRoutes.js:55` | `authenticateToken` + `requireAdmin` · école courante | SYS |

### c2b · préparation et planification (85)

Les deux routes Préparation sont hors des six diffs attribués. Créneaux est touché par c2a, et Conflits, Événements et Examens par c3a. Le rôle 9 effectif se vérifie aussi dans les services : lecture par portée, choix de la filière et du niveau au niveau de l’objet, portée école pour la génération et les opérations globales. La validation d’une version par la direction reste la fonction EDT-10.

| Annexe | Route | Source | Contrôle actuel | Cible de l’annexe |
| --- | --- | --- | --- | --- |
| R67 | `GET /api/creneaux` | `backend/routes/creneauRoutes.js:22` | `authenticateToken` | connecté |
| R68 | `GET /api/creneaux/:id` | `backend/routes/creneauRoutes.js:25` | `authenticateToken` | connecté |
| R69 | `POST /api/creneaux` | `backend/routes/creneauRoutes.js:28` | `authenticateToken` + `requireAdmin` | PLN-é |
| R70 | `PUT /api/creneaux/:id` | `backend/routes/creneauRoutes.js:38` | `authenticateToken` + `requireAdmin` | PLN-é |
| R71 | `DELETE /api/creneaux/:id` | `backend/routes/creneauRoutes.js:47` | `authenticateToken` + `requireAdmin` | PLN-é |
| R2 | `GET /api/affectations` | `backend/routes/affectationRoutes.js:31` | `authenticateToken` + `requireAdmin` | PLN*, PED*, DIR, SCO, SAL, OBS* |
| R3 | `GET /api/affectations/enseignant/:id_enseignant` | `backend/routes/affectationRoutes.js:34` | `authenticateToken` + `requireOwnResourceOrAdmin("id_enseignant")` | soi, PLN*, PED*, DIR, SCO |
| R4 | `GET /api/affectations/groupe/:id_groupe` | `backend/routes/affectationRoutes.js:41` | `authenticateToken` + `requireGroupAccess("id_groupe")` | étudiant du groupe, personnel, ENS, INT |
| R5 | `POST /api/affectations/verifier` | `backend/routes/affectationRoutes.js:44` | `authenticateToken` + `requireAdmin` | PLN* |
| R6 | `GET /api/affectations/:id` | `backend/routes/affectationRoutes.js:47` | `authenticateToken` · contrôle de l’objet dans le contrôleur/service | connecté (contrôle du contrôleur) |
| R7 | `POST /api/affectations` | `backend/routes/affectationRoutes.js:50` | `authenticateToken` + `requireAdmin` | PLN* |
| R8 | `PUT /api/affectations/:id` | `backend/routes/affectationRoutes.js:58` | `authenticateToken` + `requireAdmin` | PLN* |
| R9 | `PUT /api/affectations/:id/lien-visio` | `backend/routes/affectationRoutes.js:61` | `authenticateToken` + `requireRole("enseignant", "admin")` · service : enseignant de la séance ou admin | ENS, INT (ses séances), PLN* |
| R10 | `DELETE /api/affectations/:id` | `backend/routes/affectationRoutes.js:68` | `authenticateToken` + `requireAdmin` | PLN* |
| R52 | `GET /api/conflits` | `backend/routes/conflitRoutes.js:17` | `authenticateToken` + `requireAdmin` | PLN-é, DIR |
| R53 | `GET /api/conflits/non-resolus/liste` | `backend/routes/conflitRoutes.js:47` | `authenticateToken` + `requireAdmin` | PLN-é, DIR |
| R54 | `GET /api/conflits/:id` | `backend/routes/conflitRoutes.js:72` | `authenticateToken` + `requireAdmin` | PLN-é, DIR |
| R55 | `POST /api/conflits` | `backend/routes/conflitRoutes.js:93` | `authenticateToken` + `requireAdmin` | PLN-é |
| R56 | `PUT /api/conflits/:id` | `backend/routes/conflitRoutes.js:112` | `authenticateToken` + `requireAdmin` | PLN-é |
| R57 | `DELETE /api/conflits/:id` | `backend/routes/conflitRoutes.js:135` | `authenticateToken` + `requireAdmin` | PLN-é |
| R58 | `POST /api/conflits/:id_conflit/affectation/:id_affectation` | `backend/routes/conflitRoutes.js:149` | `authenticateToken` + `requireAdmin` | PLN-é |
| R59 | `DELETE /api/conflits/:id_conflit/affectation/:id_affectation` | `backend/routes/conflitRoutes.js:162` | `authenticateToken` + `requireAdmin` | PLN-é |
| R92 | `GET /api/disponibilites` | `backend/routes/disponibiliteRoutes.js:17` | `authenticateToken` + `requireAdmin` · liste école | PLN-é |
| R93 | `GET /api/disponibilites/enseignant/:id_enseignant` | `backend/routes/disponibiliteRoutes.js:36` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R94 | `GET /api/disponibilites/enseignant/:id_enseignant/indisponibilites` | `backend/routes/disponibiliteRoutes.js:53` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R95 | `GET /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:72` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R96 | `POST /api/disponibilites` | `backend/routes/disponibiliteRoutes.js:108` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| R97 | `PUT /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:130` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| R98 | `DELETE /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:161` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| ajout | `GET /api/emplois-du-temps/enseignant/moi` | `backend/routes/emploiDuTempsRoutes.js:25` | `authenticateToken` + `requireRole("enseignant")` · emploi du temps du compte ENS, co-enseignement compris | voir § 1.1 |
| R99 | `GET /api/emplois-du-temps/enseignant/:id` | `backend/routes/emploiDuTempsRoutes.js:35` | `authenticateToken` + `requireOwnResourceOrAdmin("id")` | soi, personnel, OBS* |
| R100 | `GET /api/emplois-du-temps/groupe/:id` | `backend/routes/emploiDuTempsRoutes.js:43` | `authenticateToken` + `requireGroupAccess("id")` | étudiant du groupe, personnel, ENS, INT, OBS* |
| R101 | `GET /api/emplois-du-temps/moi` | `backend/routes/emploiDuTempsRoutes.js:52` | `authenticateToken` + `requireRole("etudiant")` · étudiant de session, groupes propres | ETU |
| R102 | `GET /api/emplois-du-temps/groupe/:id/mensuel` | `backend/routes/emploiDuTempsRoutes.js:62` | `authenticateToken` + `requireGroupAccess("id")` | étudiant du groupe, personnel, ENS, INT, OBS* |
| R103 | `GET /api/emplois-du-temps/etudiant/:id` | `backend/routes/emploiDuTempsRoutes.js:65` | `authenticateToken` + `requireSelfOrStaff("id")` | soi, personnel, ENS, INT |
| R104 | `GET /api/emplois-du-temps/salle/:id` | `backend/routes/emploiDuTempsRoutes.js:73` | `authenticateToken` | connecté |
| R105 | `POST /api/emplois-du-temps/generer` | `backend/routes/emploiDuTempsRoutes.js:80` | `authenticateToken` + `requireAdmin` | PLN-é |
| R187 | `POST /api/generation-automatique/generer` | `backend/routes/generationAutomatiqueRoutes.js:26` | `authenticateToken` + `requireRole("admin")` | PLN-é |
| R188 | `GET /api/generation-automatique/sessions` | `backend/routes/generationAutomatiqueRoutes.js:29` | `authenticateToken` + `requireRole("admin")` | PLN-é, DIR |
| R189 | `GET /api/generation-automatique/sessions/:id` | `backend/routes/generationAutomatiqueRoutes.js:30` | `authenticateToken` + `requireRole("admin")` | PLN-é, DIR |
| R190 | `POST /api/generation-automatique/sessions/:id/arreter` | `backend/routes/generationAutomatiqueRoutes.js:31` | `authenticateToken` + `requireRole("admin")` | PLN-é |
| R191 | `GET /api/generation-automatique/snapshots` | `backend/routes/generationAutomatiqueRoutes.js:33` | `authenticateToken` + `requireRole("admin")` | PLN-é, DIR |
| R192 | `GET /api/generation-automatique/snapshots/:id` | `backend/routes/generationAutomatiqueRoutes.js:34` | `authenticateToken` + `requireRole("admin")` | PLN-é, DIR |
| R193 | `POST /api/generation-automatique/snapshots/:id/activate` | `backend/routes/generationAutomatiqueRoutes.js:35` | `authenticateToken` + `requireRole("admin")` | PLN-é |
| R194 | `POST /api/generation-automatique/snapshots/:id/rollback` | `backend/routes/generationAutomatiqueRoutes.js:36` | `authenticateToken` + `requireRole("admin")` | PLN-é |
| R36 | `GET /api/calendrier/annees` | `backend/routes/calendrierRoutes.js:20` | `authenticateToken` | connecté |
| R37 | `POST /api/calendrier/annees` | `backend/routes/calendrierRoutes.js:23` | `authenticateToken` + `requireAdmin` | PLN-é |
| R38 | `PUT /api/calendrier/annees/:id` | `backend/routes/calendrierRoutes.js:24` | `authenticateToken` + `requireAdmin` | PLN-é |
| R39 | `DELETE /api/calendrier/annees/:id` | `backend/routes/calendrierRoutes.js:25` | `authenticateToken` + `requireAdmin` | PLN-é |
| R40 | `POST /api/calendrier/annees/:id/feries` | `backend/routes/calendrierRoutes.js:26` | `authenticateToken` + `requireAdmin` | PLN-é |
| R41 | `POST /api/calendrier/annees/:idAnnee/periodes` | `backend/routes/calendrierRoutes.js:28` | `authenticateToken` + `requireAdmin` | PLN-é |
| R42 | `PUT /api/calendrier/periodes/:id` | `backend/routes/calendrierRoutes.js:29` | `authenticateToken` + `requireAdmin` | PLN-é |
| R43 | `DELETE /api/calendrier/periodes/:id` | `backend/routes/calendrierRoutes.js:30` | `authenticateToken` + `requireAdmin` | PLN-é |
| ajout | `GET /api/evenements/:id/fichiers` | `backend/routes/evenementFichiersRoutes.js:37` | `authenticateToken` · service : cible de l’événement ou gestionnaire autorisé | voir § 1.1 |
| ajout | `GET /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:41` | `authenticateToken` · service : cible de l’événement ou gestionnaire autorisé | voir § 1.1 |
| ajout | `PUT /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:46` | `authenticateToken` + `requireAdmin` · service : `planning.ecrire` sur la cible, en plus du rôle admin | voir § 1.1 |
| ajout | `DELETE /api/evenements/:id/fichiers/:rang` | `backend/routes/evenementFichiersRoutes.js:60` | `authenticateToken` + `requireAdmin` · service : `planning.ecrire` sur la cible, en plus du rôle admin | voir § 1.1 |
| R161 | `GET /api/evenements` | `backend/routes/evenementRoutes.js:33` | `authenticateToken` | connecté |
| R162 | `GET /api/evenements/:id` | `backend/routes/evenementRoutes.js:34` | `authenticateToken` | connecté |
| ajout | `GET /api/evenements/:id/apercu-horaire` | `backend/routes/evenementRoutes.js:36` | `authenticateToken` + `requireAdmin` | voir § 1.1 |
| ajout | `GET /api/evenements/:id/apercu-horaire/proposition` | `backend/routes/evenementRoutes.js:37` | `authenticateToken` + `requireAdmin` | voir § 1.1 |
| ajout | `POST /api/evenements/:id/apercu-horaire/a-reprogrammer` | `backend/routes/evenementRoutes.js:39` | `authenticateToken` + `requireAdmin` | voir § 1.1 |
| ajout | `POST /api/evenements/:id/apercu-horaire/garder` | `backend/routes/evenementRoutes.js:40` | `authenticateToken` + `requireAdmin` | voir § 1.1 |
| R163 | `POST /api/evenements` | `backend/routes/evenementRoutes.js:43` | `authenticateToken` + `requireAdmin` | PLN-é |
| R164 | `PUT /api/evenements/:id` | `backend/routes/evenementRoutes.js:44` | `authenticateToken` + `requireAdmin` | PLN-é |
| R165 | `PATCH /api/evenements/:id/confirmer` | `backend/routes/evenementRoutes.js:46` | `authenticateToken` + `requireAdmin` | PLN-é |
| R166 | `DELETE /api/evenements/:id` | `backend/routes/evenementRoutes.js:47` | `authenticateToken` + `requireAdmin` | PLN-é |
| R167 | `GET /api/examens/mes-surveillances` | `backend/routes/examenRoutes.js:26` | `authenticateToken` + `requireAdmin` · service filtre les surveillances du compte | personnel désigné surveillant |
| R168 | `GET /api/examens/mes-examens` | `backend/routes/examenRoutes.js:27` | `authenticateToken` + `requireRole("etudiant")` | ETU |
| R169 | `GET /api/examens/surveillances/charge` | `backend/routes/examenRoutes.js:28` | `authenticateToken` + `requireAdmin` · service de charge nominative | PLN-é, DIR, SCO |
| R170 | `GET /api/examens` | `backend/routes/examenRoutes.js:31` | `authenticateToken` + `requireAdmin` | PLN-é, DIR, SCO |
| R171 | `POST /api/examens/verifier` | `backend/routes/examenRoutes.js:32` | `authenticateToken` + `requireAdmin` | PLN-é |
| R172 | `POST /api/examens` | `backend/routes/examenRoutes.js:33` | `authenticateToken` + `requireAdmin` | PLN-é |
| R173 | `GET /api/examens/:id` | `backend/routes/examenRoutes.js:34` | `authenticateToken` + `requireAdmin` | PLN-é, DIR, SCO |
| R174 | `PUT /api/examens/:id` | `backend/routes/examenRoutes.js:35` | `authenticateToken` + `requireAdmin` | PLN-é |
| R175 | `DELETE /api/examens/:id` | `backend/routes/examenRoutes.js:36` | `authenticateToken` + `requireAdmin` | PLN-é |
| R176 | `POST /api/examens/:id/surveillants/auto` | `backend/routes/examenRoutes.js:37` | `authenticateToken` + `requireAdmin` · service : seuls les comptes `admin` sont éligibles à la surveillance | PLN-é |
| R177 | `PUT /api/examens/:id/surveillants` | `backend/routes/examenRoutes.js:38` | `authenticateToken` + `requireAdmin` · service : seuls les comptes `admin` sont éligibles à la surveillance | PLN-é |
| R178 | `PATCH /api/examens/:id/publier` | `backend/routes/examenRoutes.js:39` | `authenticateToken` + `requireAdmin` | PLN-é |
| ajout | `GET /api/examens/:id/convocations` | `backend/routes/examenRoutes.js:41` | `authenticateToken` + `requireAdmin` · impression d’un examen de l’école | voir § 1.1 |
| ajout | `GET /api/examens/:id/emargement` | `backend/routes/examenRoutes.js:42` | `authenticateToken` + `requireAdmin` · impression d’un examen de l’école | voir § 1.1 |
| R251 | `GET /api/preparation` | `backend/routes/preparationRoutes.js:12` | `authenticateToken` + `requireAdminOuResponsable` · la liste est filtrée aux filières gérées pour le responsable | PED*, DIR, OBS* |
| R252 | `POST /api/preparation/relancer` | `backend/routes/preparationRoutes.js:13` | `authenticateToken` + `requireAdminOuResponsable` + `autoriserFiliere(filiereDuCorps)` · `autoriserFiliere(filiereDuCorps)` contrôle la cible, plus contrôle dans le service | PED* |
| R13 | `POST /api/agenda/edt-mensuel/publier` | `backend/routes/agendaRoutes.js:26` | `authenticateToken` · service d’envoi mensuel, `admin` ou responsable de filière selon opération | PLN* |
| R14 | `GET /api/agenda/edt-mensuel/etat` | `backend/routes/agendaRoutes.js:30` | `authenticateToken` · service d’envoi mensuel, `admin` ou responsable de filière selon opération | PLN*, DIR |

### c3c · présences, annonces, surveillants et intervenant (162)

Le tableau contient les **119 lignes numérotées qui citent INT** (A6, V14), les routes de leurs familles qui exigent aussi une relecture, et les routes de présences, d’annonces et de gestion des surveillants. R276 est détaillée en quatre couples. La partie Jeux/Passations/Sessions de jeu existe dans le diff c3d. Les surveillants sont dans le diff c3a pour les routes Examens, et la détermination du personnel doit également évoluer dans le service. Les supports et lectures de la classe sont à réconcilier avec c3b. L’intervenant ne reçoit aucun des accès IA ou à quota listés par V14.

| Annexe | Route | Source | Contrôle actuel | Cible de l’annexe |
| --- | --- | --- | --- | --- |
| ajout | `POST /api/quiz/webhook` | `backend/routes/quizRoutes.js:28` | ClassQuiz activé, vérification d’une signature de service | voir § 1.1 |
| R106 | `GET /api/enseignants` | `backend/routes/enseignantRoutes.js:34` | `authenticateToken` + `requireEnseignant` · contrôle du rôle, du compte ou des classes selon le contrôleur | ENS, INT, DIR, SCO, PED, PLN, SAL |
| R108 | `GET /api/enseignants/mes-classes` | `backend/routes/enseignantRoutes.js:46` | `authenticateToken` + `requireRole("enseignant")` · contrôle du rôle, du compte ou des classes selon le contrôleur | ENS, INT |
| R4 | `GET /api/affectations/groupe/:id_groupe` | `backend/routes/affectationRoutes.js:41` | `authenticateToken` + `requireGroupAccess("id_groupe")` | étudiant du groupe, personnel, ENS, INT |
| R9 | `PUT /api/affectations/:id/lien-visio` | `backend/routes/affectationRoutes.js:61` | `authenticateToken` + `requireRole("enseignant", "admin")` · service : enseignant de la séance ou admin | ENS, INT (ses séances), PLN* |
| R75 | `POST /api/demandes-report/propositions` | `backend/routes/demandeReportRoutes.js:43` | `authenticateToken` + `requireEnseignant` · service selon demandeur, séance ou décision | ENS, INT (ses séances), SCO |
| R78 | `POST /api/demandes-report` | `backend/routes/demandeReportRoutes.js:50` | `authenticateToken` + `requireEnseignant` · service selon demandeur, séance ou décision | ENS, INT (ses séances), SCO |
| R79 | `PUT /api/demandes-report/:id` | `backend/routes/demandeReportRoutes.js:53` | `authenticateToken` + `requireEnseignant` · service selon demandeur, séance ou décision | ENS, INT (ses séances), SCO |
| R80 | `DELETE /api/demandes-report/:id` | `backend/routes/demandeReportRoutes.js:54` | `authenticateToken` + `requireEnseignant` · service selon demandeur, séance ou décision | ENS, INT (ses séances), SCO |
| R82 | `PATCH /api/demandes-report/:id/confirmer` | `backend/routes/demandeReportRoutes.js:60` | `authenticateToken` + `requireEnseignant` · service selon demandeur, séance ou décision | ENS, INT (ses séances), SCO |
| R93 | `GET /api/disponibilites/enseignant/:id_enseignant` | `backend/routes/disponibiliteRoutes.js:36` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R94 | `GET /api/disponibilites/enseignant/:id_enseignant/indisponibilites` | `backend/routes/disponibiliteRoutes.js:53` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R95 | `GET /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:72` | `authenticateToken` + `requireEnseignant` · le rôle suffit à la lecture. Contrôle de propriété à ajouter selon R93–R95 | ENS, INT (soi), PLN-é |
| R96 | `POST /api/disponibilites` | `backend/routes/disponibiliteRoutes.js:108` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| R97 | `PUT /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:130` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| R98 | `DELETE /api/disponibilites/:id` | `backend/routes/disponibiliteRoutes.js:161` | `authenticateToken` + `requireEnseignant` · écriture limitée à soi pour ENS, admin pour l’école | ENS, INT (soi), PLN-é |
| R30 | `GET /api/appartenances/etudiant/:id_etudiant` | `backend/routes/appartenirRoutes.js:92` | `authenticateToken` + `requireSelfOrStaff("id_etudiant")` · contrôle du compte et des groupes dans le contrôleur | soi, personnel, ENS, INT |
| ajout | `GET /api/emplois-du-temps/enseignant/moi` | `backend/routes/emploiDuTempsRoutes.js:25` | `authenticateToken` + `requireRole("enseignant")` · emploi du temps du compte ENS, co-enseignement compris | voir § 1.1 |
| R100 | `GET /api/emplois-du-temps/groupe/:id` | `backend/routes/emploiDuTempsRoutes.js:43` | `authenticateToken` + `requireGroupAccess("id")` | étudiant du groupe, personnel, ENS, INT, OBS* |
| R102 | `GET /api/emplois-du-temps/groupe/:id/mensuel` | `backend/routes/emploiDuTempsRoutes.js:62` | `authenticateToken` + `requireGroupAccess("id")` | étudiant du groupe, personnel, ENS, INT, OBS* |
| R103 | `GET /api/emplois-du-temps/etudiant/:id` | `backend/routes/emploiDuTempsRoutes.js:65` | `authenticateToken` + `requireSelfOrStaff("id")` | soi, personnel, ENS, INT |
| R310 | `GET /api/services/mes-services` | `backend/routes/serviceRoutes.js:11` | `authenticateToken` + `requireRole("enseignant")` · service du compte enseignant, propriété contrôlée pour la réponse | ENS, INT |
| R311 | `PATCH /api/services/:id/reponse` | `backend/routes/serviceRoutes.js:12` | `authenticateToken` + `requireRole("enseignant")` · service du compte enseignant, propriété contrôlée pour la réponse | ENS, INT |
| R167 | `GET /api/examens/mes-surveillances` | `backend/routes/examenRoutes.js:26` | `authenticateToken` + `requireAdmin` · service filtre les surveillances du compte | personnel désigné surveillant |
| R169 | `GET /api/examens/surveillances/charge` | `backend/routes/examenRoutes.js:28` | `authenticateToken` + `requireAdmin` · service de charge nominative | PLN-é, DIR, SCO |
| R176 | `POST /api/examens/:id/surveillants/auto` | `backend/routes/examenRoutes.js:37` | `authenticateToken` + `requireAdmin` · service : seuls les comptes `admin` sont éligibles à la surveillance | PLN-é |
| R177 | `PUT /api/examens/:id/surveillants` | `backend/routes/examenRoutes.js:38` | `authenticateToken` + `requireAdmin` · service : seuls les comptes `admin` sont éligibles à la surveillance | PLN-é |
| R201 | `POST /api/imprevus/assistant/seances` | `backend/routes/imprevuRoutes.js:21` | `authenticateToken` + `requireEnseignant` · service selon acteur et périmètre de l’imprévu | ENS, INT (soi), SCO, PLN-é |
| R203 | `POST /api/imprevus/absences` | `backend/routes/imprevuRoutes.js:25` | `authenticateToken` + `requireEnseignant` · service selon acteur et périmètre de l’imprévu | ENS, INT (soi), SCO, PLN-é |
| R288 | `GET /api/quiz/config` | `backend/routes/quizRoutes.js:59` | `authenticateToken` · état ClassQuiz, indicateur de lancement pour `enseignant` | ENS, INT, ETU |
| R289 | `POST /api/quiz/parties` | `backend/routes/quizRoutes.js:64` | `authenticateToken` · service réservé à `enseignant`, contrôle de l’objet | ENS, INT, ETU |
| R290 | `GET /api/quiz/parties/en-cours` | `backend/routes/quizRoutes.js:68` | `authenticateToken` · service filtre selon rôle et visibilité de la partie | ENS, INT, ETU |
| R291 | `GET /api/quiz/parties/historique` | `backend/routes/quizRoutes.js:72` | `authenticateToken` · service filtre selon rôle et visibilité de la partie | ENS, INT, ETU |
| R292 | `GET /api/quiz/parties/:id/resultats` | `backend/routes/quizRoutes.js:76` | `authenticateToken` · service filtre selon rôle et visibilité de la partie | ENS, INT, ETU |
| R293 | `GET /api/quiz/mes-quiz/:id` | `backend/routes/quizRoutes.js:82` | `authenticateToken` · service réservé à `enseignant`, contrôle de l’objet | ENS, INT, ETU |
| R294 | `PUT /api/quiz/mes-quiz/:id` | `backend/routes/quizRoutes.js:86` | `authenticateToken` · service réservé à `enseignant`, contrôle de l’objet | ENS, INT, ETU |
| R209 | `GET /api/jeux` | `backend/routes/jeuxRoutes.js:42` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R210 | `GET /api/jeux/historique` | `backend/routes/jeuxRoutes.js:46` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R211 | `PUT /api/jeux/profil` | `backend/routes/jeuxRoutes.js:50` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R212 | `GET /api/jeux/:code/progression` | `backend/routes/jeuxRoutes.js:54` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R213 | `POST /api/jeux/:code/defis/:idDefi/reussite` | `backend/routes/jeuxRoutes.js:58` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R214 | `POST /api/jeux/:code/defis/:idDefi/essais` | `backend/routes/jeuxRoutes.js:64` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R215 | `POST /api/jeux/:code/defis/:idDefi/solution` | `backend/routes/jeuxRoutes.js:70` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R216 | `GET /api/jeux/:code/modules` | `backend/routes/jeuxRoutes.js:74` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R217 | `POST /api/jeux/:code/modules` | `backend/routes/jeuxRoutes.js:78` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R218 | `DELETE /api/jeux/:code/modules/:idCours` | `backend/routes/jeuxRoutes.js:83` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R219 | `GET /api/jeux/:code/modules/:idCours/suivi` | `backend/routes/jeuxRoutes.js:88` | `authenticateToken` · service jeux : rôle compatibilité et accès à la ressource ou à une proposition selon action | ENS, INT, ETU |
| R312 | `POST /api/sessions-jeu` | `backend/routes/sessionJeuRoutes.js:54` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R313 | `GET /api/sessions-jeu` | `backend/routes/sessionJeuRoutes.js:55` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R314 | `POST /api/sessions-jeu/rejoindre` | `backend/routes/sessionJeuRoutes.js:56` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R315 | `GET /api/sessions-jeu/:id` | `backend/routes/sessionJeuRoutes.js:57` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R316 | `POST /api/sessions-jeu/:id/terminer` | `backend/routes/sessionJeuRoutes.js:58` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R317 | `PUT /api/sessions-jeu/:id/defi` | `backend/routes/sessionJeuRoutes.js:59` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R318 | `POST /api/sessions-jeu/:id/commandes` | `backend/routes/sessionJeuRoutes.js:60` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R319 | `POST /api/sessions-jeu/:id/programme` | `backend/routes/sessionJeuRoutes.js:61` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R320 | `DELETE /api/sessions-jeu/:id/propositions/:idp` | `backend/routes/sessionJeuRoutes.js:62` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R321 | `GET /api/sessions-jeu/:id/tableau` | `backend/routes/sessionJeuRoutes.js:63` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R322 | `POST /api/sessions-jeu/:id/propositions` | `backend/routes/sessionJeuRoutes.js:64` | `authenticateToken` · services sessions : ENS pour le pilotage par le propriétaire, ETU pour jouer, état/accès vérifiés selon action | ENS, INT, ETU |
| R274 | `POST /api/quiz-direct` | `backend/routes/quizDirectRoutes.js:43` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R275 | `GET /api/quiz-direct/:id` | `backend/routes/quizDirectRoutes.js:44` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R276 | `POST /api/quiz-direct/:id/suivante` | `backend/routes/quizDirectRoutes.js:46` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R276 | `POST /api/quiz-direct/:id/fermer` | `backend/routes/quizDirectRoutes.js:46` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R276 | `POST /api/quiz-direct/:id/classement` | `backend/routes/quizDirectRoutes.js:46` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R276 | `POST /api/quiz-direct/:id/terminer` | `backend/routes/quizDirectRoutes.js:46` | `authenticateToken` · service de pilotage ENS, création ou propriété de la partie | ENS, INT, ETU |
| R277 | `POST /api/quiz-direct/:id/rejoindre` | `backend/routes/quizDirectRoutes.js:48` | `authenticateToken` · service joueur ETU, compte et partie | ENS, INT, ETU |
| R278 | `GET /api/quiz-direct/:id/joueur` | `backend/routes/quizDirectRoutes.js:49` | `authenticateToken` · service joueur ETU, compte et partie | ENS, INT, ETU |
| R279 | `POST /api/quiz-direct/:id/reponses` | `backend/routes/quizDirectRoutes.js:50` | `authenticateToken` · service joueur ETU, compte et partie | ENS, INT, ETU |
| R280 | `GET /api/quiz-direct/:id/medias/:idMedia` | `backend/routes/quizDirectRoutes.js:51` | `authenticateToken` · service : propriétaire du direct ou joueur autorisé, visibilité du média | ENS, INT, ETU |
| R1 | `GET /api/activites` | `backend/routes/activiteRoutes.js:14` | `authenticateToken` · service filtré par rôle et activités du compte | ENS, INT, ETU |
| R16 | `GET /api/annonces` | `backend/routes/annonceRoutes.js:46` | `authenticateToken` · service annonces : destinataire | destinataire, auteur |
| R17 | `GET /api/annonces/cibles` | `backend/routes/annonceRoutes.js:50` | `authenticateToken` · service annonces : admin ou ENS, cibles autorisées | DIR, SCO (école) ; PED* ; ENS (ses groupes) |
| R18 | `GET /api/annonces/envoyees` | `backend/routes/annonceRoutes.js:54` | `authenticateToken` · service annonces : admin pour l’école ou auteur pour ses annonces | auteur ; DIR, SCO : toutes |
| R19 | `POST /api/annonces` | `backend/routes/annonceRoutes.js:58` | `authenticateToken` · service annonces : admin ou ENS avec ciblage, quotas selon rôle | DIR, SCO (école) ; PED* ; ENS (ses groupes) |
| R20 | `GET /api/annonces/:id` | `backend/routes/annonceRoutes.js:64` | `authenticateToken` · service annonces : destinataire, auteur ou admin | destinataire, auteur |
| R21 | `POST /api/annonces/:id/lue` | `backend/routes/annonceRoutes.js:68` | `authenticateToken` · service annonces : lecture du destinataire du compte courant | destinataire, auteur |
| R22 | `GET /api/annonces/:id/lecteurs` | `backend/routes/annonceRoutes.js:72` | `authenticateToken` · service annonces : auteur ou admin, liste de lecteurs | auteur, DIR, SCO |
| R23 | `POST /api/annonces/:id/relancer` | `backend/routes/annonceRoutes.js:76` | `authenticateToken` · service annonces : auteur ou admin, et quota d’envoi | auteur, DIR, SCO |
| R24 | `PUT /api/annonces/:id/piece-jointe` | `backend/routes/annonceRoutes.js:87` | `authenticateToken` · service annonces : auteur ou admin, pièce de l’annonce | auteur, DIR, SCO |
| R25 | `GET /api/annonces/:id/piece-jointe` | `backend/routes/annonceRoutes.js:96` | `authenticateToken` · service annonces : destinataire, auteur ou admin selon accès à l’annonce | destinataire, auteur |
| R26 | `DELETE /api/annonces/:id` | `backend/routes/annonceRoutes.js:102` | `authenticateToken` · service annonces : auteur ou admin | auteur, DIR, SCO |
| R32 | `GET /api/presences/seances/:id/hors-ligne/disponible` | `backend/routes/appelHorsLigneRoutes.js:35` | `authenticateToken` · test de disponibilité pour `enseignant` et option active | ENS, INT (sa séance) |
| R33 | `POST /api/presences/seances/:id/hors-ligne/preparer` | `backend/routes/appelHorsLigneRoutes.js:38` | `authenticateToken` · ENS actif sur sa séance, contrôles session/appareil dans le service et limiteur | ENS, INT (sa séance) |
| R34 | `POST /api/presences/seances/:id/hors-ligne/deverrouiller` | `backend/routes/appelHorsLigneRoutes.js:39` | `authenticateToken` · ENS actif sur sa séance, contrôles session/appareil dans le service et limiteur | ENS, INT (sa séance) |
| R35 | `POST /api/presences/seances/:id/hors-ligne/envoyer` | `backend/routes/appelHorsLigneRoutes.js:40` | `authenticateToken` · ENS actif sur sa séance, contrôles session/appareil dans le service et limiteur | ENS, INT (sa séance) |
| R253 | `POST /api/presences/scanner` | `backend/routes/presenceRoutes.js:63` | `authenticateToken` · service : ETU, application mobile et appareil, groupe de la séance | ETU |
| R254 | `GET /api/presences/miennes` | `backend/routes/presenceRoutes.js:67` | `authenticateToken` · service : ETU, ses présences | ETU |
| R255 | `POST /api/presences/seances/:id/ouvrir` | `backend/routes/presenceRoutes.js:71` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance) |
| R256 | `GET /api/presences/seances/:id/code` | `backend/routes/presenceRoutes.js:75` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance) |
| R257 | `GET /api/presences/seances/:id` | `backend/routes/presenceRoutes.js:80` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance), VIE, PED* |
| R258 | `PUT /api/presences/seances/:id/etudiants/:idUser` | `backend/routes/presenceRoutes.js:85` | `authenticateToken` · service : admin ou ENS de la séance selon le service, étudiant attendu | ENS, INT (sa séance), VIE, PED* |
| R259 | `POST /api/presences/seances/:id/fermer` | `backend/routes/presenceRoutes.js:89` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance) |
| R260 | `GET /api/presences/seances/:id/apres-coup` | `backend/routes/presenceRoutes.js:93` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance), VIE, PED* |
| R261 | `POST /api/presences/seances/:id/apres-coup` | `backend/routes/presenceRoutes.js:97` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance), VIE, PED* |
| R262 | `POST /api/presences/seances/:id/verification` | `backend/routes/presenceRoutes.js:101` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance), VIE, PED* |
| R263 | `PUT /api/presences/seances/:id/verification/:idUser` | `backend/routes/presenceRoutes.js:105` | `authenticateToken` · service : admin ou ENS autorisé sur la séance | ENS, INT (sa séance), VIE, PED* |
| R264 | `GET /api/presences/signalements` | `backend/routes/presenceRoutes.js:109` | `authenticateToken` · service : admin, signalements de l’école | VIE |
| R265 | `GET /api/presences/etudiants/:idUser/telephone` | `backend/routes/presenceRoutes.js:113` | `authenticateToken` · service : admin, téléphone de l’étudiant | VIE |
| R266 | `DELETE /api/presences/etudiants/:idUser/telephone` | `backend/routes/presenceRoutes.js:117` | `authenticateToken` · service : admin, téléphone de l’étudiant | VIE |
| R267 | `POST /api/presences/telephone/demande` | `backend/routes/presenceRoutes.js:121` | `authenticateToken` · service : ETU, compte et appareil mobile de la demande | ETU |
| R268 | `GET /api/presences/telephone/demande` | `backend/routes/presenceRoutes.js:125` | `authenticateToken` · service : ETU, propre demande | ETU |
| R269 | `GET /api/presences/demandes-telephone` | `backend/routes/presenceRoutes.js:129` | `authenticateToken` · service : admin, file des demandes | VIE |
| R270 | `POST /api/presences/demandes-telephone/:id/accepter` | `backend/routes/presenceRoutes.js:138` | `authenticateToken` · service : admin, décision sur la demande | VIE |
| R271 | `POST /api/presences/demandes-telephone/:id/refuser` | `backend/routes/presenceRoutes.js:142` | `authenticateToken` · service : admin, décision sur la demande | VIE |
| R281 | `GET /api/quiz-ia/disponibilite` | `backend/routes/quizIaRoutes.js:40` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R282 | `POST /api/quiz-ia/generations` | `backend/routes/quizIaRoutes.js:42` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R283 | `GET /api/quiz-ia/generations` | `backend/routes/quizIaRoutes.js:60` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R284 | `GET /api/quiz-ia/generations/:id` | `backend/routes/quizIaRoutes.js:61` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R285 | `PUT /api/quiz-ia/generations/:id/questions` | `backend/routes/quizIaRoutes.js:62` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R286 | `POST /api/quiz-ia/generations/:id/creer` | `backend/routes/quizIaRoutes.js:63` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R287 | `POST /api/quiz-ia/generations/:id/questions/:index/regenerer` | `backend/routes/quizIaRoutes.js:64` | `authenticateToken` + `requireRole("enseignant")` · quota et propriété des générations contrôlés selon l’acte | ENS |
| R128 | `GET /api/classes/:idCours/:idGroupe/supports` | `backend/routes/espaceCoursRoutes.js:38` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe |
| R133 | `GET /api/classes/:idCours/:idGroupe/bibliotheque` | `backend/routes/espaceCoursRoutes.js:56` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe |
| R135 | `GET /api/classes/:idCours/:idGroupe/appels` | `backend/routes/espaceCoursRoutes.js:64` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, VIE |
| R136 | `GET /api/classes/:idCours/:idGroupe/eleves` | `backend/routes/espaceCoursRoutes.js:67` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, VIE |
| R137 | `GET /api/classes/:idCours/:idGroupe/presences.csv` | `backend/routes/espaceCoursRoutes.js:70` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, VIE |
| R146 | `GET /api/supports-cours/:id/ouvrir` | `backend/routes/espaceCoursRoutes.js:105` | `authenticateToken` · service de classe : accès au couple cours/groupe et rôle de compatibilité | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe |
| R340 | `GET /api/studio-quiz/questionnaires` | `backend/routes/studioQuizRoutes.js:52` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R341 | `POST /api/studio-quiz/questionnaires` | `backend/routes/studioQuizRoutes.js:53` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R342 | `POST /api/studio-quiz/import` | `backend/routes/studioQuizRoutes.js:54` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R343 | `GET /api/studio-quiz/questionnaires/:id` | `backend/routes/studioQuizRoutes.js:55` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R344 | `PUT /api/studio-quiz/questionnaires/:id` | `backend/routes/studioQuizRoutes.js:56` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R345 | `DELETE /api/studio-quiz/questionnaires/:id` | `backend/routes/studioQuizRoutes.js:57` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R346 | `POST /api/studio-quiz/questionnaires/:id/dupliquer` | `backend/routes/studioQuizRoutes.js:58` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R347 | `GET /api/studio-quiz/questionnaires/:id/export` | `backend/routes/studioQuizRoutes.js:59` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R348 | `GET /api/studio-quiz/classquiz` | `backend/routes/studioQuizRoutes.js:69` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R349 | `POST /api/studio-quiz/classquiz/importer` | `backend/routes/studioQuizRoutes.js:70` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R350 | `POST /api/studio-quiz/questionnaires/:id/questions` | `backend/routes/studioQuizRoutes.js:73` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R351 | `PUT /api/studio-quiz/questionnaires/:id/ordre` | `backend/routes/studioQuizRoutes.js:74` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R352 | `PUT /api/studio-quiz/questions/:id` | `backend/routes/studioQuizRoutes.js:75` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R353 | `DELETE /api/studio-quiz/questions/:id` | `backend/routes/studioQuizRoutes.js:76` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R354 | `POST /api/studio-quiz/questions/:id/relue` | `backend/routes/studioQuizRoutes.js:77` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R355 | `POST /api/studio-quiz/questions/:id/dupliquer` | `backend/routes/studioQuizRoutes.js:78` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R356 | `GET /api/studio-quiz/medias` | `backend/routes/studioQuizRoutes.js:81` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R357 | `POST /api/studio-quiz/medias/voix` | `backend/routes/studioQuizRoutes.js:82` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R358 | `POST /api/studio-quiz/medias` | `backend/routes/studioQuizRoutes.js:83` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R359 | `GET /api/studio-quiz/medias/:id` | `backend/routes/studioQuizRoutes.js:84` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R360 | `PUT /api/studio-quiz/medias/:id` | `backend/routes/studioQuizRoutes.js:85` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R361 | `DELETE /api/studio-quiz/medias/:id` | `backend/routes/studioQuizRoutes.js:86` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R362 | `GET /api/studio-quiz/medias/:id/contenu` | `backend/routes/studioQuizRoutes.js:87` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R363 | `POST /api/studio-quiz/medias/:id/transcrire` | `backend/routes/studioQuizRoutes.js:88` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R364 | `GET /api/studio-quiz/ia` | `backend/routes/studioQuizRoutes.js:91` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R365 | `POST /api/studio-quiz/ia/generations` | `backend/routes/studioQuizRoutes.js:92` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R366 | `POST /api/studio-quiz/questions/:id/regenerer` | `backend/routes/studioQuizRoutes.js:116` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R367 | `POST /api/studio-quiz/questions/:id/illustrer` | `backend/routes/studioQuizRoutes.js:117` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS |
| R368 | `GET /api/studio-quiz/sessions` | `backend/routes/studioQuizRoutes.js:120` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R369 | `POST /api/studio-quiz/questionnaires/:id/sessions` | `backend/routes/studioQuizRoutes.js:121` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R370 | `PUT /api/studio-quiz/sessions/:id` | `backend/routes/studioQuizRoutes.js:122` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R371 | `DELETE /api/studio-quiz/sessions/:id` | `backend/routes/studioQuizRoutes.js:123` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R372 | `GET /api/studio-quiz/sessions/:id/resultats` | `backend/routes/studioQuizRoutes.js:124` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R373 | `GET /api/studio-quiz/sessions/:id/resultats.csv` | `backend/routes/studioQuizRoutes.js:125` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R374 | `GET /api/studio-quiz/copies/:id` | `backend/routes/studioQuizRoutes.js:134` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R375 | `PUT /api/studio-quiz/copies/:id/questions/:idq/note` | `backend/routes/studioQuizRoutes.js:135` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R376 | `GET /api/studio-quiz/sessions/:id/eleves` | `backend/routes/studioQuizRoutes.js:136` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R377 | `POST /api/studio-quiz/sessions/:id/copies-saisies` | `backend/routes/studioQuizRoutes.js:137` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R378 | `PUT /api/studio-quiz/copies/:id/saisie` | `backend/routes/studioQuizRoutes.js:144` | `authenticateToken` + `requireRole("enseignant")` · propriété des questionnaires, sessions, médias ou copies contrôlée par le service selon acte | ENS, INT |
| R244 | `POST /api/passations/rejoindre` | `backend/routes/passationRoutes.js:34` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R245 | `GET /api/passations/mes-tentatives` | `backend/routes/passationRoutes.js:35` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R246 | `POST /api/passations/sessions/:id/tentatives` | `backend/routes/passationRoutes.js:36` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R247 | `GET /api/passations/tentatives/:id` | `backend/routes/passationRoutes.js:37` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R248 | `PUT /api/passations/tentatives/:id/reponses/:idq` | `backend/routes/passationRoutes.js:38` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R249 | `POST /api/passations/tentatives/:id/rendre` | `backend/routes/passationRoutes.js:39` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |
| R250 | `GET /api/passations/tentatives/:id/medias/:idMedia` | `backend/routes/passationRoutes.js:40` | `authenticateToken` · service des tentatives : ETU pour les copies, participation/copie du compte, code à l’entrée | ETU (ENS, INT : relecture) |

### c3c · avis destinés au personnel (V7)

Ces appels de services partent de routes existantes ou de traitements déclenchés par ces routes. La matrice de destinataires se vérifie à l’émission de l’avis. Le helper `backend/utils/notificationHelper.js` sélectionne encore les comptes `admin` actifs.

| Sujet | Source actuelle | Destinataires du § 4.7 |
| --- | --- | --- |
| Demandes de report et décisions de report | `backend/services/planning/reportDecision.js:44`, ligne 124 · helper `notifierAdministrateurs` | SCO et PLN-é |
| Imprévus | `backend/services/planning/imprevus.js:92` · même helper | SCO et PLN-é |
| Conflits de planning | `backend/utils/detectConflicts.js:194` · même helper | PLN-é |
| Envoi d’emploi du temps mensuel | `backend/services/calendrier/envoiEdt.js:221` · même helper | PLN-é |
| Refus d’un service d’enseignement | `backend/controllers/serviceController.js:45` · helper en solution de repli | PED-é |
| Signalements de présence | Service de présence et route de lecture R264 dans la famille Présences. Aucune émission V7 dédiée confirmée dans les fichiers de présences | VIE |
| Demandes de téléphone | `backend/services/presences/changementTelephone.js:51` · sélection directe des administrateurs | VIE |
| Réservations | `backend/services/planning/reservations.js:212` · helper | SAL |
| Désactivations | `backend/services/desactivation/programmation.js:61` · helper | SYS |
| Validation d’une version | EDT-10, étape 7 du plan | DIR |

## 3. Dépendances

Chaque ligne a une preuve dans `git log origin/main --oneline --grep` et un retour 0 de `git merge-base --is-ancestor <commit> origin/main`.

| PR | Preuve sur origin/main | Sujet |
| --- | --- | --- |
| #391 | 99ca6fec · squash | EDT-02a, horaires saisonniers |
| #392 | 1501d3f3 · commit de fusion | COU-04, questions de classe |
| #390 | 122cb3a5 · commit de fusion | COU-05, suivi d’ouverture des supports |
| #394 | a8a72715 · commit de fusion | COU-05, reprise du téléchargement côté serveur |
| #380 | 179220f0 · commit de fusion | COU-12, annonces des enseignants |

L’historique établit l’intégration des cinq changements. L’état affiché des PR et leurs checks GitHub en direct restent invérifiables depuis cette session. EDT-03 est cité à part dans le § 9. La fiche de mission laisse le coordinateur fixer l’ordre des travaux qui se recoupent.

## 4. Vérifications et questions

- **Commits de cette session** — 0. Dossier de travail en lecture seule selon la consigne R0 (3).
- **Contrôles statiques** — extraction AST, suivi des montages dans `app.js` et des trois routeurs imbriqués, expansion des déclarations indirectes COU-04 et Quiz direct, puis comparaison avec le relevé initial à `0d06663a`. Couverture de l’annexe 418/418, couples d’Express 596, routes métier à ajouter 152, dépendances intégrées 5/5. Aucun test d’exécution serveur ou SQL dans cette mission. L’intégratrice garde la suite du serveur et le test `routes.declarees` de R0.
- **Écart de périmètre à traiter au visa** — les propositions pour DOC-01/02 et certaines routes STA substituent des droits métier aux gardes admin historiques. Le § 9 demande de préserver les accès lors d’une livraison de lot isolée. Écrire dans l’avenant la transition des comptes et les éventuels droits temporaires à maintenir avant de coder.

| N° | À qui | Question | Proposition |
|---|---|---|---|
| 1 | Chef | Quel propriétaire métier est retenu pour la gestion VSC-15 ? Le code vise actuellement le droit `planning.ecrire` (PLN) et les enseignants responsables historiques. | Inscrire la rubrique Pédagogie conformément au § 4.5 et reconduire les accès VSC-15 existants dans le premier avenant. Soumettre expressément toute substitution de PLN par PED. |
| 2 | Chef | Quelles prérogatives précises garder pour la signature, la révocation et les modèles DOC-01/02, pour la signature STA et pour les réglages du catalogue DOC-03 ? | Confirmer SCO pour délivrance et registre, DIR pour la décision de signature documentaire, et faire viser séparément la révocation, la configuration et les routes de signature de stage. |
| 3 | Chef | Quelle portée donner au modérateur BIB quand le dépôt n’a pas de filière et comment reprendre les modérateurs ENS actuels ? | Viser le rôle PED du § 4.5 avec un cas explicite pour les dépôts sans filière et les comptes déjà admis. |
| 4 | Chef | Confirme-t-on la règle VSC-03a des pièces justificatives et les exceptions par lien de partage ? | Reporter à l’identique les droits justificatifs ETU et SCO. Garder la vérification DOC, les liens STA et le webhook ClassQuiz parmi les entrées hors session sous leurs propres contrôles. |
| 5 | Coordinateur | Comment attribuer le reliquat c1/c2b/c3c et faire entrer VSC-15b après #567 ? | Confier Statistiques, Préparation et les familles restantes à des lots identifiés. Réutiliser les travaux c1a, c2a, c3a, c3b et c3d sur les fichiers qu’ils touchent. Refaire le diff au SHA d’intégration de R0 et après l’arrivée de tout nouveau routeur. |

**Reprise intégratrice** — à partir du SHA de R0, vérifier le décompte, les écarts depuis `890e198d` et les droits ambigus de ce rapport. Préparer l’avenant et le faire viser par le chef. Ensuite appliquer les diffs autorisés des lots dans l’ordre de mission et compléter sur ce point de départ les tests de déclaration et d’habilitations.
