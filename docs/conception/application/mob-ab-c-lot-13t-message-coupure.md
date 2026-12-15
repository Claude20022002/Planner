# MOB-ab-c · Lot 13t : le message après une coupure de téléchargement — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | constat à l'émulateur du 14 déc. (écart 4) : après une coupure, l'écran Document dit « Le document n’a pas pu être ouvert. Réessayez. » Le morceau `.part` est pourtant gardé, et l'appui suivant reprend à l'octet gardé. Le chef : « Poursuit ». |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance |
| Rédigé | le 2026-12-14, agent de Cursor |
| **Validé** | chef, 14 déc. : « Poursuit » sur l'écart suivant le lot 13s |

## 1. Objet et critère de « terminé »

L'écran Document ne dit pas qu'un fichier n'a pas pu s'ouvrir quand c'est le téléchargement qui s'est arrêté. Il dit que le téléchargement est interrompu et que le prochain essai reprend là où il s'est arrêté. Le bouton « Télécharger » reste. Rien ne repart tout seul.

**Terminé quand** un échec de transfert autre que « annulé » et autre que « taille » affiche « Téléchargement interrompu. Réessayez : il reprend là où il s’est arrêté. » (anglais : « Download interrupted. Try again: it continues where it stopped. »). L'ouverture d'un fichier déjà là, un lecteur en erreur, un lien de bibliothèque illisible, et un corps refusé (`taille`, le `.part` est effacé) gardent « Le document n’a pas pu être ouvert. Réessayez. »

## 2. Ce qui existe

`app/apercu.jsx` met `erreur` à vrai pour tout échec, et affiche toujours `app.document.erreur`. Le moteur (`documents/fichiers.js`) garde le `.part` sur une coupure (`interrompre`, ou une erreur réseau pendant le corps). `annuler` l'efface et n'affiche rien. L'action `erreur` du juge (`taille`) efface le morceau : promettre une reprise serait faux.

## 3. Ce qui change

`apercu.jsx` distingue `coupure` et `ouverture`. Seul le transfert qui n'est ni annulé ni refusé pour la taille est une coupure. Phrase neuve `app.document.coupure`, en français et en anglais. Le bouton et l'absence de relance automatique restent (lot 13r).

Avenant du coordinateur du 15 déc. : un refus 4xx n'est pas une coupure.

## 4. Hors périmètre

Pas de changement du moteur de reprise, ni du bouton, ni des autres phrases « Réessayez » de l'application.

## 5. Vérification

`apercu-projet-reseau.test.js` : l'échec réseau affiche la phrase de coupure, le bouton reste, rien ne repart. Puis ce test seul. À l'émulateur si le serveur de démo tourne encore : couper le serveur pendant le PDF de 4,0 Mo et lire la phrase.
