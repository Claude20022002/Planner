# Étude · Un meilleur style pour l'application mobile, d'après le site vitrine

| | |
|---|---|
| Exigence | **Toutes les plateformes suivent le style du site vitrine, avec les mêmes couleurs** (décision du chef, `decisions.md`) ; suite d'[UIX-10d](../interface/uix-10d-mobile-charte.md), qui a posé les couleurs, Inter et les arrondis |
| Module | [MOB](../../plan/modules/MOB-application.md), avec [UIX](../../plan/modules/UIX-interface.md) · **identifiant à attribuer par le coordinateur** (proposition : UIX-10h, question 1) |
| Branche | `etude/mob-style-application` (nom provisoire, en attendant l'identifiant), depuis `origin/main` (`0d06663a`) |
| Rédigé par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5), le 2026-12-05 |
| Nature | étude : elle mesure et propose ; le chef tranche. Un **prototype** suit sur la même branche (§ 9) : il sert à montrer, il ne part pas en production |
| **Validé** | en attente |

## 1. La question

L'application mobile a pris les couleurs et la police du site avec UIX-10d (#251, 22 nov.). À l'écran, elle ne lui ressemble pourtant pas encore. Ses icônes viennent d'une autre famille, ses boutons d'un autre dessin. Ses écrans vides ne sont que du texte, et rien ne bouge.

L'étude dit :
- ce qui manque, mesuré dans le code et vu sur l'émulateur ;
- ce que le site et les meilleures applications du domaine font, et ce qu'on en reprend ;
- quelles bibliothèques prendre (icônes, animation, composants) ;
- ce que montrera le prototype.

**Ses lecteurs** : le chef, qui tranche les questions du § 8 ; le coordinateur, qui attribue l'identifiant et relit.

## 2. Ce qui existe

### 2.1 La charte et le thème mobile

| Famille de `shared/charte/jetons.json` | Le site | Le mobile (`mobile/src/theme.js`) |
|---|---|---|
| `couleurs`, `sombre`, `statuts`, `panneau` | oui | **oui** (UIX-10d) |
| `rayons` | oui | **oui** : 8, 12 et 20 px (proposition 5 d'UIX-10d) |
| `typographie` | oui | **non** : aucune échelle, chaque écran choisit sa taille |
| `espaces` | oui | **non** : une fonction `espace()`, peu utilisée |
| `ombres` | oui (`ombre-carte`) | **non** |
| `mouvement` | oui (200 ms, courbe `0.22, 1, 0.36, 1`) | **non**, alors que la charte prévoit `courbe-tableau` « pour Motion (web) et Reanimated (mobile) » |
| `applications` (teintes `app-<id>`) | oui (logos série B) | non |

### 2.2 Audit des écarts (méthode du skill `expo-design-system`, 5 déc.)

Sur `mobile/src` : 85 fichiers, 8 725 lignes.

| Contrôle | Résultat |
|---|---|
| Tailles de police écrites dans les écrans | **241**, avec **20 valeurs différentes** (de 9 à 48) |
| Espacements hors d'une grille de 4 (0, 4, 8, 16, 24, 32, 48) | **101** ; valeurs fréquentes : 12 (52 fois), 10 (43), 6 (36), 14 (34), 2 (23) |
| Arrondis écrits en chiffres | 29, contre 75 qui passent par `rayons` |
| Couleurs écrites en dur | 16 hexadécimales dans 5 fichiers, plus 5 `rgba()` |
| Ombres | 6 à l'ancienne (`shadow*`, `elevation`), aucune `boxShadow` |
| Icônes | **64** `MaterialCommunityIcons` (`@expo/vector-icons`), **environ 45 noms**, dont une partie passe par des tables (`ICONES`, `ICONES_VUES`) ; d'un autre dessin que Lucide (site, web, `shared/icones`) |
| Animations | 4 fichiers seulement : volets du Tableau (`FlapTiles`), logo d'ouverture, feuille, terminal |

### 2.3 Ce que montre l'émulateur

Captures prises le 5 déc. sur Android 15 (Pixel 6, Expo Go), base de démonstration locale. Elles restent **hors du dépôt**, car l'identité de l'école de démonstration y paraît.

La base de démonstration n'a **aucune séance** (0 affectation) : le Tableau et la Semaine n'y montrent que leur état vide. Le prototype aura besoin de séances fictives (question 7).

| Écran | Constat |
|---|---|
| Tableau, Semaine | L'état vide est un titre et un paragraphe sur un grand fond gris : ni icône, ni action, ni repère de date |
| Compte | Les choix (Auto, Clair, Sombre ; Français, English) sont des boîtes à contour foncé de 2 px. Le site utilise des pilules |
| Compte | L'interrupteur des notifications est celui d'Android, gris, hors charte |
| Bouton secondaire | Contour bleu nuit épais et arrondi de 8 px. Le bouton secondaire du site est une pilule à contour fin |
| Connexion, mot de passe | Le bouton « Afficher le mot de passe » montre un « ○ » au lieu d'un œil |
| Barre d'onglets | Le « verre » (flou à 62 %) laisse voir le texte des écrans en dessous : on lit deux textes à la fois au bas du Compte |
| En-têtes | Les icônes (cloche, grille) sont de la famille Material, plus épaisses que Lucide |

### 2.4 Le site vitrine, vu à la largeur d'un téléphone

Capturé en 412 px de large (Edge sans fenêtre, hors du dépôt) : accueil, Applications, Étudiants, Emploi du temps. **Ce qu'on reprend :**
- **Titres** très gras, serrés, avec un passage en couleur (le « relief » choisi par le chef pour VIT-23) ;
- **Boutons en pilule** : l'action principale pleine, la secondaire avec un contour fin ;
- **Sections** alternées blanc et bleu très pâle, cartes de grand rayon (20 px) avec une ombre douce bleutée (`ombre-carte`) ;
- **Fiche de séance** : la salle en grand (« B204 »), une étiquette en petites capitales (« SALLE »), l'heure et la durée, puis une barre de couleur à gauche et une pastille d'état (« PLANIFIÉE ») ;
- **Icônes d'applications** : tuiles en aplat de la teinte `app-<id>` (série B, VIT-09d) ;
- **Onglets** de page en pilule (« Aperçu », « Fonctionnalités ») ;
- **Mouvement** : apparition douce au défilement, 200 ms, une seule courbe.

À vérifier par les sessions du site (hors de cette étude) : à 412 px, le titre de l'accueil, la ligne « Vous êtes : … » et la troisième colonne de la grille d'applications **débordent à droite** sur la capture.

## 3. Les applications du domaine

Principes relevés sur leurs pages de magasin d'applications, leurs notes de version et les avis publics. **Les captures d'écran restent à faire** (les applications se téléchargent, mais il faut un compte d'école pour les ouvrir). On n'en copie ni le dessin ni les textes.

| Application | Ce qu'elle fait bien | Ce qu'on en reprend |
|---|---|---|
| **Untis Mobile** (la plus proche de Planner) | La journée et la semaine d'abord ; les changements de cours (salle, annulation) se voient dans la grille | La séance qui change se voit sans ouvrir sa fiche : pastille d'état et barre de couleur. Ses avis reprochent des lenteurs au glissement d'une semaine à l'autre : nos transitions restent légères (§ 7) |
| **MyStudyLife** | Une vue « aujourd'hui » qui met en avant le cours suivant, avec le temps restant | Le Tableau ouvre sur **la prochaine séance**, en grand, comme la fiche de séance du site |
| **Canvas Student**, **Google Classroom** | Une couleur par cours, reprise partout | La couleur de l'enseignement (déjà dans `shared/tokens.js`) sur la barre de la fiche, dans la Semaine et dans la Bibliothèque |
| **Agendas des téléphones** | Liste du jour, trait de l'heure courante | Le trait « maintenant » dans la liste de la Semaine |

## 4. Bibliothèques

### 4.1 Icônes, et icônes animées

| Choix | Licence | Pour | Contre |
|---|---|---|---|
| **`lucide-react-native`** + Reanimated **(proposé)** | ISC | Mêmes dessins que le site, le web et `shared/icones/vivantes`. `react-native-svg` 15 et `react-native-reanimated` 4 sont déjà installés. Chaque icône s'importe seule (poids faible). Fonctionne dans Expo Go. Rien n'est chargé depuis Internet (EP-13) | Les animations sont à écrire : on porte en Reanimated celles de `lucide-animated` (MIT, web seulement), en les copiant dans le dépôt comme le site l'a fait |
| `lottie-react-native` (plus tard, moments forts) | Apache-2.0 | Inclus dans Expo Go ; utile pour un succès, un état vide ou un chargement | Fichiers JSON à dessiner aux couleurs de la charte ; poids à mesurer (EP-19) |
| Lordicon | licence payante, ou mention obligatoire | Beau catalogue | Licence, et dessin différent du site |
| Rive | MIT | Animations riches | Ne fonctionne pas dans Expo Go |

Les noms relevés ont un équivalent proche dans Lucide : `close` → `X`, `arrow-left` → `ArrowLeft`, `chevron-right` → `ChevronRight`, `bell-outline` → `Bell`, `magnify` → `Search`, `apps` → `LayoutGrid`, `qrcode-scan` → `ScanQrCode`, `bookshelf` → `LibraryBig`, `school-outline` → `GraduationCap`, `timer-sand` → `Hourglass`, etc. La table complète, vérifiée icône par icône, sera dans le prototype.

### 4.2 Composants

| Bibliothèque | Licence, activité (5 déc.) | Pour Planner |
|---|---|---|
| React Native Reusables (shadcn/ui pour React Native) | MIT, ~8,7 k ⭐, active | Composants copiés dans le dépôt, rendu sobre proche du site ; **impose NativeWind (Tailwind)** |
| HeroUI Native | Apache-2.0, ~3,7 k ⭐, très active | Finition et animations soignées ; **impose Uniwind (Tailwind)** |
| gluestack-ui | ~5,4 k ⭐ ; aucune licence lue par l'API de GitHub (à vérifier) | NativeWind |
| Tamagui | MIT, ~14 k ⭐ | Son propre système de style et un compilateur : lourd à adopter |
| React Native Paper | MIT, ~14,5 k ⭐ | Material Design : contraire au style du site |

**Proposition : aucune bibliothèque de composants entière**, mais un **petit jeu de composants maison** dans `mobile/src/ui/`, sur la charte. Trois raisons :
- **50 fichiers** lisent déjà le thème (`useTheme`, `creerStyles`). Toute bibliothèque ci-dessus ferait cohabiter un second système de style. Le skill `expo-design-system` le dit aussi : « ne jamais introduire un second système à côté de celui qui existe ».
- Tailwind serait une **dépendance majeure**, à décider par le chef, pour un gain surtout visuel que la charte permet déjà.
- `Formulaire.jsx` (MOB-11) a commencé ce jeu de composants : champ, bouton, lien.

On s'inspire du rendu de Reusables et de HeroUI, sans prendre leur code.

## 5. Propositions

### 5.1 Compléter le thème depuis la charte

Le thème lit les quatre familles qui manquent, comme il lit déjà les couleurs :

| Jeton mobile | Tiré de la charte | Valeurs proposées |
|---|---|---|
| `texte.*` (échelle nommée) | `typographie` (tailles du site ramenées au téléphone) | `titreEcran` 28, `titre` 22, `intertitre` 17, `texte` 16, `petit` 14, `legende` 12 (Inter 400 à 700). Les 20 tailles actuelles se rangent sur ces 6 |
| `espaces.*` | `espaces` (8, 16, 24, 40) complétés d'un pas de 4 et de 12 | 4, 8, 12, 16, 24, 40 |
| `ombres.carte` | `ombre-carte` | la même ombre, en `boxShadow` (pris en charge par React Native 0.86) |
| `mouvement.*` | `mouvement` | 120, 200, 320 ms ; courbe `Easing.bezier(0.22, 1, 0.36, 1)` |

### 5.2 Les composants (`mobile/src/ui/`)

Chacun a des variantes, une taille, des états (appui, désactivé, chargement) et accepte `style` :
- `Texte` : les six styles de l'échelle ;
- `Bouton` : en pilule, `principal`, `secondaire` (contour fin) ou `discret` ;
- `Carte` : rayon de 20 px et `ombre-carte` ;
- `Choix` : boutons groupés en pilule, à la place des boîtes du Compte ;
- `Pastille` : l'état d'une séance, en petites capitales ;
- `EtatVide` : icône animée, titre, texte et action ;
- `Icone` : Lucide, avec une animation au besoin.

Le `Switch` reste celui du téléphone, mais aux couleurs de la charte : on n'enveloppe pas un composant natif sans raison.

### 5.3 Les écrans du prototype

| Écran | Changement |
|---|---|
| **Tableau** | La prochaine séance en grand, en fiche comme sur le site (salle, heure et durée, enseignement, barre de couleur, pastille d'état). Puis le reste de la journée. Les volets de l'heure (`FlapTiles`) restent : c'est la signature de l'application |
| **Semaine** | Liste du jour avec le trait « maintenant », barres de couleur, pastilles d'état ; choix Liste, Semaine, Mois en pilule |
| **Compte** | `Choix` en pilule, cartes, icônes Lucide |
| **Connexion** | Logo Planner, bouton principal en pilule, œil Lucide pour afficher le mot de passe |
| **États vides** | `EtatVide` partout : icône animée, phrase, action (par exemple « Voir la semaine ») |
| **Barre d'onglets** | Icônes Lucide. L'icône active fait un petit rebond (120 ms). Fond plein, ou verre beaucoup plus opaque (question 5) |

### 5.4 Le mouvement

- **Quand** : seulement là où il dit quelque chose. Un appui (enfoncement), un changement d'onglet, une apparition de carte, un succès.
- **Comment** : la même courbe et les trois durées de la charte. On n'anime que `transform` et `opacity`, sur le fil de l'interface (Reanimated), pour les Android d'entrée de gamme (MOB-01).
- **Réglage du téléphone** : si « réduire les animations » est actif, tout mouvement s'arrête (`useReducedMotion` de Reanimated), comme `prefers-reduced-motion` sur le site.

## 6. Sécurité, isolation et exigences produit

- **EP-13** : aucune icône ni animation n'est chargée depuis un tiers. Tout est dans le paquet de l'application.
- **EP-19** : le poids du paquet (`expo export --platform android`) est mesuré avant et après, et écrit dans la PR du prototype. Lucide s'importe icône par icône. Si `@expo/vector-icons` n'est plus utilisé, sa police Material quitte le paquet.
- **Accessibilité** :
  - contrastes vérifiés par `shared/charte/contraste.mjs` ;
  - cibles tactiles d'au moins 44 px ;
  - icônes décoratives masquées aux lecteurs d'écran ;
  - l'état « occupé » des boutons rendu juste (constat de l'essai de MOB-11 : Android garde « busy » après le premier envoi).
- **Aucune donnée, aucune route, aucune migration.** Les écrans affichent les mêmes informations qu'aujourd'hui.

## 7. EP-18 : tous les contextes

| Contexte | Ce que fait la proposition |
|---|---|
| A. Élève sans téléphone | Sans objet : la proposition ne change que l'apparence de l'application |
| B. Connexion lente ou coupée | Rien de plus à télécharger à l'ouverture ; le poids du paquet est mesuré (EP-19). Les écrans hors ligne gardent leur fonctionnement |
| C. Téléphone d'entrée de gamme | Animations courtes, sur le fil de l'interface, coupées si le téléphone le demande ; pas de flou en plein écran si la question 5 retient le fond plein |

## 8. Questions au chef

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Identifiant et rattachement de ce travail | **UIX-10h**, « finition du mobile à la charte », suite d'UIX-10d ; le coordinateur l'inscrit | | le nom de la branche |
| 2 | Remplacer `@expo/vector-icons` (Material) par **`lucide-react-native`** (ISC, dépendance nouvelle) ? | **oui** : même famille d'icônes que le site et le web | prototype construit avec la proposition, à la demande de Whissy (5 déc.) ; **reste au chef** | la mise en production |
| 3 | Bibliothèque de composants, ou jeu maison sur la charte ? | **jeu maison** (`mobile/src/ui/`), sans Tailwind (§ 4.2) | prototype construit avec la proposition (5 déc.) ; **reste au chef** | la mise en production |
| 4 | Boutons en **pilule**, comme le site ? UIX-10d avait pris 8 px pour les commandes | **pilule** pour les boutons et les choix ; 8 px pour les champs | | non |
| 5 | Barre d'onglets : **verre** (transparent, flou) ou **fond plein** ? | **fond plein** : lisible sur tous les écrans, plus léger sur un petit téléphone | | non |
| 6 | **Lottie** pour les moments forts (succès, état vide) ? | **pas dans le prototype** ; à rouvrir après, avec des fichiers dessinés à la charte et leur poids mesuré | | non |
| 7 | Séances fictives dans la **base locale** (hors dépôt) pour les captures du Tableau et de la Semaine ? | **oui** : la base de démonstration n'en a aucune | **oui** (Whissy, 5 déc.) | réglée |
| 8 | Où montrer les captures avant et après, puisque la démonstration porte l'identité d'une école ? | une **école fictive** dans la base locale, puis captures jointes à la PR | **école fictive** (Whissy, 5 déc.) ; l'identifiant de l'étudiant affiché a aussi été rendu fictif dans la base locale | réglée |

## 9. Le prototype : ce qui sera montré

Sur cette branche (`etude/…` : un prototype qui ne part pas en production), après les réponses 2 et 3 :

1. **Le thème complété** (§ 5.1) et les composants de `mobile/src/ui/` (§ 5.2), avec leurs tests.
2. **Les écrans** : Connexion, Tableau, Semaine et Compte refaits avec eux ; icônes Lucide dans la barre d'onglets et les en-têtes.
3. **Trois icônes animées** portées de `lucide-animated` : la cloche, la coche et l'onglet actif.
4. **Captures avant et après**, en clair et en sombre, sur l'émulateur ; poids du paquet avant et après.
5. **Une PR en brouillon** qui montre tout cela au chef.

Si le chef retient le style, la mise en production suit en `feat/`, avec un plan court et un découpage écran par écran : un commit par écran, l'audit du § 2.2 refait à chaque fois.

## 10. Hors périmètre

- Logos, icône de l'application et écran de lancement (UIX-10c, qui attend les SVG officiels).
- Les jeux (UIX-10e).
- Le contenu et les fonctions des écrans : seule l'apparence change.
- Le site vitrine (le débordement relevé au § 2.4 revient à ses sessions).
- `docs/plan/suivi.md`.

## 11. Résultat du prototype (5 déc.)

Commit `acdf26ec` sur `etude/mob-style-application`. Essai sur émulateur Android 15 (API 35, Expo Go, SDK 57), base locale : école fictive « École Exemple », dix séances fictives, identifiant de l'étudiant rendu fictif. Rien de cela n'est dans le dépôt.

### 11.1 Avant, après

À gauche l'application de `main`, à droite le prototype. Le rond gris en haut à droite est le bouton d'outils d'Expo Go, pas l'application.

| Clair | Sombre |
|---|---|
| ![Tableau, clair](captures-style-mobile/clair-tableau.jpg) | ![Tableau, sombre](captures-style-mobile/sombre-tableau.jpg) |
| ![Semaine, clair](captures-style-mobile/clair-semaine-suivante.jpg) | ![Semaine, sombre](captures-style-mobile/sombre-semaine.jpg) |
| ![Compte, clair](captures-style-mobile/clair-compte.jpg) | ![Compte, sombre](captures-style-mobile/sombre-compte.jpg) |
| ![Semaine sans séance, clair](captures-style-mobile/clair-semaine-liste.jpg) | ![Connexion, clair](captures-style-mobile/clair-connexion.jpg) |

### 11.2 Mesures

| Mesure | Avant | Après |
|---|---|---|
| Paquet Android (`expo export --platform android`, Hermes) | 5 520 664 octets | 5 565 030 octets (**+43 Ko**, +0,8 %) : 22 icônes Lucide et `mobile/src/ui/` ; Material reste pour les écrans non repris |
| Tests de l'application | 93 | **103** réussis sur 103 (`styleEtude.test.js` : 10 tests) |
| `expo lint` | 0 erreur | 0 erreur (les 3 avertissements d'`i18n.js`, déjà là) |
| Connexion réelle avec le nouveau bouton et l'œil Lucide | | passe (étudiant de démonstration) |

### 11.3 Écarts avec le § 9, à relire

1. **Contraste des pastilles en sombre** : le test a trouvé « Reportée » sous 4,5:1 avec un fond teinté à 20 %. Le fond est teinté à 8 %, et un liseré de la couleur du statut dessine la pastille ; le test le garde.
2. **Libellés des onglets à 11 px**, sous l'échelle (12) : à 12 px, « Bibliothèque » est coupé sur un téléphone de 412 dp.
3. **Icônes animées** : la cloche (sonne à l'arrivée d'une alerte), l'onglet actif (rebond) et l'**apparition** de l'icône des états vides. La **coche** est prête (`ICONES.coche`, animation `apparition`), mais aucun écran du prototype n'a de moment de succès où la montrer.
4. **Le trait « maintenant »** de la liste du jour (§ 5.3) n'est pas fait : il touche au calcul de l'heure de l'école, hors du style.
5. **`Texte`** est créé, mais les écrans repris lisent l'échelle directement (`t.texte.*`) ; le composant servira à la mise en production.
6. **La barre de la fiche de la prochaine séance** prend la couleur de la filière, comme les lignes du Tableau en dessous (et non celle du cours).
7. **L'action de l'état vide** du Tableau reprend le libellé existant « Semaine » : pas de nouvelle clé dans `i18n.js`, qui dépasse déjà 860 lignes.
8. **`jest.config.js`** : Jest lit les icônes Lucide dans leur version CommonJS (le résolveur de React Native prend l'ESM, que Jest ne lit pas). Les couleurs des pastilles et des boutons sont dans `ui/tons.js`, sans React, pour être testées sans Reanimated.
9. **Le titre plus grand** (28 px, `Ecran.jsx`) s'applique à tous les écrans qui utilisent `Ecran`, au-delà des quatre repris.

## Sources

- Skills Expo officiels, dont `expo-design-system` (audit) : <https://github.com/expo/skills> (MIT)
- `lucide-react-native` : <https://www.npmjs.com/package/lucide-react-native> ; `lucide-animated` : <https://lucide-animated.com>
- `lottie-react-native` : <https://www.npmjs.com/package/lottie-react-native>
- React Native Reusables : <https://github.com/founded-labs/react-native-reusables> ; HeroUI Native : <https://github.com/heroui-inc/heroui-native> ; gluestack-ui : <https://github.com/gluestack/gluestack-ui> ; Tamagui : <https://github.com/tamagui/tamagui> ; React Native Paper : <https://github.com/callstack/react-native-paper>
- Untis Mobile, notes de version : <https://help.untis.at/hc/en-150/articles/360008379600-Untis-Mobile-Android-Release-Notes>
- Comparatif d'applications d'emploi du temps (2026) : <https://www.itechguides.com/10-best-time-table-apps-for-android-in-2026/>
