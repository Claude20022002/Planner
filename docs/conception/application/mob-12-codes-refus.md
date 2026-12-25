# MOB-12 · Codes des refus du serveur

Le coordinateur a autorisé ce plan court et sa mise en œuvre le 12 décembre. Le bloc D couvre ce travail. La référence est le tableau `PHRASES` de `mobile/src/refus/phrase.js`, introduit par `0fcf74c5` sur la branche locale `feat/mob-ab-c`.

## Les 32 entrées du tableau

Les numéros de ligne renvoient à `62344993`. Les chemins des sources partent de `backend/`.

| Nº | Expression reconnue par l’application | Source | Code | HTTP |
|---|---|---|---|---|
| 1 | Téléphone déjà utilisé pour l’appel d’un autre étudiant | `services/presences/scanAppel.js:19` | `TELEPHONE_PARTAGE` | 409 |
| 2 | Compte lié à un autre téléphone | `services/presences/scanAppel.js:30` | `COMPTE_AUTRE_TELEPHONE` | 409 |
| 3 | Téléphone lié à un autre étudiant, enseignant averti | `services/presences/scanAppel.js:34` | `TELEPHONE_AUTRE_ETUDIANT_SIGNALE` | 409 |
| 4 | Téléphone lié à un autre étudiant | `services/presences/changementTelephone.js:24` | `TELEPHONE_AUTRE_ETUDIANT` | 409 |
| 5 | Scanner avec l’application Planner à jour | `services/presences/scanAppel.js:55` | `APPLICATION_TELEPHONE_REQUISE` | 403 |
| 6 | Demander depuis l’application sur le nouveau téléphone | `services/presences/changementTelephone.js:35` | `APPLICATION_TELEPHONE_REQUISE` | 403 |
| 7 | QR qui ne correspond pas à un appel Planner | `services/presences/scanAppel.js:61` | `QR_APPEL_INVALIDE` | 400 |
| 8 | Appel fermé | `services/presences/scanAppel.js:65` | `APPEL_FERME` | 409 |
| 9 | Code expiré | `services/presences/scanAppel.js:68` | `CODE_APPEL_EXPIRE` | 410 |
| 10 | Code invalide | `services/presences/scanAppel.js:69`, `services/studio/tentatives.js:22` | `CODE_INVALIDE` | 400 |
| 11 | Étudiant absent des groupes de la séance | `services/presences/scanAppel.js:72` | `APPEL_HORS_GROUPE` | 403 |
| 12 | Aucun téléphone lié au compte | `services/presences/changementTelephone.js:39` | `TELEPHONE_NON_LIE` | 409 |
| 13 | Téléphone déjà lié au même compte | `services/presences/changementTelephone.js:40` | `TELEPHONE_DEJA_LIE` | 409 |
| 14 | Session de jeu terminée | `services/jeux/sessionsEtudiant.js:40,76` | `SESSION_JEU_TERMINEE` | 409 |
| 15 | Session terminée | `services/jeux/sessions.js:64` | `SESSION_JEU_TERMINEE` | 409 |
| 16 | Aucune session de jeu ne porte ce code | `services/jeux/sessionsEtudiant.js:39` | `SESSION_JEU_INTROUVABLE` | 404 |
| 17 | Session introuvable | `services/jeux/sessions.js:59`, `services/jeux/sessionsEtudiant.js:52` | `SESSION_JEU_INTROUVABLE` | 404 |
| 18 | Module que l’étudiant ne suit pas | `services/jeux/sessionsEtudiant.js:42` | `MODULE_NON_SUIVI` | 403 |
| 19 | Partie au tableau | `services/jeux/sessionsEtudiant.js:18` | `JEU_AU_TABLEAU` | 409 |
| 20 | Chacun joue sur son téléphone | `services/jeux/sessionsEtudiant.js:74` | `JEU_SUR_TELEPHONE` | 409 |
| 21 | Longueur de la réponse | `services/jeux/sessions.js:33` | `REPONSE_JEU_LONGUEUR` | 400 |
| 22 | Quiz réservé à une autre classe | `services/studio/directJoueur.js:21`, `services/studio/tentatives.js:35` | `QUIZ_AUTRE_CLASSE` | 403 |
| 23 | Mot de passe trop court | `utils/passwordHelper.js:54` | `MOT_DE_PASSE_TROP_COURT` | 400 |
| 24 | Mot de passe trop long | `utils/passwordHelper.js:58` | `MOT_DE_PASSE_TROP_LONG` | 400 |
| 25 | Mot de passe trop courant | `utils/passwordHelper.js:62` | `MOT_DE_PASSE_COURANT` | 400 |
| 26 | Mot de passe lié au nom, au prénom ou à l’identifiant | `utils/passwordHelper.js:66` | `MOT_DE_PASSE_PERSONNEL` | 400 |
| 27 | Mot de passe divulgué | `utils/passwordHelper.js:99` | `MOT_DE_PASSE_DIVULGUE` | 400 |
| 28 | Mot de passe actuel incorrect | `controllers/authController.js:347` | `MOT_DE_PASSE_ACTUEL_INCORRECT` | 400 |
| 29 | Mot de passe inchangé | `controllers/authController.js:350` | `MOT_DE_PASSE_INCHANGE` | 400 |
| 30 | Jeton de réinitialisation expiré | `controllers/authController.js:758` | `LIEN_REINITIALISATION_EXPIRE` | 400 |
| 31 | Jeton de réinitialisation invalide ou utilisé | `controllers/authController.js:749,774` | `LIEN_REINITIALISATION_INVALIDE` | 400 |
| 32 | Réservé aux étudiants | `services/presences/scanAppel.js:54,116`, `services/presences/changementTelephone.js:34,66`, `services/jeux/sessionsEtudiant.js:26`, `services/cours/supports.js:190` | `ETUDIANTS_SEULEMENT` | 403 |

## Réponses de l’API

Les services fournissent le code à `ErreurMetier`. Les deux actions de mot de passe de `authController.js` utilisent `repondreErreur` et conservent `error` et `errors` quand la réponse les contenait. Le premier refus de la politique de mot de passe donne le code et le message principal. Les tests vérifient les statuts, les phrases et les champs historiques.

Un appel fermé ou absent donne le même code. Il en va de même pour une session de jeu introuvable ou inaccessible, et pour un lien de réinitialisation inconnu, utilisé ou consommé par une requête concurrente. Le formulaire de connexion conserve sa réponse commune.

Le middleware d’authentification produit aussi « Token expiré » et « Token invalide » en HTTP 401 (`middleware/authMiddleware.js:31,37,117,125,142,149`). Les codes d’accès existants pilotent la reprise de session des clients. Les codes de réinitialisation du tableau portent sur les liens du formulaire et sont émis en HTTP 400. Le refus du mot de passe actuel et les règles de validation des comptes dans `controllers/userController.js:142,157` et `middleware/validationMiddleware.js:84,123` appartiennent aux routes de comptes confiées à Alexis.

La session de la version C utilisera le tableau pour traduire les codes. Les limites affichées dans les trois phrases de longueur restent dans `message`. Le contrat de cette mission ajoute uniquement `code`.

## Vérification

Exercer les refus de l’appel, du changement de téléphone, des jeux, du quiz et du mot de passe. Vérifier aussi qu’une session de jeu absente ou inaccessible reçoit la même réponse et que les deux refus de lien invalide sont identiques.
