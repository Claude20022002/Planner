# COU-17 · Règles de dépôt posées par l'enseignant : conception

<!-- Rôle : plan des règles qu'un enseignant pose sur les copies de ses étudiants (types de fichier, poids, points à vérifier).
     Aucune ligne de code avant que la ligne « Validé » soit remplie par le chef de projet. -->

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · demande du chef du 28 déc. 2026 |
| Identifiant | COU-17, à confirmer par la coordination de VS Code |
| Branche | `etude/cou-17-regles-depot` |
| Rédigé par | Claude Code (Opus 5.6), le 2026-12-28 |
| **Validé** | par le chef le 28 déc. 2026 : « Oui à tout, je valide COU-17 et MOB-26 ». Les neuf propositions du § 3 sont acceptées |

## 1. Objet et critère de « terminé »

Le chef demande, le 28 déc. 2026, que les enseignants puissent poser des règles ou des conditions sur les dépôts des étudiants. Il écrit « dépôt des supports des étudiants » ; ce plan lit « copies rendues pour un devoir » (question 1).

**Terminé** quand :

1. l'enseignant choisit, dans le formulaire d'un devoir, les types de fichier acceptés, le poids maximal et une courte liste de points à vérifier ;
2. l'étudiant lit ces règles **avant** de choisir son fichier, sur le site et sur le téléphone ;
3. le serveur refuse une copie qui ne respecte pas le type ou le poids, même envoyée par une ancienne version de l'application ;
4. un devoir sans règle se comporte exactement comme aujourd'hui.

## 2. Ce qui existe

| Sujet | Aujourd'hui | Où |
|---|---|---|
| Retard | trois règles par devoir : accepter, accepter jusqu'à une date, fermer. Tranché (COU-02, questions 20 à 24), **non rouvert ici** | `backend/services/devoirs/reglesRetard.js`, migration 0136 |
| Types | les mêmes pour tous les devoirs : PDF, Word, PowerPoint, PNG, JPEG, WebP. Le contenu du fichier est vérifié, pas seulement son nom | `backend/services/devoirs/fichiers.js`, `backend/utils/fichiers.js` |
| Poids | 20 Mo pour tous | `TAILLE_MAX_DEVOIR` |
| Nombre de fichiers | un par copie ; un nouvel envoi remplace l'ancien tant que la copie n'est pas notée | `rendusFichier.js`, `deposerCopie` |
| Nom du fichier | libre, nettoyé, 200 caractères au plus | `nomSur` |
| Énoncé et copie | le même contrôle sert aux deux, dans `ranger` | `rendusFichier.js` |
| Projets | chaque jalon a déjà son type de livrable (lien, fichier, présentation) | migration 0118 |
| Stages | les remises ont leur propre contrôle | `backend/services/stages/remises.js` |

L'enseignant ne peut donc écrire ses exigences que dans la consigne, et personne ne les vérifie.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | « Supports des étudiants » : est-ce bien la copie rendue pour un devoir ? | Oui, seulement les copies. | **oui** | oui |
| 2 | Quelles règles ? | **Trois** : les types de fichier (PDF, Word, PowerPoint, image), le poids maximal (5, 10 ou 20 Mo), et jusqu'à cinq **points à vérifier** écrits par l'enseignant (« J'ai mis mon nom sur la première page »). L'étudiant coche ces points avant d'envoyer. Planner ne peut pas les contrôler lui-même, et le dit. | **oui** | oui |
| 3 | Imposer un nom de fichier ? | Non. Un nom imposé fait échouer des copies correctes. Le nom de l'étudiant est déjà à côté de sa copie. | **oui** | oui |
| 4 | Accepter plusieurs fichiers par copie ? | Pas dans ce plan. Un fichier par copie est la décision de COU-02 (question 11) ; en accepter plusieurs change la copie, sa lecture et sa conservation : une fonction à part. | **oui** | oui |
| 5 | Règles par devoir, ou réutilisables ? | **Par devoir, déjà remplies** avec celles du dernier devoir que l'enseignant a donné à la même classe. Il change ce qu'il veut. Pas d'écran de modèles à gérer. | **oui** | oui |
| 6 | Changer une règle après la publication ? | Oui, **pour l'assouplir seulement**, comme pour le retard : ajouter un type, augmenter le poids, retirer un point. Corriger les mots d'un point est permis (faute de frappe), en ajouter un ne l'est pas. Une copie déjà déposée reste valable. | **oui** | oui |
| 7 | Une copie qui ne respecte pas une règle : refusée ou signalée ? | **Refusée** pour le type et le poids, avec la raison et ce qui est attendu. Un étudiant bloqué peut toujours rendre sur papier, et l'enseignant note sans fichier (COU-02). | **oui** | oui |
| 8 | Site et téléphone ? | Les deux, enseignant et étudiant. | **oui** | non |
| 9 | Les projets et les remises de stage suivent-ils les mêmes règles ? | Pas maintenant. Les projets ont déjà un type par jalon, les stages leurs dépôts. Le contrôle est écrit pour pouvoir leur servir plus tard. | **oui** | oui |

## 4. Solution

### 4.1 Principe

- **Le serveur décide.** Le téléphone et le site préviennent avant l'envoi, pour ne pas envoyer 20 Mo pour rien.
- **Une règle resserre, jamais n'élargit.** Types et poids sont choisis dans des listes fermées, à l'intérieur des limites de Planner. Si ces limites baissent un jour, elles l'emportent.
- **Sans règle, rien ne change.** Une valeur vide veut dire « ce que Planner accepte ».
- **L'énoncé de l'enseignant** n'est pas concerné : il garde les limites de Planner.

```mermaid
sequenceDiagram
    actor P as Enseignant
    actor E as Étudiant
    participant A as Site ou téléphone
    participant S as Serveur
    P->>A: devoir et règles (déjà remplies)
    A->>S: création
    S->>S: listes fermées, limites de Planner
    E->>A: ouvre le devoir
    S-->>A: règles du devoir
    A-->>E: « PDF ou Word, 10 Mo au plus »
    E->>A: choisit un fichier, coche les points
    alt type ou poids refusé
        A-->>E: raison, rien n'est envoyé
    else
        A->>S: copie
        S->>S: droit, date, poids, contenu réel, règles
        S-->>A: reçue, ou refus avec un code
    end
```

### 4.2 Écran de l'enseignant

Une seule ligne de plus dans le formulaire du devoir, « Règles de dépôt », avec le résumé en cours : « Tous les fichiers, 20 Mo au plus ». Elle ouvre une feuille :

1. **Types acceptés** : quatre cases, toutes cochées au départ. Au moins une.
2. **Poids maximal** : 5, 10 ou 20 Mo.
3. **Points à vérifier** : jusqu'à cinq lignes de 120 caractères, facultatives.

L'enseignant pressé n'ouvre pas la feuille. Dans la fiche d'un devoir publié, la même ligne permet d'assouplir.

### 4.3 Écran de l'étudiant

- Les règles sont écrites au-dessus de « Rendre ma copie ».
- Le sélecteur du téléphone ne propose que les types acceptés.
- Les points à vérifier sont des cases. Le bouton d'envoi dit ce qui manque tant qu'une case est vide.
- Un refus dit ce qui était attendu : « Ce devoir accepte PDF ou Word. Votre fichier est une image. »
- **Un refus ne prolonge pas le délai, et l'écran le dit.** Sous la raison, il écrit le temps qui reste, selon la règle de retard du devoir et le délai accordé à cet étudiant :

| Situation au moment du refus | Ce que lit l'étudiant |
|---|---|
| Avant la date limite | « Rien n'a été déposé. Il vous reste 12 minutes pour rendre à temps. » |
| Date limite passée, dépôt encore ouvert | « Rien n'a été déposé. Vous pouvez encore rendre jusqu'au 14 janv., 23 h 59 ; la copie sera marquée en retard. » |
| Dépôt fermé entre-temps | « Rien n'a été déposé. Le dépôt est fermé. Parlez-en à votre enseignant. » |
| Une copie était déjà déposée | « Votre copie précédente est gardée. », puis le temps qui reste pour la remplacer |

L'heure vient du serveur, dans la réponse du refus, pas de l'horloge du téléphone. L'enseignant peut accorder un délai à cet étudiant, comme aujourd'hui. La tolérance de cinq minutes (COU-02, question 24) vaut aussi pour un second essai ; l'écran ne la promet pas.

### 4.4 Contrôle au dépôt

`backend/services/devoirs/reglesDepot.js` (nouveau), calculs seuls, sans base :

- `lireReglesDepot(donnees)` : vérifie et range les règles reçues ;
- `resserre(avant, apres)` : vrai si un changement retire un type, baisse le poids ou ajoute un point, donc à refuser ; des mots corrigés dans un point ne resserrent pas ;
- `limitesDe(devoir)` : types et poids qui valent vraiment, croisés avec ceux de Planner.

`verifierFichierDevoir` reçoit ces limites pour une copie. Le type retenu est celui du **contenu**, comme aujourd'hui. Refus : `400 TYPE_REFUSE` et `413 POIDS_REFUSE`, avec la date limite et la fermeture qui valent pour cet étudiant et l'heure du serveur.

Les points cochés ne sont **pas enregistrés** : c'est un rappel, pas une preuve contre l'étudiant. Le serveur ne prétend donc pas les vérifier.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/fonctions.js`, `backend/.env.example` | modifiés | interrupteur `REGLES_DEPOT_ACTIVES`, écrans et serveur, éteint au départ | |
| `shared/devoirs/reglesDepot.js` | créé | familles de types, poids proposés, bornes : une seule liste pour les trois côtés | 60 |
| `backend/migrations/<numéro à réserver>-regles-depot-devoirs.js` | créé | trois colonnes | 60 |
| `backend/models/Devoir.js` | modifié | les trois colonnes | |
| `backend/services/devoirs/reglesDepot.js` | créé | § 4.4 | 110 |
| `backend/services/devoirs/fichiers.js`, `rendusFichier.js`, `reglesRetard.js` (en-tête du devoir) | modifiés | contrôle au dépôt, règles rendues à l'écran, règles du dernier devoir de la classe | |
| `mobile/src/enseignant/devoirs/ReglesDepot.jsx` | créé | la ligne et la feuille | 150 |
| `mobile/src/enseignant/devoirs/FormulaireDevoir.jsx` | modifié **après la fusion de #724** | la ligne | |
| `mobile/src/devoir/copie.js`, `DevoirFichier.jsx` | modifiés, après l'étape 4 de `mob-retours-essai-28-dec` | types proposés, points à vérifier, refus | |
| `frontend/src/components/devoirsFichier/` | modifiés, après COU-16 lot 3 | les mêmes écrans | |

`rendusFichier.js` dépasse déjà 200 lignes : le contrôle va dans le nouveau fichier, pas dans celui-là.

## 6. Données et migration

Table `Devoirs`, module COU. Numéro **à réserver** auprès de la coordination après le « validé ».

| Colonne | Type | Vide |
|---|---|---|
| `types_acceptes` | JSON : familles prises dans `pdf`, `word`, `powerpoint`, `image` | tous les types de Planner |
| `poids_max_mo` | entier : 5, 10 ou 20 | 20 Mo |
| `points_a_verifier` | JSON : zéro à cinq textes | aucun |

Colonnes facultatives : l'ancien code continue de marcher avec elles, et les devoirs existants gardent leur comportement. Le retour arrière est refusé tant qu'un devoir porte une règle, comme pour la migration 0136.

## 7. Sécurité, isolation et exigences produit

- **Droits** : créer ou assouplir demande `devoirs.ecrire` et d'être l'enseignant de la classe, comme la règle de retard. Un étudiant hors de la classe reçoit 404.
- **Ordre des contrôles** : la limite de 20 Mo de Planner s'applique toujours en premier, à la réception. La règle du devoir vient ensuite.
- **Listes fermées** : un type ou un poids inconnu est refusé. L'enseignant n'écrit ni extension, ni expression à interpréter.
- **Points à vérifier** : du texte simple, borné en nombre et en longueur, affiché tel quel, jamais comme du HTML.
- **Le contenu fait foi** : renommer une image en `.pdf` ne contourne pas la règle.
- **Assouplir en même temps qu'un dépôt** : sans danger, une règle ne se resserre jamais.
- **Données personnelles** : aucune donnée nouvelle sur l'étudiant.
- Il n'y a toujours pas d'antivirus (COU-02, question 2). Cette fonction n'y change rien.

## 7 bis. Ce que disent les études

Le registre n'a aucune ligne sur les devoirs ni sur les copies.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M18 | le supérieur oublié | Appliquée | les classes visées restent les groupes de cours du supérieur ; rien n'est propre à un pays |
| N3, R10 | poids affiché avant un transfert | Appliquée | le poids maximal se lit avant de choisir le fichier, et le refus vient avant l'envoi |

Public servi d'abord : le supérieur.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | il rend sur papier et l'enseignant note sans fichier ; aucune règle ne l'empêche | note sans fichier sur un devoir qui a des règles |
| **B. Connexion lente ou coupée** | type et poids jugés avant l'envoi ; 5 Mo est un choix utile pour une classe mal connectée | aucun envoi après un refus local |
| **C. Ordinateur et projecteur, ou rien** | les règles s'écrivent en une phrase, à lire ou à projeter avec la consigne | parcours du site |

## 8. Tests

- **Règles** : vide égale aujourd'hui ; valeur inconnue refusée ; aucune famille refusée ; plus de cinq points ou texte trop long refusés ; un point corrigé après la publication accepté, un point ajouté refusé ; ce qui resserre est refusé, ce qui assouplit passe.
- **Dépôt** : chaque famille acceptée et refusée d'après le contenu réel ; une image renommée en `.pdf` refusée ; juste sous et juste au-dessus du poids ; l'énoncé non soumis à la règle ; un remplacement refusé garde l'ancienne copie.
- **Refus et délai** : le temps qui reste est juste avant la date limite, après elle et après la fermeture ; il suit le délai accordé à l'étudiant ; une copie précédente est gardée et l'écran le dit.
- **Interrupteur** : éteint, aucune ligne chez l'enseignant et création refusée ; une règle déjà posée reste appliquée.
- **Droits** : un autre enseignant ne change pas la règle ; un étudiant hors de la classe reçoit 404 ; deux écoles isolées.
- **Écrans** : règles lues avant le bouton ; cases à cocher et ce qui manque ; préremplissage avec le dernier devoir de la même classe, jamais celui d'une autre ; français, anglais et arabe ; 320 px, texte à 200 %.
- **Migration** : devoirs d'avant inchangés ; retour arrière refusé si une règle existe.

## 9. Étapes de livraison

1. Ce plan, validé par le chef.
2. Serveur : migration, règles, contrôle au dépôt (M). Sans effet visible.
3. Téléphone : enseignant et étudiant (M), après #724.
4. Site : les mêmes écrans (S), après COU-16 lot 3.

## 10. Risques et retour arrière

- **Trop de règles bloquent des copies** : trois au plus, toutes facultatives, et la note sans fichier reste possible.
- **Ancienne application** : elle ne montre pas les règles et reçoit le refus du serveur, avec sa phrase générale. Un interrupteur d'installation, `REGLES_DEPOT_ACTIVES`, est **éteint au départ**. Comme `DEVOIRS_FICHIER_ACTIFS`, il est double : une constante partagée pour les écrans et une variable du serveur, ouvertes ensemble. Éteint : l'enseignant ne voit pas la ligne « Règles de dépôt » et le serveur refuse d'en créer. Le chef l'allume quand l'application qui affiche les règles est publiée. L'éteindre ensuite n'efface rien : les règles déjà posées restent lues et appliquées.
- **Retour** : retirer les écrans laisse des colonnes vides ou ignorées, sans perte.

## 11. Hors périmètre

- Règle de retard et délais (COU-02), heure de dépôt (retours d'essai du 28 déc., étape 3).
- Plusieurs fichiers par copie, travail de groupe, contrôle du plagiat, comptage des pages.
- Projets, remises de stage, quiz.
