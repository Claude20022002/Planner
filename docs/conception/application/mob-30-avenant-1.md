# MOB-30, avenant 1 · Retours du chef après l'essai sur iPhone : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branche | `etude/mob-30-avenant-1` (ce plan), puis une branche par lot |
| Rédigé par | Claude (Opus 5.6), coordination, le 2027-01-01 |
| **Validé** | par le chef, le 1er janvier 2027, avec les six propositions |

## 1. Objet et critère de « terminé »

Le chef, 1er janvier 2027 : « Modifie le minuteur pour qu'il soit comme celui de apple sur iphone. Améliore le tirage au sort pour qu'il soi comme ceux d'un jeu. Le partage de la liste des groupe doit se faire vers les étudiants ? […] le choix de l'heure doit être comme sur les application apple. […] je ne retrouve plus le moyen d'effectuer l'appel dans la classe. »

C'est terminé quand :

1. le minuteur se règle avec des roues et prévient à la fin, même téléphone verrouillé ;
2. le tirage fait défiler les noms, ralentit, puis s'arrête sur l'étudiant tiré ;
3. les étudiants reçoivent la liste des groupes dans Planner, quand le prof la leur envoie ;
4. l'heure d'un devoir se choisit avec une roue ;
5. l'appel s'ouvre depuis la page de la classe.

Cet avenant remplace, dans le [plan de MOB-30](mob-30-outils.md), « sans roue qui tourne », « pas de son, pas de confettis ».

## 2. Ce qui existe

- **Minuteur** (`app/outils/minuteur.jsx`) : trois durées et deux champs à boutons plus et moins. À la fin, il vibre si l'application est ouverte. Téléphone verrouillé, il ne dit rien.
- **Tirage** (`app/outils/tirage.jsx`) : le nom apparaît en fondu.
- **Groupes** (`app/outils/groupes.jsx`) : « Partager la liste » ouvre le partage du téléphone. Les étudiants ne reçoivent rien dans Planner.
- **Heure d'un devoir** (`enseignant/devoirs/ChoixEcheance.jsx`) : quatre heures proposées, ou une heure tapée en chiffres.
- **Appel** : il s'ouvre depuis une notification, la fiche de la séance et les trois points de sa carte dans l'agenda, le jour même. La page de la classe (`app/classes/[classe]/index.jsx`) n'y mène pas. Sur le site, elle a un onglet « Appel ».
- **Tablette** : `app.json` porte `supportsTablet: false` et `orientation: portrait`. Aucun écran n'est prévu pour une largeur de tablette.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | La roue : la nôtre, ou celle du téléphone ? | **La nôtre**, même geste que sur iPhone, identique sur Android. Celle du téléphone ajoute un paquet, et Android montrerait une horloge | retenu |
| 2 | À la fin du minuteur, un son ? | **Oui**, une notification avec le son du téléphone, aussi quand il est verrouillé. En mode silencieux, il vibre seulement | retenu |
| 3 | Le tirage : quelle forme de jeu ? | **Les noms défilent comme une machine à sous**, environ 3 secondes, avec de petites vibrations, puis quelques confettis. Une roue dessinée devient illisible au-delà d'une douzaine de noms | retenu |
| 4 | Les groupes : comment les étudiants les reçoivent-ils ? | **Une annonce à la classe**, sans e-mail, après confirmation. Chacun lit tous les groupes. « Partager » reste en second choix | retenu |
| 5 | L'appel dans la classe : que montrer les autres jours ? | **La ligne « Appel » reste toujours visible**. Le jour d'une séance, elle ouvre l'appel. Sinon, elle dit quand est la prochaine séance | retenu |
| 6 | La tablette : quand ? | **Un plan à part, après ces lots**, avant la publication dans les boutiques | retenu |

## 4. Solution

**Une roue, deux usages.** `formulaire/Roue.jsx` : une colonne qui défile et s'arrête sur une valeur, avec une petite vibration à chaque cran. Le minuteur en aligne trois (heures, minutes, secondes), le devoir deux (heures, minutes). Au lecteur d'écran, chaque roue s'ajuste d'un glissé et dit sa valeur. Aucun paquet ajouté.

**Minuteur.** Roues au repos. Ensuite, un anneau qui se vide, le temps restant au centre et l'heure de fin dessous. Deux boutons, « Annuler » et « Démarrer », puis « Pause » et « Reprendre ». Les trois durées rapides restent. L'heure de fin programme une notification sur le téléphone ; la pause, l'annulation et la déconnexion la retirent. Sans autorisation, le minuteur marche comme aujourd'hui et l'écran le dit.

**Tirage.** L'étudiant est tiré d'abord, avec la règle d'aujourd'hui : chacun passe une fois. L'animation ne fait que le révéler. Un appui pendant le défilement montre tout de suite le résultat. Si le téléphone réduit les animations, le nom s'affiche directement.

**Groupes.** « Envoyer aux étudiants » montre la liste, puis publie une annonce au groupe par la route qui existe (`POST /annonces`). Une liste trop longue pour une annonce est refusée avant l'envoi, avec une phrase.

**Heure d'un devoir.** Une ligne « Heure limite, 23:59 » ouvre la roue. Les mêmes contrôles restent : à venir, moins d'un an, heure de l'école.

**Appel.** Une ligne « Appel » en tête de la page de la classe. Elle lit les séances du prof et ne s'ouvre que si le serveur a donné le droit d'appeler.

## 5. Lots : un seul propriétaire par fichier

| Lot | Agent | Fichiers sous `mobile/src` | Taille |
|---|---|---|---|
| **A. Roue, minuteur, heure** | Codex | `formulaire/Roue.jsx`, `app/outils/minuteur.jsx`, `enseignant/outils/{minuteur,memoire,finMinuteur,textesMinuteur}.js`, `enseignant/outils/Anneau.jsx`, `enseignant/devoirs/ChoixEcheance.jsx`, `enseignant/choixDate.js` | M |
| **B. Tirage, groupes** | agent de Cursor | `app/outils/{tirage,groupes}.jsx`, `enseignant/outils/{tirage,groupes,textesTirage,envoiGroupes}.js`, `enseignant/outils/{DefileNoms,Confettis}.jsx` | M |
| **C. Appel dans la classe** | agent de Cursor, après B | `app/classes/[classe]/index.jsx`, `classes/LigneAppel.jsx`, `classes/{prochaineSeance,textesAppel}.js` | S |
| **Intégration et relecture** | Claude, coordination | `enseignant/outils/textes.js`, `i18n.js`, `enseignant/devoirs/textes.js`, documents | |

Chaque lot a ses tests dans `mobile/__tests__/`. Départ de A, B et C : `main`, une fois #769, #771 et #773 fusionnées, car ils touchent les mêmes écrans.

## 6. Données, sécurité

- Aucune table, aucune route, aucune migration.
- L'annonce des groupes part avec les droits d'aujourd'hui, vers un groupe du prof seulement. Elle contient des noms et des prénoms que la classe connaît déjà, rien d'autre.
- La notification de fin dit « Minuteur terminé » : ni classe, ni nom.
- Les noms restent en mémoire, jamais écrits sur le téléphone. Changer de compte vide tout.

## 7. Tests

- Roue : valeur lue après un défilement, bornes, lecteur d'écran.
- Minuteur : notification programmée, retirée à la pause et à l'annulation, déplacée à la reprise ; autorisation refusée ; téléphone verrouillé entre-temps.
- Tirage : le nom montré est celui qui a été tiré ; deux appuis rapides ne tirent pas deux fois ; animations réduites.
- Groupes : rien ne part sans confirmation ; réponse perdue ; liste trop longue ; un seul envoi.
- Heure : les contrôles d'aujourd'hui, et une heure posée depuis le site (14:20).
- Appel : séance du jour, deux séances le même jour, aucune séance, co-enseignant sans droit, séance annulée, sans réseau.
- Écrans : clair et sombre, 320 points, texte à 200 %.

## 8. Plans à part

- **Dépôt de supports simple, à plusieurs fichiers** : COU-21, plan confié à Codex le 1er janvier.
- **Cybel propose le titre et les consignes d'un devoir** : après les lots 1 et 2 de QUA-22, qui limitent et protègent l'usage de l'IA. Le prof donne le sujet, Cybel propose, le prof corrige et publie. Aucune donnée d'étudiant ne part.
- **Tablette** : question 6.
