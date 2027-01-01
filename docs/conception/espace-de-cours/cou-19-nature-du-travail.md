# COU-19 · Les formats d'une copie selon la nature du travail : plan court

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) |
| Branches | `etude/cou-19-nature-du-travail` (ce plan) ; `feat/cou-19-serveur`, `feat/cou-19-telephone`, `feat/cou-19-site` ensuite |
| Rédigé par | coordination de Cursor (Claude), le 31 décembre 2026 |
| Taille, migration | S ; **une migration**, une colonne facultative (0140 proposée, pas encore réservée) |
| **Validé** | chef, 31 déc. 2026 : « oui je valide » |

## 1. Objet et critère de « terminé »

Le chef, 31 décembre : « généralement les documents (format) dépendent de la nature du travail, par exemple un rapport (pdf, docx), une présentation (pptx, pdf) ».

Aujourd'hui, tous les devoirs acceptent les mêmes fichiers. Un étudiant peut rendre une photo à la place d'un rapport.

C'est terminé quand :

1. le professeur dit la nature du travail en donnant le devoir ;
2. l'étudiant lit les formats attendus avant de choisir son fichier, et son téléphone ne propose que ceux-là ;
3. le serveur refuse les autres, avec une phrase qui dit quoi envoyer ;
4. un devoir sans nature choisie se comporte comme avant.

## 2. L'accord avec la décision du 28 décembre

Le 28 décembre, le chef a retiré du plan COU-17 le choix des types et du poids par le professeur : « ça peut constituer une faille ».

Ce plan garde cette règle. **Le professeur choisit une nature dans une liste ; les formats de chaque nature sont écrits dans Planner.** Il ne voit ni type de fichier à cocher, ni poids. Une nature ne fait que réduire la liste permise à tous : aucune n'ajoute un format, et la limite de 20 Mo ne bouge pas.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Le professeur choisit la nature, Planner fixe les formats : est-ce bien ce que vous voulez, après la décision du 28 décembre ? | **Oui** | |
| 2 | Quelles natures ? | **Quatre**, dans le tableau ci-dessous | |
| 3 | Que se passe-t-il si le professeur ne choisit rien ? | **« Autre travail »** : tous les formats, comme aujourd'hui | |
| 4 | Peut-il changer la nature après la publication ? | **Seulement vers « Autre travail »**, qui accepte tout. Dans l'autre sens, un étudiant qui a préparé son fichier serait refusé | |

| Nature | Formats acceptés |
|---|---|
| **Rapport** | PDF, Word (.docx) |
| **Présentation** | PowerPoint (.pptx), PDF |
| **Travail écrit à la main** | photo (JPEG, PNG, WebP), PDF |
| **Autre travail** | tous ceux des trois lignes du dessus |

Les anciens `.doc` et `.ppt` ne sont dans aucune ligne.

## 4. Solution

- **Une seule table**, `shared/devoirs/natures.js`, lue par le serveur, le site et le téléphone. Les trois ne peuvent pas se contredire.
- **Serveur** : `POST /api/devoirs` prend `nature`, facultative, dans la liste fermée ; toute autre valeur répond 400. `PUT /api/devoirs/:id/copie` compare le type annoncé et le contenu réel du fichier à la nature du devoir. La fiche et la liste rendent `nature`, ou `null`.
- **Changement après publication** : `PUT /api/devoirs/:id/nature`, qui n'accepte que « Autre travail ».
- **Professeur** : une liste déroulante « Nature du travail » dans le formulaire, avec les formats écrits dessous.
- **Étudiant** : « À rendre en PDF ou Word (.docx) » au-dessus du bouton. Pour un rapport ou une présentation, « Prendre une photo » n'est pas proposé.
- **Ancienne application** : elle propose encore tous les fichiers ; le serveur refuse et la phrase du refus s'affiche.
- **L'énoncé** du professeur ne change pas.

## 5. Données et migration

Une colonne de `Devoirs` : `nature`, texte court, facultative. Vide veut dire « Autre travail », donc les devoirs existants ne changent pas. Le retour arrière est refusé tant qu'un devoir porte une nature.

## 6. Sécurité

- Choisir ou changer la nature demande `devoirs.ecrire` et de gérer ce devoir ; un étudiant hors de la classe reçoit 404.
- Le contrôle porte sur le contenu du fichier, pas sur son nom : une photo renommée en `.pdf` reste refusée.
- La nature se lit au moment du dépôt, dans la base, jamais dans la demande de l'étudiant.

## 7. Tests

- Chaque nature : ses formats passent, tous les autres sont refusés, au serveur, sur le site et sur le téléphone, d'après la même table.
- Refus : nature inconnue, champ en trop, étudiant qui envoie une nature, professeur d'une autre classe, passage de « Autre travail » à « Rapport » après la publication.
- Devoir ancien, sans nature : rien ne change.
- Migration jouée, annulée, rejouée.
- Écrans : clair et sombre, 320 points, texte à 200 %, lecteur d'écran.

## 8. Étapes

1. Serveur et migration (fusion par le chef).
2. Téléphone, professeur et étudiant.
3. Site.

Hors périmètre : de nouveaux formats (Excel, archives, vidéo), plusieurs fichiers par copie, les projets et les stages.
