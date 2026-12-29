# Devoirs sur le téléphone, trois améliorations : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branches | `feat/mob-devoir-photo` (lot C), `feat/mob-copies-une-a-une` (lot D), `feat/mob-donner-devoir` (lot E) |
| Rédigé par | coordination de Cursor (Claude), le 29 décembre 2026 |
| **Validé** | par Claude20022002 le 29 décembre 2026 (« Oui, je valide le plan, code les trois améliorations ») |

## 1. Objet et critère de « terminé »

Le chef a accepté ces trois améliorations le 29 décembre, avec les sept autres de l'[audit](fix-mob-audit-ecrans.md). Chacune demande un plan avant le code.

| Lot | N° | Terminé quand |
|---|---|---|
| **C** | 1 | l'étudiant rend une copie écrite à la main en la photographiant depuis la fiche du devoir |
| **D** | 2 | le prof lit une copie, la note et passe à la suivante sans revenir à la liste |
| **E** | 6 | le prof donne un devoir avec un titre et une date, sur un écran à part, et ne perd pas sa saisie par erreur |

## 2. Ce qui existe

- **C.** `devoir/copie.js` n'ouvre que les fichiers du téléphone. `justificatifs/depot.js` sait déjà prendre une photo ou en choisir une. `stage/photo.js` la réduit à 1 600 px de large et à 2 Mo au plus, en JPEG. Le serveur accepte déjà PDF, Word, PowerPoint, PNG, JPEG et WebP, 20 Mo au plus.
- **D.** `Copies.jsx` montre jusqu'à trois boutons par étudiant, et la note se saisit dans la liste. La copie s'ouvre dans un autre écran, `/apercu`, qui la télécharge dans un dossier propre à l'école et au compte. `documents/Lecteur.jsx` affiche un PDF ou une image. `trierCopies` met déjà les copies à noter d'abord.
- **E.** `FormulaireDevoir.jsx` se déplie au-dessus de la liste des devoirs, avec tous ses réglages. « Annuler » et le retour effacent la saisie sans prévenir.

Aucun lot ne demande de migration, de route ni de dépendance.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Après « Publier la note », passer seul à la copie suivante ? | Non. L'écran confirme la note, et « Copie suivante » devient le bouton principal. Le prof garde le temps de se corriger. | accepté |
| 2 | Quels réglages mettre sous « Plus d'options » ? | Le thème, la règle de retard et les points à vérifier. Titre, consigne, énoncé et date limite restent visibles. | accepté |

## 4. Solution

### Lot C, rendre un devoir en photo

« Rendre ma copie » ouvre trois choix : « Prendre une photo », « Choisir une photo », « Choisir un fichier ».

- La photo passe par le même contrôle de signature et le même envoi qu'un fichier. Elle s'appelle « copie.jpg ».
- L'original pris par l'appareil est effacé du cache après la réduction. Le JPEG refait ne garde ni le lieu ni la date de prise de vue.
- L'étudiant voit sa photo avant de l'envoyer. « Envoyer » et « Reprendre » sont sous l'image : une page floue se voit là, pas après la note.
- Appareil refusé : une phrase dit d'ouvrir les réglages du téléphone. Les deux autres choix restent.
- Une seule photo par copie. L'écran le dit, et conseille un PDF pour plusieurs pages.
- `app.json` : les deux textes d'autorisation parlent aussi d'une copie de devoir. Ce changement se voit dans la prochaine version construite, pas dans Expo Go.

### Lot D, les copies une à une

```mermaid
flowchart LR
    L[Liste des copies] -->|toucher un étudiant| C[Copie et note]
    C -->|Publier la note| N[Note publiée]
    N -->|Copie suivante| C
    N -->|dernière copie| L
```

- La liste a une ligne par étudiant : son nom, puis son état ou sa note. Les copies à noter sont en tête, comme aujourd'hui.
- Le nouvel écran `classe-enseignant/devoir/copie/[etudiant].jsx` montre le nom et la remise, la copie, puis la note et le commentaire.
- Une copie déjà téléchargée s'affiche aussitôt. Sinon, le bouton écrit son poids avant de la télécharger. Un fichier Word ou PowerPoint s'ouvre dans une autre application, comme aujourd'hui.
- L'ordre des copies est fixé à l'ouverture. Une note publiée ne change pas la suite pendant que le prof avance.
- Un étudiant sans fichier garde « Noter la copie », pour un rendu papier, et « Accorder un délai ».
- Quitter avec une note non publiée demande une confirmation.
- `/apercu` et le nouvel écran partagent le téléchargement : il sort dans `apercu/useCopieEtudiant.js`. Aucune copie ne va dans le navigateur.

### Lot E, donner un devoir

- « Donner un devoir » ouvre l'écran `classes/[classe]/donner-devoir.jsx`. La liste des devoirs n'est plus poussée vers le bas.
- « Plus d'options » est fermé au départ. Sa ligne résume les réglages : « Retard accepté, 3 points à vérifier ». Les points repris du dernier devoir ne partent donc jamais sans être annoncés.
- Une erreur dans une option ouvre « Plus d'options ».
- Quitter avec une saisie commencée demande « Quitter sans donner ce devoir ? », y compris avec le geste de retour de l'iPhone.
- Au retour, la liste montre le reçu et le nouveau devoir.

## 5. Fichiers

| Lot | Créés | Modifiés |
|---|---|---|
| C | `devoir/ChoisirCopie.jsx`, `devoir/photoCopie.js` | `devoir/DevoirFichier.jsx`, `app.json`, textes |
| D | l'écran de la copie, `apercu/useCopieEtudiant.js` | `Copies.jsx`, `NoterCopie.jsx`, `app/apercu.jsx`, textes |
| E | l'écran du devoir, `ui/useSaisieEnCours.js` | `FormulaireDevoir.jsx`, `PartieDevoirs.jsx`, textes |

`ui/useSaisieEnCours.js` sert aux lots D et E : le lot E passe avant le lot D. Ordre proposé : C, E, D.

## 6. Données, sécurité, étude EP-18

- Le serveur garde ses contrôles : signature du fichier, taille, droits du prof sur la classe, dépôt fermé. Le téléphone ne les remplace pas.
- Aucune donnée nouvelle n'est gardée. Une photo part comme une copie, avec la même durée de conservation.
- **Sans téléphone** : la copie papier reste possible, et le prof la note sans fichier.
- **Connexion lente** : la photo est réduite avant l'envoi et son poids est écrit. Un envoi coupé se refait sans reprendre la photo.
- **Rien dans la salle** : rien ne change, le prof note depuis son téléphone.

## 7. Études

| Ligne | Étude | Appliquée ou écartée | Pourquoi |
|---|---|---|---|
| N3 | [registre des études](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | poids écrit avant un téléchargement, reprise après une coupure |

## 8. Tests

- **C** : les trois choix ; autorisation refusée ; photo abandonnée ; cache vidé dans chaque cas ; signature contrôlée ; envoi refait avec la même photo.
- **D** : une ligne par étudiant ; ordre fixe après une note ; dernière copie ; étudiant sans fichier ; Word ; sortie avec une note non publiée.
- **E** : titre et date suffisent ; résumé des options ; points repris annoncés ; erreur dans une option fermée ; sortie avec et sans saisie.
- Sur l'iPhone puis sur Android : l'appareil photo, le clavier sous la note, le geste de retour.
