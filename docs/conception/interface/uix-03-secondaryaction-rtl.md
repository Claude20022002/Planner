# UIX-03 : les actions de liste qui ne suivent pas le sens de lecture

Relevé seul, sans code (demande du coordinateur de Cursor, 24 déc. après-midi). Fait sur la branche `test/uix-03-vague-1-fin` après la fusion d'`origin/main` (`052f15e6`), en lisant le code. Rien n'a été lancé dans un navigateur.

## Le défaut

`ListItem` de MUI place son `secondaryAction` avec des propriétés physiques : `position: absolute; right: 16px` pour les actions, et `padding-right: 48px` pour la ligne. Le projet n'a pas de greffon rtl pour Emotion, et ces valeurs ne s'inversent pas sous `dir="rtl"`. En arabe, les boutons restent à droite, par-dessus le début du texte, et la place qu'on leur réserve tombe du côté de la fin. Plusieurs de ces lignes ajoutent aussi un `pr` (`padding-right`) à la main, qui ne s'inverse pas non plus (RI-41).

Correctif déjà livré pour Mes notifications (`42dd6e9a`) : les actions suivent la ligne dans le flux (`ListItem` en flex, `ListItemButton` en `flex: 1`), avec `textAlign: "start"`. Le test `ligneNotification.test.js` le vérifie, rendu en arabe.

## Les quatre autres lignes

| # | Fichier | Ligne | Écran (route) | Physique ajouté à la main |
|---|---|---|---|---|
| 1 | `frontend/src/components/appel/VerificationSurprise.jsx` | 67 | Appel (`/appel/:id`) et projection de l'appel (`/appel/:id/projection`) | aucun (`disableGutters`) |
| 2 | `frontend/src/components/espaceCours/BibliothequeDialog.jsx` | 95 | Espace de la classe, fenêtre « Bibliothèque » (`/mes-classes/:idCours/:idGroupe`, `/mes-cours/:idCours/:idGroupe`) | `pr: 14`, ligne 100 |
| 3 | `frontend/src/components/espaceCours/LigneSupport.jsx` | 37 | Espace de la classe, supports d'une section (`SectionCours`), mêmes routes | aucun |
| 4 | `frontend/src/components/espaceCours/OngletAppel.jsx` | 62 | Espace de la classe, onglet Appel, mêmes routes | `pr: 9` ou `pr: 4`, ligne 72 ; `mr: 4` sur la puce, ligne 78 |

## Ce qu'il en reste à décider

- Aujourd'hui, ces écrans n'ont pas de textes arabes : sous `ar`, ils restent en français par le repli d'i18next. Le défaut ne se voit donc qu'en forçant l'arabe pour la relecture rtl. Il se verra chez tout le monde le jour où l'arabe entrera dans `LANGUAGES`.
- Le correctif est le même pour les quatre : les actions dans le flux, et `paddingInlineEnd` ou `marginInlineEnd` à la place de `pr` et de `mr`. Chaque ligne a un test rendu sous `dir="rtl"`, sur le modèle de `ligneNotification.test.js`.
- Les propriétaires sont à confirmer par le coordinateur : l'appel (1) et l'espace de la classe (2 à 4) ne sont pas des fichiers de l'équipe 7.
- La solution d'ensemble serait un greffon rtl pour Emotion. C'est une dépendance, et le choix revient au chef. Ce relevé ne la propose pas.
