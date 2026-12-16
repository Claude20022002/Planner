# MOB-03 · L'image de lancement (plan court)

Plan écrit par Whissy dans l'issue #507 (15 déc.), recopié ici par le coordinateur. Whissy est indisponible : le chef confie la suite à un agent (16 déc., 23 h 28).

**Visa du coordinateur** (16 déc., 23 h 28 ; fonction S, sans migration ni donnée personnelle) : plan visé, questions 1 à 5 retenues comme proposé.

## Constat

Dans `mobile/app.json`, le module `expo-splash-screen` n'a qu'une couleur (`#0F1A2B`), sans image. Le style Android produit par `expo prebuild` réclame `@drawable/splashscreen_logo` : la construction s'arrête à `:app:processReleaseResources`. Expo Go ne le montre pas. Tant que ce défaut est là, rien ne s'installe chez un étudiant.

Le dépôt contient déjà `mobile/assets/splash-icon.png` : le logo Planner, 512 × 512, fond transparent, centre blanc. Aucune image à créer.

## Étapes

1. **`mobile/app.json`**, le bloc `expo-splash-screen` seulement : `"image": "./assets/splash-icon.png"`, `"imageWidth": 200`, `"resizeMode": "contain"`, `"backgroundColor": "#FFFFFF"` (question 1). Aucune dépendance nouvelle.
2. **Contrôle** : `mobile/__tests__/image-lancement.test.js` lit `app.json` et échoue si le bloc `expo-splash-screen` n'a pas d'`image`, si le fichier manque, ou si ce n'est pas un PNG d'au moins 512 px de côté (lecture de l'en-tête IHDR, sans dépendance).
3. **Construction** (coordinateur, question 5) : dans un conteneur Linux à image Android publique, sur une copie de la branche sans `node_modules` : `npm ci`, `npx expo prebuild --platform android --clean`, `gradlew assembleRelease`. Rien du dossier `android/` n'est commité. On note la taille de l'APK.
4. **Mesure** (coordinateur) : APK installé sur l'émulateur, trois ouvertures à froid (`am force-stop`, 3 s, `am start -W`), médiane face à EP-3 (moins de 2 s) ; captures de l'écran de lancement en clair et en sombre. Le chiffre final d'EP-3 reste celui d'un vrai téléphone (MOB-01).

## Réponses

| N° | Question | Réponse |
|---|---|---|
| 1 | Couleur du fond | **blanc `#FFFFFF`**, en clair comme en sombre, comme l'icône adaptative ; le bleu du logo disparaît sur `#0F1A2B` |
| 2 | Taille | **200 dp**, valeur du modèle d'Expo ; le logo tient dans le cercle d'Android 12 (vérifié sur la capture) |
| 3 | Signature | **clé de débogage** de `prebuild`, pour l'émulateur seulement ; aucune clé ni aucun compte dans le dépôt |
| 4 | Le test est-il dans le périmètre | **oui** |
| 5 | Où construire | **dans un conteneur Linux** (le poste de Whissy bloquait les binaires natifs) ; l'agent de Cursor n'a pas Docker : le coordinateur construit et mesure |

## Périmètre d'écriture de l'agent

`mobile/app.json` (bloc `expo-splash-screen`), `mobile/__tests__/image-lancement.test.js`, la fiche de session. Rien d'autre.
