# MOB-ab-c · Lot 13s : le logo de l'école lisible en thème sombre — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | constat à l'émulateur du 14 déc. (écart 5) : le logo, bleu foncé, disparaît sur le fond sombre. Revu le même jour sur les captures du bandeau. Le chef : « Vas y ». |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance |
| Rédigé | le 2026-12-14, agent de Cursor |
| **Validé** | chef, 14 déc. : « Vas y » sur ce lot |

## 1. Objet et critère de « terminé »

Le serveur ne donne qu'un logo, dessiné pour un fond clair. En thème sombre, l'en-tête le pose tel quel sur le fond nuit : il se confond.

**Terminé quand** le thème sombre pose ce logo sur le blanc de la charte (la cellule du thème clair), avec un peu d'air, et que le thème clair ne change pas. Le nom n'est toujours pas répété à côté du logo. Le lecteur d'écran lit toujours le nom.

## 2. Ce qui existe

`ui/BadgeEcole.jsx` affiche `badge.logo` (adresse du serveur, `ecole.js`) à 24 px de haut, largeur selon l'image, plafond 110 px. `accessibilityIgnoresInvertColors` empêche le téléphone d'inverser l'image. Sans logo, le nom court s'écrit. `board/Ecran.jsx` place le badge au-dessus du titre, sur `bg-fond`.

Le blanc est déjà dans la charte : `THEMES.clair.couleurs.cellule`.

## 3. Ce qui change

`BadgeEcole.jsx` seul. Si `useTheme().sombre`, l'image est dans une plaque : fond `THEMES.clair.couleurs.cellule`, rayon `rayons.xs`, 6 px sur les côtés et 2 px en haut et en bas. La hauteur totale reste sous 32 px (le chef a jugé 32 px trop grand le 9 déc.). En clair, aucun fond ajouté.

## 4. Hors périmètre

Pas de second fichier de logo. Pas de nom d'école dans le code. Le thème clair, la taille 24 px, et le repli sur le nom court restent. Les icônes Lucide de Projets et d'Idées sont un autre écart.

## 5. Vérification

`badge-ecole.test.js` : la plaque n'existe que si `sombre`, et elle prend la cellule claire. Puis ce test seul (`jest -w 2`). À l'émulateur, au prochain créneau : le logo se lit en sombre, et le clair est inchangé.
