# MOB-30, avenant 2 · Le minuteur comme celui de l'iPhone : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branche | `feat/mob-30-minuteur` |
| Rédigé par | la coordination de Cursor, le 2027-01-01 |
| **Validé** | par le chef, le 1er janvier 2027, avec les cinq propositions |

## 1. Objet et critère de « terminé »

Le chef, 1er janvier 2027, avec une capture du minuteur de l'iPhone : « Le minuteur comme ça ».

C'est terminé quand le prof :

1. règle la durée sur une seule bande, « 0 heure, 5 minutes, 0 s », où les nombres voisins rapetissent et pâlissent ;
2. lance et annule avec deux boutons ronds, sous les roues ;
3. peut donner un nom au minuteur ;
4. relance une durée récente d'un seul appui.

## 2. Ce qui existe

- `app/outils/minuteur.jsx` : trois roues dans trois cadres, leur nom au-dessus, trois durées rapides (5, 10, 15 min), un grand bouton « Démarrer » en bas.
- `formulaire/Roue.jsx` sert aussi à l'heure limite d'un devoir (`enseignant/devoirs/ChoixEcheance.jsx`).
- La fin est annoncée par une notification du téléphone, avec son réglage de son.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Quelles couleurs ? | **Celles de Planner**, en clair et en sombre. La forme vient de l'iPhone, pas le vert ni l'orange | retenu |
| 2 | Que devient « Sonnerie » ? | **Absente pour l'instant** : un iPhone ne laisse pas une application utiliser ses sonneries. Il faudrait nos propres sons, libres de droits, et une nouvelle version installée. Le son de notification du téléphone reste | retenu |
| 3 | Que montre « Récents » ? | **Les cinq dernières durées**, avec leur nom, gardées sur ce téléphone et effacées à la déconnexion. La première fois : 5, 10 et 15 min, à la place des durées rapides | retenu |
| 4 | Où apparaît la description ? | **Sous le temps restant, dans Récents et dans la notification de fin**, donc sur l'écran verrouillé. 40 caractères au plus. Vide : « Minuteur terminé » comme aujourd'hui | retenu |
| 5 | L'heure limite d'un devoir prend-elle la même forme ? | **Oui**, la roue est la même : une bande, deux colonnes | retenu |

## 4. Solution

**Réglage.** Trois colonnes sur une bande arrondie. L'unité est écrite à côté du nombre choisi et s'accorde : « 1 minute », « 2 minutes ». Deux voisins de chaque côté, de plus en plus petits et pâles. Si le téléphone réduit les animations, ils gardent leur taille. Le glissé, la vibration à chaque cran et le lecteur d'écran ne changent pas.

**Boutons.** Ronds, 72 points : à gauche « Annuler » (croix), à droite « Démarrer » (triangle), puis « Pause » et « Reprendre ». Le lecteur d'écran lit ces mots. « Annuler » est éteint tant que rien ne tourne. Sous 10 secondes, « Démarrer » est éteint et la raison s'écrit.

**Pendant le décompte.** L'anneau, le temps restant et l'heure de fin restent. La description s'ajoute dessous.

**Récents.** Une ligne par durée : le temps en grand, le nom ou « 5 min » dessous, un bouton rond qui lance tout de suite. La même durée avec le même nom n'apparaît qu'une fois. « Effacer » vide la liste. Quand un minuteur tourne, la liste est cachée.

## 5. Fichiers, sous `mobile/src`

| Fichier | | Rôle |
|---|---|---|
| `formulaire/Roue.jsx` | modifié | colonne sans cadre, voisins atténués, unité |
| `formulaire/BandeRoues.jsx`, `Cran.jsx`, `mesuresRoue.js` | créés | la bande, un nombre, les mesures communes |
| `app/outils/minuteur.jsx` | modifié | l'écran |
| `enseignant/outils/BoutonRond.jsx`, `ListeRecents.jsx`, `ReglageMinuteur.jsx` | créés | boutons ronds ; liste des récents ; roues et description |
| `enseignant/outils/recentsMinuteur.js` | créé | lire, ajouter, effacer |
| `enseignant/outils/{memoire,finMinuteur,textesMinuteur}.js` | modifiés | description, effacement à la déconnexion, textes |
| `enseignant/devoirs/ChoixEcheance.jsx` | modifié | la même bande |

Aucun paquet, aucune table, aucune route, aucune migration : le changement se voit sans réinstaller l'application.

## 6. Données

Durées et descriptions restent sur le téléphone. Elles ne partent jamais au serveur et s'effacent à la déconnexion. Une copie abîmée est ignorée.

## 7. Tests

- Roue : valeur après un défilement, bornes, lecteur d'écran, accord des unités, animations réduites.
- Récents : ordre, doublon, cinq au plus, effacement, déconnexion, copie abîmée, relance d'un appui.
- Description : dans la notification, 40 caractères, vide.
- Minuteur : les tests d'aujourd'hui (pause, reprise, verrouillage, moins de 10 secondes).
- Devoir : une heure posée depuis le site (14:20) s'affiche et se garde.
- Écrans : clair et sombre, 320 points, texte à 200 %.
