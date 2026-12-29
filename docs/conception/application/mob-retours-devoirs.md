# Devoirs sur le téléphone, retours de l'essai iPhone du 29 décembre : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branche | `feat/mob-retours-devoirs`, à créer sur `fix/mob-lecture-fichiers` |
| Rédigé par | coordination de Cursor (Claude), le 29 décembre 2026 |
| **Validé** | par Claude20022002 le 29 décembre 2026 (« Oui, je valide ») |

## 1. Retours du chef

| N° | Écran | Retour |
|---|---|---|
| 1 | Étudiant, devoir | la photo est refusée : corrigé à part, sur `fix/mob-lecture-fichiers` |
| 2 | Étudiant, devoir | le passage de « Rendre ma copie » aux trois choix est brusque |
| 3 | Étudiant, fiche du prof | le titre manque, même quand le prof n'en a pas choisi |
| 4 | Prof, copies | une couleur doit montrer tout de suite qui a rendu |
| 5 | Prof, donner un devoir | « Thème » ne se comprend pas : le prof veut seulement que le devoir paraisse dans sa classe |

## 2. Ce qui existe

- `ChoisirCopie.jsx` remplace le bouton d'un coup, sans mouvement.
- `nomDe` (`cours/ficheCours.js`) écrit le titre choisi, sinon le nom seul. Le titre est facultatif et ne se devine pas (MOB-24, question 3).
- `Copies.jsx` écrit l'état de chaque copie en gris, sous le nom.
- Le thème est une section de la classe (COU-16, question 1). Il se choisit sur le téléphone, sous « Plus d'options », et sur le site.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Que montrer quand le prof n'a pas choisi de titre ? | « Enseignant » sous son nom, sur sa fiche. Le mot ne devine ni « M. », ni « Mme », ni un diplôme. Avec un titre, rien ne change : « Dr » devant le nom, et « Enseignant » dessous. | accepté |
| 2 | Que faire du thème ? | Le retirer du formulaire, sur le téléphone et sur le site. Le devoir paraît dans la classe. Un devoir déjà rangé sous un thème y reste. | accepté |

## 4. Solution

- **Transition.** Au toucher, les trois choix apparaissent en fondu, avec 12 px de montée, à la place du bouton ; « Annuler » fait l'inverse. Même passage vers la photo à relire. Durées de `ui/mouvement.js`. Mouvement réduit sur le téléphone : tout s'affiche d'un coup.
- **Copies.** Une pastille de couleur au bout de chaque ligne, avec un signe et un mot, car la couleur seule ne suffit pas :

| État | Signe | Couleur de la charte |
|---|---|---|
| Rendu, rendu papier | coche | `confirme` |
| En retard | horloge | `reporte` |
| Non rendu | cercle vide | texte atténué |

  L'ordre reste le même : les copies à noter d'abord. La phrase sous le nom garde la date et la note, sans répéter l'état.
- **Titre et thème** : selon les réponses. Le serveur garde la lecture des thèmes ; aucune migration, aucune route.

## 5. Fichiers

`mobile/src/devoir/` (`ChoisirCopie.jsx`, `DevoirFichier.jsx`), `mobile/src/enseignant/devoirs/` (`Copies.jsx`, `etats.js`, `OptionsDevoir.jsx`, `FormulaireDevoir.jsx`, `textes.js`), `mobile/src/cours/CarteEnseignant.jsx`, `frontend/src/components/devoirsFichier/FormulaireDevoir.jsx`, textes français et anglais.

## 6. Tests

- Mouvement réduit : aucun mouvement, les mêmes boutons.
- Chaque état de copie a son signe, son mot et sa couleur ; le lecteur d'écran dit l'état une seule fois ; contraste de 4,5:1 en clair et en sombre.
- Fiche d'un prof avec et sans titre.
- Un devoir part sans thème ; un ancien devoir garde le sien.

Retour arrière : annuler la PR. Aucune donnée n'est touchée.
