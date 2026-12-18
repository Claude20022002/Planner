> Fiche de mission, tenue par le coordinateur. Agent : agent de Cursor. Dossier : `..\travaux-planner\mob-icone-planner`. Inscrite le 18 déc. 2026 (9 h 39). Correctif S, sans migration : plan court validé par le coordinateur (délégation du 15 nov.).

# Correctif · l'icône de l'application est celle de HESTIM, pas celle de Planner

Constat du chef (18 déc., essai MOB-01 sur son Android) : sur l'écran d'accueil du téléphone, l'icône « Planner » est le **logo de HESTIM** (moulinet en triangles bleu, rouge, orange et vert). C'est le cas depuis la création de l'application (`d725c8ac`). Les fichiers fautifs sont `mobile/assets/icon.png` et `mobile/assets/adaptive-icon.png` ; `favicon.png` et `splash-icon.png` sont à vérifier. Le logo dans l'application, lui, est juste (`src/intro/LogoPlanner.jsx`).

## Où

Branche `fix/mob-icone-planner`, partie de `origin/fix/mob-adresse-iplanner` (l'APK de l'essai en part ; la PR visera `feat/mob-ab-c`). Dossier `mob-icone-planner`.

## Plan court (validé)

1. **Source unique** : le logo officiel de l'icône, `shared/charte/logos-officiels/planner-variante-4-icone-app.svg` (charte, #220). Aucune autre image : aucun logo d'école dans les icônes.
2. **Fichiers produits** (PNG, rendus depuis le SVG par un script versionné, par exemple `mobile/outils/icones.mjs`, avec `sharp` ou `@resvg/resvg-js` en dépendance de développement seulement, ou par un rendu déjà présent dans le dépôt) :
   - `icon.png` 1024 × 1024 : le carré arrondi du logo sur un fond plein `#17395C` qui occupe toute l'image (iOS refuse la transparence) ;
   - `adaptive-icon.png` 1024 × 1024 : **le livre et l'horloge seuls**, dans la zone sûre d'Android (cercle central de 66 %, soit environ 680 px), fond transparent ; dans `app.json`, `android.adaptiveIcon.backgroundColor` devient `#17395C` ;
   - `favicon.png` (48 × 48) et `splash-icon.png` : le même logo, si ce n'est pas déjà le cas.
3. **Test de régression** (un correctif, un test) : un test Jest qui lit les en-têtes PNG et vérifie les dimensions des quatre fichiers et leur empreinte (SHA-256) contre celles produites par le script, ainsi que la `backgroundColor` de `app.json`. Prouve qu'il mord : remets l'ancien `icon.png` dans un dossier à toi et montre qu'il échoue.
4. **Vérification visuelle** : place dans ton rapport une capture du rendu de l'icône adaptative en masque rond et en masque carré (des PNG composés par le script suffisent ; pas d'émulateur exigé).

## Rendre

Fichiers permis : `mobile/assets/{icon,adaptive-icon,favicon,splash-icon}.png`, `mobile/app.json` (couleur de fond de l'icône adaptative seulement), le script, le test, `mobile/package.json` (dépendance de développement), ta fiche `docs/sessions/2026-12-18-fix-mob-icone-planner.md`. Commits sur la branche, sans push et sans co-auteur. Rapport dans `sortie/`. Le coordinateur reconstruira l'APK.

Modèle : rapide, effort moyen.
