> Fiche de mission, tenue par le coordinateur. Agent : agent de Cursor. Dossier : `..\travaux-planner\mob-essai-01`. Inscrite le 18 déc. 2026 (9 h 39), complétée à 10 h 01 (barre du bas). Correctif S, sans migration : plan court validé par le coordinateur (délégation du 15 nov.).

# Correctifs de l'essai MOB-01 · (1) l'icône est celle de HESTIM ; (2) la barre du bas passe sous la barre du système

Constat du chef (18 déc., essai MOB-01 sur son Android) : sur l'écran d'accueil du téléphone, l'icône « Planner » est le **logo de HESTIM** (moulinet en triangles bleu, rouge, orange et vert). C'est le cas depuis la création de l'application (`d725c8ac`). Les fichiers fautifs sont `mobile/assets/icon.png` et `mobile/assets/adaptive-icon.png` ; `favicon.png` et `splash-icon.png` sont à vérifier. Le logo dans l'application, lui, est juste (`src/intro/LogoPlanner.jsx`).

## Où

Branche `fix/mob-essai-01`, partie de `origin/fix/mob-adresse-iplanner` (l'APK de l'essai en part ; la PR visera `feat/mob-ab-c`). Dossier `mob-essai-01`. **Deux correctifs, un commit (ou plus) chacun, dans cet ordre.**

## Plan court (validé)

1. **Source unique** : le logo officiel de l'icône, `shared/charte/logos-officiels/planner-variante-4-icone-app.svg` (charte, #220). Aucune autre image : aucun logo d'école dans les icônes.
2. **Fichiers produits** (PNG, rendus depuis le SVG par un script versionné, par exemple `mobile/outils/icones.mjs`, avec `sharp` ou `@resvg/resvg-js` en dépendance de développement seulement, ou par un rendu déjà présent dans le dépôt) :
   - `icon.png` 1024 × 1024 : le carré arrondi du logo sur un fond plein `#17395C` qui occupe toute l'image (iOS refuse la transparence) ;
   - `adaptive-icon.png` 1024 × 1024 : **le livre et l'horloge seuls**, dans la zone sûre d'Android (cercle central de 66 %, soit environ 680 px), fond transparent ; dans `app.json`, `android.adaptiveIcon.backgroundColor` devient `#17395C` ;
   - `favicon.png` (48 × 48) et `splash-icon.png` : le même logo, si ce n'est pas déjà le cas.
3. **Test de régression** (un correctif, un test) : un test Jest qui lit les en-têtes PNG et vérifie les dimensions des quatre fichiers et leur empreinte (SHA-256) contre celles produites par le script, ainsi que la `backgroundColor` de `app.json`. Prouve qu'il mord : remets l'ancien `icon.png` dans un dossier à toi et montre qu'il échoue.
4. **Vérification visuelle** : place dans ton rapport une capture du rendu de l'icône adaptative en masque rond et en masque carré (des PNG composés par le script suffisent ; pas d'émulateur exigé).

## Correctif 2 · la barre d'onglets passe sous la barre de navigation du système

Constat du chef (18 déc., captures de deux Android : l'un avec les trois boutons de navigation, l'autre avec les gestes) : la barre d'onglets flottante de l'application (`mobile/src/navigation/BarreOnglets.jsx`) passe en partie sous la barre du système. Les libellés « Aujourd'hui », « Planning » et « Compte » sont coupés en bas.

Piste (à vérifier, pas à croire) : `ecartBas` (`mobile/src/navigation/barre.js:148`) vaut `Math.max(insetBas - 8, 12)`. Il retire 8 points de la marge du système, donc la barre empiète **par construction**. Vérifie aussi d'où vient `insets` (la prop de `tabBar` de react-navigation, ou `useSafeAreaInsets()` de `react-native-safe-area-context` ; un `SafeAreaProvider` est dans `src/app/_layout.jsx`), ce que vaut la marge en mode bord à bord sous Expo 58 avec trois boutons ou avec les gestes, et si la hauteur de la pilule (`PILULE_H`, libellés compris) tient au-dessus de cette marge. Corrige aussi la marge basse du contenu des écrans à onglets, pour que le dernier élément d'une liste ne passe pas sous la barre.

Attendu :
- la barre entière (pilule et libellés) au-dessus de la marge du système, quel que soit le mode de navigation, avec un écart minimal constant (par exemple 8 points) ;
- un test de régression sur `ecartBas` et sur la marge du contenu : avec une marge système de 48 (trois boutons) ou de 24 (gestes), le bas de la pilule doit être au-dessus de la marge. Prouve qu'il mord avec l'ancienne formule ;
- des captures de l'émulateur en mode trois boutons et en mode gestes (`adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton` ou `…gestural`), si l'émulateur démarre ; sinon, dis-le.

Fichiers permis en plus : `mobile/src/navigation/barre.js`, `mobile/src/navigation/BarreOnglets.jsx`, leurs tests, et le fichier qui donne la marge basse du contenu des onglets, si c'est lui qui est en cause (nomme-le dans ton rapport).

## Rendre

Fichiers permis : `mobile/assets/{icon,adaptive-icon,favicon,splash-icon}.png`, `mobile/app.json` (couleur de fond de l'icône adaptative seulement), le script, le test, `mobile/package.json` (dépendance de développement), ta fiche `docs/sessions/2026-12-18-fix-mob-essai-01.md`. Commits sur la branche, sans push et sans co-auteur. Rapport dans `sortie/`. Le coordinateur reconstruira l'APK.

Modèle : rapide, effort moyen.

## Correctif 3 · deux onglets allumés en même temps (ajout de 10 h 07)

Constat du chef (capture du prof, 9 h 55) : « Aujourd'hui » a sa pastille, et l'avatar de « Compte » est aussi en couleur vive. On dirait deux onglets actifs. Une seule marque d'onglet actif à la fois : l'avatar de « Compte » au repos prend la couleur neutre des autres icônes et ne passe en couleur que si « Compte » est actif. Il faut un test de régression qui vérifie le style de l'avatar quand l'onglet actif est un autre.

## Correctif 4 · revenir à l'écran précédent en glissant (ajout de 10 h 07)

Le chef : « on doit pouvoir retourner sur l'écran précédent, chez tous les utilisateurs, juste en glissant ». Sur iOS, la pile native le fait déjà (vérifie que rien ne le coupe). Sur Android, active un glissement depuis le bord gauche vers la droite qui revient en arrière, sur les écrans empilés (pas entre les onglets), si `react-native-screens` ou la pile d'expo-router le permettent sans nouvelle dépendance majeure (par exemple `gestureEnabled` avec `fullScreenGestureEnabled` ou `gestureDirection`, selon la version installée). Le geste ne doit jamais faire quitter l'application depuis la racine, et le retour du système reste disponible. **Si c'est impossible sans une dépendance nouvelle ou un changement de navigateur, arrête-toi et écris-le dans ton rapport, avec les options.** Test : la configuration des écrans empilés porte l'option de geste.

## Correctif 2 bis · une barre du bas propre à chaque système (ajout de 10 h 19)

Le chef : « la barre de navigation sur Apple et Android ne peut pas être la même, vu que sur Android la barre de navigation de l'appareil reste présente ». Donc :
- **iOS** : la pilule flottante actuelle est gardée, au-dessus de l'indicateur d'accueil ;
- **Android** : une barre **pleine largeur, posée** (sans flotter) juste au-dessus de la barre du système, dans l'esprit de la barre de navigation Material 3 : même icônes, même libellés et un seul onglet actif. Son fond est opaque, et la marge basse du système est comblée par la couleur de la barre ou celle de la page, jamais laissée transparente au-dessus du contenu.
Un seul composant, avec une variante par `Platform.OS`, et un test pour chaque variante (position, marge, hauteur). Le contenu des onglets garde une marge basse égale à la hauteur réelle de la barre de la plateforme.

## Correctif 5 · les titres des applications tiennent sur une ligne (ajout de 10 h 19)

Constat du chef (capture du 18 déc., feuille Applications de l'étudiant) : les titres se coupent au milieu d'un mot (« Document / s », « Bibliothèq / ue »). Le chef demande de **réduire la police pour que chaque titre tienne sur une ligne**. Dans `mobile/src/navigation/FeuilleApplications.jsx:65` : `numberOfLines={1}`, une taille de base plus petite que `text-sm`, `adjustsFontSizeToFit` avec un `minimumFontScale` qui reste lisible (0,8 au plus bas), et la largeur de la colonne pour le titre entier. Vérifie le plus long titre en français, en anglais et en arabe, avec la plus grande taille de police du système. Il faut un test de régression qui vérifie `numberOfLines={1}` et l'ajustement sur le libellé des tuiles. Vérifie aussi les autres grilles de tuiles de l'app (s'il y en a) et applique-leur la même règle.
