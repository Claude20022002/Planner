# MOB-09 · pdf.js servi par l'application — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · chantier MOB ouvert par le chef le 5 déc. |
| Issue | #378 |
| Branche | `feat/mob-09-pdfjs-local` |
| Rédigé par | Whissy (`WhissyMt`), avec Claude Code, le 2026-12-05 |
| **Validé** | **oui, par Whissy, le 5 déc.** (questions 1 à 7), selon la consigne du chef du 5 déc. : Whissy valide sur sa branche, le chef relit la PR. Confirmation de cette consigne demandée au coordinateur dans #378 |
| Source mesurée | `origin/main` `0d06663a` |

## 1. Objet et critère de « terminé »

Sur Android, la WebView ne sait pas afficher un PDF : `mobile/src/documents/Lecteur.jsx` charge pdf.js **depuis cdnjs** à chaque ouverture (`Lecteur.jsx:15`). Conséquences : un PDF déjà téléchargé ne s'ouvre pas sans réseau, et chaque ouverture envoie une requête à un tiers (EP-13, décision du 16 nov.).

**Terminé quand** (issue #378, fichier du module) :

1. un PDF s'ouvre sur Android **en mode avion** ;
2. aucune adresse externe dans `Lecteur.jsx` ;
3. la liste des envois sortants (`docs/envois-sortants.md`) est à jour.

## 2. Ce qui existe

| Élément | Où | Constat |
|---|---|---|
| Lecteur Android | `Lecteur.jsx` : page HTML dans une WebView, `<script src=cdnjs…/pdf.min.js integrity=…>`, worker récupéré par `fetch` avec empreinte puis servi en `blob:` | Le fichier PDF, lui, est déjà local (envoyé en base64 par message) |
| Version | pdf.js **3.11.174** | `isEvalSupported: false` déjà posé (CVE-2024-4367) |
| Empreintes | `SRI.lib`, `SRI.worker` dans `Lecteur.jsx` | **Mesuré le 5 déc.** : les fichiers `build/pdf.min.js` (320 004 octets) et `build/pdf.worker.min.js` (1 087 212 octets) du paquet npm `pdfjs-dist@3.11.174` ont **exactement** ces empreintes sha512 : ce sont les mêmes fichiers que ceux de cdnjs |
| iPhone | moteur PDF natif de WebKit | Pas concerné : aucun envoi |
| Modules Expo | `expo-file-system` (dépendance), `expo-asset` 57.0.19 (dépendance d'`expo`) | De quoi embarquer un fichier et le relire |
| Envois sortants | `docs/envois-sortants.md`, § 2, ligne « Lecteur de PDF (Android) » | À retirer |

## 3. Questions et propositions

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Quelle version de pdf.js embarquer ? | **La même : 3.11.174.** Les fichiers sont identiques à ceux d'aujourd'hui (empreintes vérifiées) : aucun changement d'affichage, aucun risque de régression. Les versions 4 et suivantes ne livrent que des modules ES (`.mjs`), plus délicats dans une WebView ancienne ; une montée de version est un autre travail. | **oui** (Whissy, 5 déc.) | oui |
| 2 | D'où viennent les fichiers ? | **Copiés du paquet npm `pdfjs-dist@3.11.174`** dans `mobile/assets/pdfjs/` par un script `npm run pdfjs`, et **versionnés** avec leur licence (Apache 2.0). Un test vérifie que les fichiers versionnés ont toujours les empreintes ci-dessus. Raison : la construction EAS n'a alors rien à télécharger ni à générer. **Corrigé le 5 déc.** : `pdfjs-dist` n'est **pas** ajouté aux dépendances, car il entraîne `canvas` (module natif facultatif, binaire téléchargé ou compilé à chaque `npm ci`, avec `node-pre-gyp`, `tar` 6 et `nan` dans le verrou). Le script fait `npm pack pdfjs-dist@3.11.174` dans un dossier temporaire, sans rien installer ni exécuter, et copie les trois fichiers. | **oui** (Whissy, 5 déc.) ; correction **oui** (Whissy, 5 déc.) | oui |
| 3 | Comment la WebView les lit-elle ? | Les deux fichiers sont des **ressources** de l'application (extension propre, par exemple `.pdfjs`, ajoutée à `assetExts` dans `metro.config.js`, pour que Metro ne les compile pas). Au premier PDF, l'application les relit (`expo-asset` puis `expo-file-system`), les garde en mémoire, et les **insère dans la page HTML** : la bibliothèque dans un `<script>`, le worker en `blob:` comme aujourd'hui. **Pas** d'accès de la WebView aux fichiers du téléphone (`allowFileAccessFromFileURLs` reste fermé). | **oui** (Whissy, 5 déc.) | oui |
| 4 | Le poids de l'application augmente : acceptable ? | **Oui** : +1,4 Mo non compressé, environ +380 Ko compressé dans l'APK. En contrepartie, plus aucun téléchargement de 1,4 Mo à chaque premier PDF sur données mobiles (EP-18 : connexion lente). | **oui** (Whissy, 5 déc.) | non |
| 5 | Et si la lecture des fichiers locaux échoue ? | Même comportement qu'aujourd'hui quand pdf.js manque : l'écran affiche l'erreur de lecture (`surErreur`). **Aucun repli vers cdnjs.** | **oui** (Whissy, 5 déc.) | non |
| 6 | Garder un contrôle d'intégrité à l'exécution ? | **Non** : les fichiers font partie de l'application signée. Le contrôle se fait au dépôt, par le test des empreintes (point 2). | **oui** (Whissy, 5 déc.) | non |
| 7 | `expo-asset` arrive avec `expo`, mais n'est pas une dépendance déclarée du mobile : le déclarer ? | **Oui**, par `npx expo install expo-asset` (version du SDK 57) : Expo demande de l'installer explicitement. Ce n'est pas une bibliothèque nouvelle, elle fait déjà partie du SDK. | **oui** (Whissy, 5 déc.) | oui |

## 4. Solution

1. `mobile/package.json` : `expo-asset` en `dependencies` (question 7) ; script `pdfjs` (`mobile/scripts/pdfjs.js`) qui récupère `pdfjs-dist@3.11.174` par `npm pack` et copie les deux fichiers et la licence dans `mobile/assets/pdfjs/` (question 2, corrigée).
2. `mobile/metro.config.js` : ajoute l'extension des deux ressources à `assetExts`.
3. `mobile/src/documents/pdfjs.js` (nouveau, court) : charge une fois les deux ressources (texte), les garde en mémoire.
4. `mobile/src/documents/Lecteur.jsx` : plus de `PDFJS` ni de `SRI` ; la page HTML reçoit le texte de la bibliothèque (dans un `<script>`) et du worker (dans un `<script type="text/plain">`, converti en `blob:` comme aujourd'hui) ; le reste (message, rendu au défilement, `isEvalSupported: false`) ne change pas.
5. `docs/envois-sortants.md` : retrait de la ligne « Lecteur de PDF (Android) ».
6. `docs/plan/modules/MOB-application.md` : ligne MOB-09.

## 5. Tests

1. **Test des empreintes** (`mobile/__tests__/`) : les fichiers versionnés de `assets/pdfjs/` ont les empreintes sha512 de 3.11.174, et aucun ne contient `</script` (qui fermerait la balise où il est inséré ; vérifié le 5 déc. : aucun).
2. **Test « aucune adresse externe »** : `Lecteur.jsx` et `pdfjs.js` ne contiennent aucune adresse `http://` ni `https://`.
3. **Essai sur un téléphone Android, en mode avion** : un PDF déjà téléchargé s'ouvre, défile et se zoome. À faire par Whissy (Expo Go ou construction de développement) ; résultat dans la PR.
4. `expo lint`, tests du mobile, `expo export --platform android`.

## 6. Sécurité, données, retour arrière

- Aucune donnée, aucune migration, aucune route serveur.
- Un envoi vers un tiers disparaît ; rien n'est ajouté.
- La WebView ne reçoit aucun droit nouveau.
- Retour arrière : annuler le commit (le lecteur revient à cdnjs).

## 7. Hors périmètre

- Monter pdf.js en version 4 ou plus.
- Le lecteur de l'iPhone.
- MOB-07 (adresse de l'API), qui suit.
