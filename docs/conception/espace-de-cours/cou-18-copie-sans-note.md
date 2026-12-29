# COU-18 · Valider un travail rendu sans mettre de note : plan court

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) |
| Branches | `etude/cou-18-copie-sans-note` (ce plan) ; `feat/cou-18-serveur`, `feat/cou-18-telephone`, `feat/cou-18-site` ensuite |
| Rédigé par | coordination de Cursor (Claude), le 29 décembre 2026 |
| Taille, migration | S ; **aucune migration** |
| **Validé** | par Claude20022002, le 29 décembre 2026 : « Oui, je valide le plan COU-18 avec tes propositions » (questions 1 à 5) |

## 1. Objet et critère de « terminé »

Le chef, 29 décembre : certains professeurs ne mettent pas une note à chaque TP ou TD rendu.

Aujourd'hui, une copie sans note reste « à noter » pour toujours. L'étudiant ne sait pas si son professeur l'a traitée.

C'est terminé quand :

1. un professeur valide une copie sans note, avec ou sans commentaire, au téléphone et sur le site ;
2. cette copie quitte les copies à traiter ;
3. l'étudiant lit « Validé, sans note » et le commentaire, et reçoit une notification ;
4. une copie sans note ne compte pas dans la moyenne, et ne s'affiche jamais comme un zéro ;
5. les copies notées se comportent comme avant.

## 2. Ce qui existe

| Endroit | Constat |
|---|---|
| `backend/models/DevoirRendu.js` | `note` et `note_le` acceptent déjà le vide. `note_le` est écrit à chaque note d'une copie en fichier. |
| `backend/utils/lectureNote.js`, `lireNotation` | exige un nombre. Il sert aussi aux copies de quiz (`services/studio/copies.js`), qui ne doivent pas changer. |
| `backend/services/devoirs/rendusFichier.js` | `noterCopie` enregistre la note et prévient à la première. `deposerCopie` refuse un nouveau fichier si la note est remplie. `vueRendu` ne dit pas si une copie sans note a été traitée. |
| `backend/services/devoirs/echeances.js`, `accorderDelai` | refuse un délai si la note est remplie |
| `backend/services/devoirs/listeFichier.js` | la moyenne écarte déjà les notes vides |
| `backend/services/devoirs/notificationsFichier.js` | le message écrit toujours « note/20 » |
| Téléphone, `enseignant/devoirs/etats.js`, `UneCopie.jsx`, `NoterCopie.jsx` | « à noter » veut dire : un fichier et pas de note. « Copie suivante » n'apparaît qu'après une note publiée. |
| Téléphone, `devoir/DevoirFichier.jsx` | montre déjà un commentaire sans note |
| Site, `pages/jeux/DevoirFichier.jsx` | cache le commentaire quand la note est vide |

## 3. Questions

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Le professeur choisit-il « sans note » en donnant le devoir, ou copie par copie ? | **Copie par copie.** Il peut noter certains travaux et pas d'autres, sans réglage à prévoir. Un choix à la création demanderait une migration ; il pourra venir plus tard. | oui, comme proposé (29 déc.) | tout |
| 2 | Peut-il valider sans note toutes les copies restantes d'un coup ? | **Oui**, par un bouton en bas de la liste, après une confirmation qui dit combien de copies sont visées. Sans lui, une classe de 40 demande 40 validations. | oui, comme proposé (29 déc.) | étape 1 |
| 3 | Que lit l'étudiant ? | **« Validé, sans note »**. Pas « Lu » ni « Vu » : avec la question 2, le professeur peut valider sans avoir ouvert chaque copie. | oui, comme proposé (29 déc.) | étapes 2, 3 |
| 4 | L'étudiant peut-il encore remplacer sa copie une fois validée ? | **Non**, comme pour une copie notée. | oui, comme proposé (29 déc.) | étape 1 |
| 5 | Le professeur peut-il retirer une note déjà publiée ? | **Non**, il peut seulement la corriger. L'étudiant l'a déjà reçue, et un champ vidé par erreur l'effacerait. Dans l'autre sens, ajouter une note à une copie validée reste possible. | oui, comme proposé (29 déc.) | étape 1 |

## 4. Solution

### 4.1 Les états d'une copie

```mermaid
stateDiagram-v2
    [*] --> ATraiter: l'étudiant rend sa copie
    ATraiter --> Notee: note publiée
    ATraiter --> SansNote: validée sans note
    SansNote --> Notee: note ajoutée
    Notee --> Notee: note corrigée
    SansNote --> SansNote: commentaire corrigé
```

Une copie est traitée si `note` ou `note_le` est rempli. D'anciennes lignes peuvent avoir une note sans date : la règle lit donc les deux. « Sans note » veut dire `note` vide et `note_le` rempli.

### 4.2 Serveur

- `PUT /api/devoirs/:id/copies/:idUser/note` accepte `note: null`. Une note absente du corps reste refusée (400) : le professeur doit dire « sans note », un oubli ne suffit pas. L'option est réservée aux devoirs ; les copies de quiz la refusent toujours.
- Sur une copie déjà notée, `note: null` répond 409, code `NOTE_DEJA_PUBLIEE`, et rien ne change (question 5). La ligne est lue et écrite sous verrou, pour que deux professeurs ne s'effacent pas.
- Route neuve, `POST /api/devoirs/:id/copies/valider`, pour les copies restantes (question 2). Le corps porte la liste des étudiants affichés, `{ etudiants: [id, …] }`. Le serveur ne valide que ceux de la classe qui ont un fichier et dont la copie n'est pas traitée. Une copie arrivée après l'affichage n'est donc pas validée. La réponse donne le nombre de copies validées.
- `rendu` et la liste de l'étudiant gagnent un champ `traite`, vrai ou faux. L'heure n'est pas rendue.
- `deposerCopie` et `accorderDelai` refusent une copie traitée, notée ou non, avec le code 409 actuel.
- Notification : « Devoir corrigé », avec le texte « TP 3 : validé, sans note. » à la première validation. Si une note arrive ensuite, l'étudiant reçoit la notification habituelle. Corriger un commentaire ne prévient pas, comme aujourd'hui.

### 4.3 Écrans

| Écran | Changement |
|---|---|
| **Professeur, une copie** (téléphone et site) | Le champ devient « Note sur 20 (facultative) ». Un seul bouton : « Publier la note » si le champ est rempli, « Valider sans note » s'il est vide. Une note mal écrite reste une erreur. Sur une copie déjà notée, vider le champ demande une note. |
| **Professeur, après validation** (téléphone) | « Validé, sans note », puis « Copie suivante » et « Ajouter une note » |
| **Professeur, liste** | Les copies à traiter d'abord. Une copie validée montre « sans note ». En bas : « Valider les 12 copies restantes sans note », seulement s'il en reste au moins deux. |
| **Étudiant, un devoir** | « Validé, sans note » à la place de la note, puis le commentaire, au téléphone et sur le site. Le bouton de dépôt disparaît, comme pour une copie notée. |
| **Étudiant, liste de ses devoirs** | « Rendu, validé sans note » |

« Copies à noter » devient « copies à traiter » dans les textes qui comptent.

## 5. Fichiers modifiés

| Où | Fichiers |
|---|---|
| Serveur | `utils/lectureNote.js` (option), `services/devoirs/rendusFichier.js`, `echeances.js`, `listeFichier.js`, `notificationsFichier.js`, `routes/devoirFichierRoutes.js` ; créé : `services/devoirs/validerCopies.js`, qui reçoit aussi `noterCopie`, car `rendusFichier.js` approche des 300 lignes |
| Téléphone | `enseignant/devoirs/` : `api.js`, `etats.js`, `NoterCopie.jsx`, `UneCopie.jsx`, `Copies.jsx`, `textes.js` ; `devoir/DevoirFichier.jsx`, `devoir/remise.js` ; `cours/devoirsCours.js` |
| Site | `components/devoirsFichier/Copies.jsx`, `pages/jeux/DevoirFichier.jsx`, `components/coursEtudiant/phrases.js`, textes français, anglais et arabe |
| Documents | `COU-espace-de-cours.md`, fiche de session |

## 6. Données

Aucune migration, aucune colonne nouvelle, aucune donnée personnelle nouvelle : le traitement T-10 du registre couvre déjà la note, le commentaire et le retard. La durée de garde des copies ne change pas.

COU-06, l'export des notes, laissera la case vide pour une copie sans note.

## 7. Sécurité et exigences produit

- Les deux routes gardent `exigerGestion` : le professeur de la classe seulement, 404 pour les autres. Un étudiant hors de la classe répond 404 sur la route d'une copie, et la route de groupe l'ignore.
- Contrôle strict des entrées : champs en liste fermée, champ inconnu refusé (400). `etudiants` est un tableau de 1 à 500 entiers positifs, sans doublon.
- EP-11 : l'état se dit par un mot, jamais par la seule couleur.
- EP-16 : français, anglais, et arabe sur le site.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (TP et TD) ; rien ne lui est réservé.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M5 | fuite entre comptes | appliquée | un test par route : autre professeur, autre classe, étudiant |
| M10 | menus qui submergent | appliquée | un seul bouton par copie, aucun réglage de plus à la création |
| N3 | poids avant téléchargement | sans objet | rien de nouveau ne se télécharge |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | son travail sur papier se valide aussi sans note, un par un. Le bouton de groupe l'écarte : sans fichier, Planner ne sait pas s'il a rendu. | test : copie papier validée seule, ignorée par le groupe |
| **B. Connexion lente ou coupée** | la validation pèse quelques octets et peut être renvoyée sans second avis à l'étudiant | test de renvoi |
| **C. Projecteur, ou rien** | sans objet : le travail du professeur se fait hors de la salle | |

## 8. Tests

- **Serveur** : `note: null` accepté ; note absente, texte, hors bornes, champ en trop refusés (400) ; `null` refusé pour une copie de quiz ; `null` sur une copie notée répond 409 et garde la note ; note ajoutée après une validation ; une seule notification par état ; moyenne inchangée ; copie remplacée ou délai accordé après validation refusés.
- **Groupe** : seulement les copies de la liste, avec un fichier, non traitées ; identifiant d'une autre classe ignoré ; second envoi sans effet ; liste vide, trop longue, avec un texte ou un doublon refusée.
- **Droits** : autre professeur, étudiant et compte sans droit, sur les deux routes.
- **Téléphone et site** : le bouton change avec le champ ; l'étudiant lit l'état et le commentaire ; 320 px, texte à 200 %, clair et sombre.
- **Régression** : ancienne ligne notée sans `note_le` lue comme notée ; une application plus ancienne reçoit le champ `traite` sans erreur.
- **À l'essai** : l'iPhone du chef.

## 9. Étapes

1. Serveur et ses tests.
2. Téléphone, après la mise en place des écrans « copies une à une ».
3. Site.

Une PR par étape. Le serveur passe en premier : un écran en avance recevrait une erreur 400.

## 10. Risques et retour arrière

| Risque | Réponse |
|---|---|
| Validation par erreur | une note peut toujours être ajoutée ensuite |
| Application plus ancienne chez un professeur | elle montre encore la copie comme « à noter » ; il peut la noter, rien ne se perd |
| L'étudiant remplace sa copie pendant que le professeur valide | la validation relit la copie sous verrou ; le dépôt suivant est refusé |

Retour arrière : remettre les écrans et le refus d'une note vide. Les copies déjà validées redeviennent « à noter », leurs commentaires restent.

## 11. Hors périmètre

Un devoir marqué « non noté » dès sa création (question 1) ; une appréciation par lettres ou par compétences ; demander une nouvelle version d'une copie ; les devoirs-quiz, que Planner note seul.
