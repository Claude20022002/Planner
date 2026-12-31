# MOB-29 · Image, son ou courte vidéo dans une question, depuis le téléphone : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) et [QUI](../../plan/modules/QUI-quiz.md) |
| Branche | `etude/mob-29-medias-question` (ce plan), puis `feat/mob-29-medias-question` |
| Rédigé par | Claude (Opus 5.6), le 2026-12-31 |
| Taille, migration | M ; **aucune migration** |
| **Validé** | par Claude20022002, le 31 décembre 2026 : « Oui je valide » (les cinq propositions) |

## 1. Objet et critère de « terminé »

Demande du chef, le 31 décembre : « Il faut que sur les quiz, le prof puisse mettre des images, audio ou courte vidéo pour les questions. »

C'est terminé quand un prof ajoute, change et retire le média d'une question depuis son téléphone, et que la classe a le temps de voir ou d'écouter ce média pendant une partie en direct.

## 2. Ce qui existe

| Où | Image | Son | Vidéo |
|---|---|---|---|
| Créer, sur le site | oui, 5 Mo | oui, 10 Mo | oui, 20 Mo |
| Créer, sur le téléphone | **non** | **non** | **non** |
| Tableau de la classe | oui | oui | oui |
| Téléphone de l'étudiant, en direct | oui | renvoie au tableau | renvoie au tableau |
| Quiz à son rythme, dans le navigateur | oui | oui | oui |

- Le serveur sait déjà tout faire : `POST /api/studio-quiz/medias` vérifie la connexion, le type, la signature et la taille du fichier. Un prof a 300 Mo en tout.
- Le téléphone garde le média d'une question créée sur le site, mais ne le montre pas (`mobile/src/enseignant/quiz/question.js`).
- **Le chrono part dès que la question s'affiche.** Avec 20 secondes et une vidéo de 40 secondes, la question se ferme avant la fin de la vidéo.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | D'où vient le média ? | L'appareil photo ou la galerie pour une image et une vidéo ; un fichier pour un son ; et « Mes médias », ceux déjà déposés | oui, comme proposé (31 déc.) |
| 2 | Quelle durée pour une « courte vidéo » ? | **60 secondes** depuis le téléphone, 20 Mo au plus. Plus long : le prof la coupe avant, ou passe par le site, qui sait choisir un extrait | oui, comme proposé (31 déc.) |
| 3 | Enregistrer sa voix dans l'application ? | **Plus tard.** Il faut un module de plus dans l'application, donc une nouvelle installation chez les testeurs | oui, comme proposé (31 déc.) |
| 4 | Combien de temps pour répondre quand il y a un son ou une vidéo ? | **La durée de l'extrait, plus le temps de la question**, sans dépasser 120 secondes. Un temps réglé par le prof pour cette question reste tel quel | oui, comme proposé (31 déc.) |
| 5 | Faire jouer le son et la vidéo sur les téléphones de la classe ? | **Non** : trente téléphones décalés font du bruit. Le tableau joue le média, comme aujourd'hui | oui, comme proposé (31 déc.) |

## 4. Solution

- **Dans la carte d'une question ouverte**, une ligne « Ajouter une image, un son ou une vidéo ». Elle ouvre les choix dans la carte : Prendre une photo, Filmer, Galerie, Fichier audio, Mes médias. (Corrigé au codage : dans la carte et non dans une feuille, car l'iPhone n'ouvre pas l'appareil photo pendant qu'une feuille se ferme. « Mes médias » reste une feuille.)
- **Une fois ajouté**, la ligne montre la vignette de l'image, ou une icône avec le nom et la durée, et deux actions : Changer, Retirer. Un champ « Description » sert aux lecteurs d'écran.
- **L'image** est réduite sur le téléphone à 1 600 px avant l'envoi, sans ses données de lieu (même code que les photos des devoirs).
- **La vidéo** est réduite par le téléphone au moment du choix (réglage de `expo-image-picker`). Trop longue ou trop lourde, elle est refusée avant l'envoi, avec la raison.
- **L'envoi** montre qu'il est en cours et se reprend après une coupure. La question ne prend le média qu'une fois l'envoi fini.
- **Le chrono** (question 4) se calcule au serveur, dans `shared/quiz/studio/direct.js`, quand la question n'a pas son propre temps.
- Aucun module natif ajouté : l'essai sous Expo Go continue.

## 5. Fichiers

| Fichier | Rôle |
|---|---|
| `mobile/src/enseignant/quiz/medias.js` (créé) | choisir, réduire, contrôler et envoyer |
| `mobile/src/enseignant/quiz/editeur/MediaQuestion.jsx`, `FeuilleMedia.jsx` (créés) | la ligne et la feuille |
| `mobile/src/enseignant/quiz/question.js`, `editeur/CarteOuverte.jsx`, `useEditeurQuiz.js`, `textesEditeur.js` | le média entre dans le brouillon |
| `shared/quiz/studio/direct.js`, `backend/services/studio/directEtat.js` | le temps d'une question avec son ou vidéo |

## 6. Sécurité et données

- Le serveur garde ses contrôles : prof connecté, type dans une liste fermée, signature réelle, taille, quota. Le téléphone ne fait que prévenir plus tôt.
- Un média n'est lisible que par son auteur, puis par les étudiants de la partie, une fois la question affichée.
- L'accès à l'appareil photo se demande au moment du geste.
- **Place** : les médias sont aujourd'hui dans la base de données. Une classe entière de profs qui filment la fera grossir, et les sauvegardes avec elle. Le stockage de fichiers du serveur est à régler avant un usage large.

## 7. Tests

- Brouillon : ajouter, changer, retirer ; un média venu du site est gardé si l'on n'y touche pas.
- Refus avant l'envoi : type, 5, 10 et 20 Mo, 60 secondes, fichier vide ; envoi coupé, puis repris.
- Refus du serveur : le média d'un autre prof, un fichier renommé, un champ en trop.
- Chrono : question avec vidéo sans temps réglé, avec temps réglé, extrait plus long que 120 secondes.
- Écrans : clair et sombre, 320 points, texte agrandi à 200 %, TalkBack.
- **À l'essai sur l'iPhone** : le format que rend la galerie pour une vidéo. L'iPhone filme en `.mov`, que le serveur refuse ; la réduction doit rendre un `.mp4`. À vérifier en premier, car la suite en dépend.

## 8. Étapes

1. L'image, depuis l'appareil, la galerie et « Mes médias » : **codée le 31 décembre**. À cette étape, les textes ne parlent que d'images (« Ajouter une image », « Mes images »).
2. La vidéo et le son, après la vérification du format.
3. Le chrono.

Retour arrière : la ligne se retire ; les questions gardent leurs médias.

Constat du 31 décembre : ni le site ni le téléphone ne proposent de supprimer un média, alors que le serveur sait le faire. Un prof dont les 300 Mo sont pleins ne peut que reprendre un média déjà déposé. À ajouter à l'étape 2, avec les vidéos.

Hors périmètre : enregistrer sa voix, couper une vidéo sur le téléphone, plusieurs médias par question, une image par réponse.
