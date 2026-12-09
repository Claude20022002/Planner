# MOB-03 · Ouverture à froid et poids de l'application, mesure de `main`

Étape 1 du plan de la version C (`docs/conception/application/mob-ab-c-version-c.md`, sur `feat/mob-ab-c`, validé le 9 déc. 2026) et lot 1 du plan « Finir l'application mobile » (#469) : **mesurer `main` avant toute correction**. Si `main` tient la cible EP-3 (moins de 2 s), MOB-03 s'arrête à cette mesure ; sinon, l'étape 3 corrige la cause mesurée, et rien à l'aveugle.

Ce journal ne contient que des chiffres et une méthode : aucune donnée de l'école, aucun nom.

## 1. Ce qui est mesuré (réponses du chef, 9 déc. au soir)

| Choix | Réponse |
|---|---|
| Poids (question 15 du plan C) | deux chiffres : **taille de l'APK** de production construit sur la machine de l'équipe, et **octets transférés au premier chargement du Tableau** |
| Application mesurée sur l'émulateur | un **APK de production local** (pas Expo Go, dont le code en développement est plus lent que l'application réelle) |
| Fin de l'ouverture | **Tableau lisible** : de la touche sur l'icône jusqu'au Tableau qui affiche les séances. La première image (donnée par Android) est notée à côté |
| iPhone 12 Pro | mesuré par le chef, selon le § 5 |

Les chiffres se comparent **d'une version à l'autre sur le même appareil**, jamais d'un appareil à l'autre. Ni l'émulateur ni l'iPhone 12 Pro ne valent un Android d'entrée de gamme : le chiffre final d'EP-3 attend un vrai téléphone (MOB-01).

## 2. Méthode sur l'émulateur Android

**Appareil** : émulateur `sdk_gphone64_x86_64`, Android 15, sur le PC de l'équipe.

**Code mesuré** : `main` au commit `cdbc7b3c` (9 déc.), **sans** le préchargement de MOB-06 (PR à part), dans un dossier de travail jetable. Le projet natif est produit par `npx expo prebuild --platform android`, puis `gradlew assembleRelease` (moteur Hermes, nouvelle architecture, comme le profil `preview`).

**Retouches de la copie mesurée**, jamais commitées :

1. `config.js` : HTTP accepté, pour joindre le serveur de test local (`http://10.0.2.2:5100`). Une build normale n'accepte que HTTPS hors développement.
2. `AndroidManifest.xml` : `usesCleartextTraffic`, pour la même raison.
3. Tableau (`(onglets)/index.jsx`) : deux repères dans le journal Android, `MESURE seances-affichees` (première fois que des séances sont à l'écran, depuis la copie gardée ou le réseau) et `MESURE reseau-a-jour` (première réponse du serveur affichée).

Ces retouches ne changent ni le démarrage ni le rendu ; elles ajoutent quelques centaines d'octets à l'APK.

**Serveur et données** : le serveur de `main`, une base MySQL 8.4 locale chargée d'un jeu de test fictif (emploi du temps publié pour un groupe, un compte étudiant fictif). Un relais local, placé entre l'application et le serveur, note chaque requête et les octets envoyés au téléphone.

**Ouverture à froid** : avant chaque essai, arrêt forcé de l'application (`am force-stop`) et trois secondes d'attente ; lancement par `am start -W`. Le temps « Tableau lisible » va de la ligne `START` du journal Android au repère `MESURE seances-affichees`. L'étudiant est déjà connecté, comme au quotidien : le Tableau affiche d'abord la copie gardée, puis la réponse du serveur.

## 3. Résultats sur l'émulateur Android

**Mesure reportée** (chef, 9 déc. au soir) : « Avant de faire l'APK, il aurait fallu d'abord finir de construire toute l'app. » La mesure se fera sur l'application finie, avec la méthode ci-dessus. Aucun chiffre n'a été relevé.

## 4. Constat en préparant l'APK : la build de production de `main` échoue

`gradlew assembleRelease`, après `expo prebuild`, s'arrête à `:app:processReleaseResources` :

```text
error: resource drawable/splashscreen_logo (aka fr.iplanner.app:drawable/splashscreen_logo) not found.
```

- **Cause** : `mobile/app.json` configure le module `expo-splash-screen` avec une couleur de fond seulement, sans image. Le style Android que produit `prebuild` (`values/styles.xml`) réclame pourtant `@drawable/splashscreen_logo`, que personne ne crée.
- **Portée** : toute build native, EAS ou locale (profils `preview` et `production`). Expo Go n'est pas touché. La version C (`feat/mob-ab-c`) a la même configuration.
- **Correction à concevoir** (plan court, au chef) : donner une image à `expo-splash-screen` (par exemple le logo Planner), ou retirer l'icône animée du style par un module de configuration. À faire avant la première diffusion sur Google Play (décision 13 du plan « Finir l'application mobile »), avec un test qui construit l'APK.

Deux autres points pour la future build, sur une machine Windows :

- Le chemin du dossier ne doit contenir **aucun espace** : sinon, la compilation C++ de `react-native-screens` et `react-native-worklets` tourne en boucle (`ninja: manifest 'build.ninja' still dirty after 100 tries`). Un lecteur `subst` ne suffit pas, car Gradle remonte au vrai chemin de `node_modules`.
- La première build télécharge le NDK 27.1 et compile toutes les architectures : compter plus de 30 minutes.

## 5. Marche à suivre pour l'iPhone 12 Pro (le chef)

Expo Go charge le code depuis le PC : la première ouverture après un changement de code télécharge le paquet. On mesure donc **après** un premier chargement complet, en mode production.

1. Sur le PC, dans `mobile/` de `main` : `npx expo start --no-dev --minify`, avec l'adresse du serveur de test dans `EXPO_PUBLIC_API_URL`.
2. Sur l'iPhone, ouvrir le projet dans Expo Go, se connecter avec le compte étudiant fictif, attendre le Tableau.
3. Fermer complètement Expo Go (glisser vers le haut dans le sélecteur d'applications).
4. Chronomètre en main : toucher le projet dans Expo Go, arrêter le chronomètre quand **les séances du Tableau sont lisibles**.
5. Recommencer les étapes 3 et 4, trois fois en tout. Noter les trois temps et la médiane au § 3, ligne « iPhone 12 Pro ».

Expo Go ajoute son propre démarrage : ces temps ne se comparent qu'aux autres versions mesurées de la même façon sur le même iPhone.
