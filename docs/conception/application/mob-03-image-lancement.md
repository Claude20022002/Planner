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

## Avenant 1 : reprise courte sur `main` (25 déc. 2026)

Écrit par la session « Équipe 2 » (Claude, dans Cursor), sur `fix/mob-03-image-lancement-court`, neuve depuis `origin/main` (`73aa3286`). **Visé** par le coordinateur de Cursor, 25 déc. 2026, vers 7 h 05, avec deux conditions : le prebuild jetable se fait hors du dépôt et des dossiers de travail, sans `npm install`, et son dossier est effacé ensuite ; il attend la fin de la construction Gradle de MOB-01.

**Ce qui a changé depuis le 16 déc.**

- Sur SDK 58, `expo prebuild` crée lui-même un `splashscreen_logo` transparent : la construction ne casse plus (bilan du mobile, 22 déc., § 2). L'image de lancement n'est donc plus un correctif de construction : elle remplace un écran vide par le logo.
- `mobile/assets/splash-icon.png` a changé avec la version C (#457) : c'est maintenant un **carré opaque** de 512 × 512 (PNG RGB, sans canal de transparence), au fond `#17395C`, logo blanc et bleu clair au centre. Le constat du plan (« fond transparent, centre blanc ») ne vaut plus.
- L'icône adaptative de `main` a le fond `#17395C` (#558). Le fond `#FFFFFF` de la question 1 suivait l'ancienne icône blanche ; il contredit `main`.

**Ce qui change dans le plan**

| Point | Plan du 16 déc. | Avenant |
|---|---|---|
| Question 1, fond | `#FFFFFF` | **`#17395C`**, en clair comme en sombre. Sur `#FFFFFF` ou sur `#0F1A2B` (fond actuel du lancement), le carré opaque de l'image se verrait autour du logo ; sur `#17395C`, il se fond dans l'écran, comme l'icône du téléphone |
| Étape 1 | `image`, `imageWidth` 200, `contain`, fond | même bloc, avec le fond `#17395C` ; rien d'autre dans `app.json` (le `backgroundColor` général `#0F1A2B` et l'icône adaptative ne bougent pas) |
| Étape 2, test | exige aussi `#FFFFFF` | même test (bloc déclaré, fichier présent, PNG d'au moins 512 px), avec `#17395C` |
| Étape 3, construction | APK dans un conteneur Linux, par le coordinateur | **pas de construction Gradle sur cette branche**. Contrôle léger : `expo prebuild --platform android --no-install` dans une copie jetable hors du dépôt, pour voir que `splashscreen_logo` vient de l'image et que la couleur du fond est `#17395C` dans `values/colors.xml` |
| Étape 4, mesure | sur l'émulateur | **déplacée** vers la mesure « après » de MOB-03, sur un vrai téléphone, avec une APK qui contient cette image ([mob-03-mesure-ouverture.md](mob-03-mesure-ouverture.md), question 5) |

**La branche du 16 déc.** (`fix/mob-03-image-lancement`, `aa79e5c6`, jamais poussée) : elle est **remplacée**, ni supprimée ni poussée. On en reprend le plan (`9fc810d3`, repris tel quel par cherry-pick) et le test de `88dd8fb6`, adapté au fond `#17395C`. On n'en reprend pas la fiche de session (`aa79e5c6`) ni sa base (`feat/mob-ab-c`, déjà fusionnée dans `main` par #457).

**Vérifications** : `npm test` dans `mobile` (la suite entière, dont `image-lancement.test.js`), preuve que le test mord (sans la clé `image`, il échoue), `npx eslint src` comme la CI, `node scripts/verifier-neutre.mjs`.

**Périmètre d'écriture** : `mobile/app.json` (bloc `expo-splash-screen` seulement), `mobile/__tests__/image-lancement.test.js`, ce plan, la fiche de session.
