# MOB-19 · Préparation des constructions et recette

Référence de conception [#677, visée le 25 décembre](https://github.com/Claude20022002/plan_B_projet_PACTE/pull/677), commit de visa `a70380d52`. Le test interne passe par un AAB Android. Le profil iOS sert à préparer une installation de développement sur l'iPhone du chef. Le plan Apple et TestFlight restent prévus après le pilote Android.

## Avant la construction

- Le coordinateur joint la recette MOB-01 et la mesure d'ouverture MOB-03 sur l'Android de référence. Il indique le commit qui embarque l'appel enseignant hors ligne MOB-08.
- Le chef confirme l'installation HTTPS isolée et les comptes adultes de test. Préparer deux comptes Planner fictifs, une séance d'appel et un document fictifs. Régler `PUSH_DISABLED=true` sur le serveur de recette et contrôler son état. Cette opération concerne le chef.
- Le chef confirme le projet EAS, les accès, la réception des artefacts et métadonnées par EAS ainsi que leur durée de conservation. Pour Play, il vérifie le compte éditeur, le paquet `fr.iplanner.app` et le certificat d'envoi. Les clés, comptes et liens d'invitation restent dans les services approuvés.
- Dans l'environnement EAS `production` du projet retenu, renseigner `EXPO_PUBLIC_API_URL` avec l'adresse HTTPS approuvée. Cette variable est publique dans l'application. Vérifier sa valeur dans EAS avant de construire. En l'absence de valeur, le premier accès demande une adresse. Le profil fixe la coupure du push par `EXPO_PUBLIC_NOTIFICATIONS_PUSH=0`.

## Android pour Google Play

Le chef exécute les commandes depuis `mobile/`, sur le commit de recette. Si le projet EAS doit être lié, `init` nécessite le compte approuvé. Si EAS demande d'ajouter manuellement l'identifiant de projet, renseigner `expo.extra.eas.projectId` dans `app.json` avec l'identifiant de ce projet.

```powershell
npx eas-cli@latest --version
npx eas-cli@latest whoami
npx eas-cli@latest init
npx eas-cli@latest config --platform android --profile production
npx eas-cli@latest build:version:get --platform android --profile production
```

Comparer le compteur distant au plus grand `versionCode` déjà déposé. S'il faut initialiser ou recaler un compteur pour un paquet existant, le chef utilise `npx eas-cli@latest build:version:set --platform android --profile production` avec la valeur validée avant de lancer le build. Le profil incrémente ensuite le compteur.

```powershell
npx eas-cli@latest build --platform android --profile production
```

Sur l'AAB téléchargé, vérifier le paquet, le `versionCode` livré, l'API cible et les permissions fusionnées, en particulier l'absence de `android.permission.POST_NOTIFICATIONS`. Employer `bundletool dump manifest` avec l'AAB et `keytool -printcert -jarfile` pour comparer le certificat d'envoi attendu. Faire viser la politique et la fiche de données avant le premier dépôt manuel sur le canal **Test interne**. Vérifier l'installation depuis Play avec un compte Google autorisé et le refus avec un compte hors liste. [Versions EAS](https://docs.expo.dev/build-reference/app-versions/), [dépôt manuel Android](https://docs.expo.dev/submit/android-manual/), [test interne](https://support.google.com/googleplay/android-developer/answer/9845334?hl=fr).

## iPhone du chef

Le chef confirme l'essai de développement, l'équipe Apple Developer, la signature et l'appareil à inscrire. Le profil `development` requiert `expo-dev-client`, absent du manifeste au moment de la préparation. Après accord sur cette dépendance, lancer `npx expo install expo-dev-client` dans `mobile/` et intégrer ensemble le manifeste et le verrou npm avant la construction.

```powershell
npx eas-cli@latest device:create
npx eas-cli@latest config --platform ios --profile development
npx eas-cli@latest build --platform ios --profile development
```

Installer depuis le lien privé EAS sur l'iPhone enregistré et activer le mode développeur si iOS le demande. Démarrer Metro sur une machine joignable depuis l'iPhone et ouvrir le projet dans le client. Le serveur Metro doit recevoir le réglage push lui aussi, car il fournit le JavaScript au client de développement.

```powershell
$env:EXPO_PUBLIC_NOTIFICATIONS_PUSH = '0'
npx expo start --dev-client
```

Choisir l'installation de recette approuvée au premier accès. [Construction sur un iPhone](https://docs.expo.dev/tutorial/eas/ios-development-build-for-devices/), [configuration du client](https://docs.expo.dev/tutorial/eas/configure-development-build/).

## Parcours à relever

| Parcours | Preuve attendue |
|---|---|
| Étudiant | Connexion, journée, semaine, document fictif, appel par QR en ligne. Après préparation, consulter ce qui est disponible en mode avion et relever la date de mise à jour. |
| Enseignant | Connexion, journée, semaine, appel en ligne, appel manuel en mode avion puis envoi au retour du réseau. Vérifier l'heure de saisie, l'absence de doublon et la présentation d'un conflit. |
| Accès | Tester un rôle mobile refusé. Vérifier l'adresse proposée avant toute saisie d'identifiants. |
| Push | Sur un appareil neuf, vérifier l'absence d'invite, de réglage, de demande système, de création de jeton et de flux Expo Push/FCM/APNs. Refaire après une construction ayant déjà enregistré un jeton si elle est disponible. Contrôler les alertes dans l'application et l'accès à la déclaration du téléphone. |
| Mesures | Consigner le commit, les versions d'Expo et EAS CLI, le profil, le paquet, la version livrée et son code, l'appareil, le système, le poids indiqué par Play et l'ouverture à froid MOB-03. |

## Sécurité des données, matrice à compléter en recette

| Données ou opération | Destination et usage relevés dans les sources | Point à établir avant le visa |
|---|---|---|
| Identifiant de connexion, jetons de session | Installation Planner choisie, pour authentifier le compte et renouveler sa session. Le téléphone conserve ses jetons dans le trousseau sécurisé. | Données effectivement collectées, chiffrement en transit, durées, révocation et procédure d'effacement. |
| Profil, emploi du temps, appel, devoirs | Installation Planner et espace de cours de l'installation. L'appel remonte les présences, y compris la saisie hors ligne à la reprise. | Destinataires et durées côté école, portée du cache, différence entre collecte et partage selon Play. |
| Fichiers, photo choisie, caméra et QR | Le scanner lit le QR d'appel. Le document est téléchargé depuis une URL signée. Une photo choisie pour un justificatif ou un retour de stage est jointe à l'envoi. | Vérifier les hôtes effectifs des URL signées et les données transmises en ouvrant un document ou lors d'un envoi. |
| Déclaration de téléphone | Installation Planner, pour la demande et sa validation par l'école. | Identifiants exacts transmis, finalité et durée de conservation. |
| Push et identifiants associés | Expo, FCM ou APNs dans les versions qui s'inscrivent. La garde du lot coupe l'inscription de Planner. Le serveur de recette doit aussi couper l'envoi. | Observer les flux sur téléphone neuf et lors d'une mise à jour, dont l'éventuelle reprise d'une inscription locale par le SDK Expo. La déconnexion peut demander à Planner de supprimer un ancien jeton. |
| Télémétrie, journaux, construction et distribution | EAS reçoit les sources nécessaires à la construction et produit l'artefact. Play reçoit l'AAB et les éléments de la fiche. Les flux de service du mobile restent à relever. | Inventorier les SDK et les destinations observées, puis confirmer les accès et durées. Tenir les données de comptes et journaux bruts hors du dépôt. |

Le chef confirme l'identité de l'éditeur, le contact, les pratiques de conservation et d'effacement, les langues et l'URL HTTPS publique de la politique propre à l'application. La matrice s'appuie sur le registre EP-13 et les résultats de la recette. Le chef vise la politique et la fiche avant le dépôt. [Registre des envois](../../envois-sortants.md), [formulaire Sécurité des données](https://support.google.com/googleplay/android-developer/answer/10787469?hl=fr).
