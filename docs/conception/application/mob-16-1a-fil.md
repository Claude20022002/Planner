# MOB-16 · lot 1a, reste : le Fil dans la fiche de classe de l'enseignant — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · plan parent [mob-16-prof-mobile.md](mob-16-prof-mobile.md) (visé, #559), avenant du 24 déc. au § 5 |
| Branche | `feat/mob-16-1a-fil`, depuis `origin/main` à `9a646b43` |
| Rédigé par | session Claude (mission des conflits mobiles), le 2026-12-24 |
| Décision | constat sur #619 validé par le coordinateur le 24 déc. à 0 h 47 : voies (b) et (c). #619 n'est pas fermée ici : elle va au chef avec la recommandation « fermer, couverte par MOB-23 lot 1 » |
| **Validé** | **oui, par le coordinateur, le 24 déc. à 0 h 55**, tel qu'écrit (Fil en 4e position, « Vous n’avez plus accès à cette classe. » pour 403 et 404, sans le tirer pour rafraîchir) |

## 1. Objet et critère de « terminé »

MOB-23 lot 1 (#610, sur `main`) a livré tout ce que le lot 1a de MOB-16 prévoyait dans la navigation : l'onglet Applications de l'enseignant, sa feuille, la tuile Mes classes, la liste et la fiche d'une classe. Il reste trois choses que #619 avait et que `main` n'a pas. Ce lot les porte dans les écrans de `main`, sans rien reprendre de la navigation de #619.

**Terminé quand :**
- la fiche d'une classe (`mobile/src/app/classes/[classe].jsx`) a une quatrième partie, **Fil**, **après** Supports, Annonces et Élèves (l'ordre actuel ne change pas). Elle liste les supports publiés de la classe des 30 derniers jours, du plus récent au plus ancien, et chacun s'ouvre au toucher ;
- un **403 ou un 404** à la lecture d'une classe affiche « Vous n’avez plus accès à cette classe. », sans « Réessayer » ; un 404 n'affiche plus « Cette classe n’est plus disponible ». Hors ligne et en cas d'échec, l'écran reste comme aujourd'hui ;
- une **réponse en retard** (classe quittée, ou rechargement relancé avant la fin du précédent) n'écrase pas l'écran : seule la dernière demande s'affiche, dans la fiche comme dans la liste ;
- les tests de #619 qui portent sur ces trois points sont repris sur les écrans de `main`, et chacun échoue sur le code d'avant.

## 2. Ce qui existe sur `main`

- **Fiche** : `app/classes/[classe].jsx` (84 lignes) charge `chargerEspace`, `chargerEleves` et `chargerAnnoncesClasse` dans un `Promise.all`, sans garde contre une réponse tardive (lignes 34 à 53). Elle a trois parties (lignes 66 à 70).
- **Liste** : `app/classes/index.jsx` (80 lignes), même chargement sans garde (lignes 24 à 43).
- **Classement des erreurs** : `classerLecture` (`ui/EtatLecture.jsx:8`, commun à tout le téléphone) : 404 → `introuvable`, réseau → `horsLigne`, le reste → `echec`. Un 403 donne donc « échec » avec « Réessayer ». Cette fonction partagée **n'est pas modifiée** : le classement propre aux classes vit dans `classes/`.
- **Fil** : `construireFlux({ espaces, documents, maintenant })` (`cours/donneesCours.js:95`) assemble les supports des 30 derniers jours (`JOURS_FLUX`), triés, bornés à `MAX_FLUX`. L'ouverture d'un support passe par `cours/ouvrirSupport.js`. #619 réutilisait les deux.
- **Textes** : `classes/textes.js` (fr et en), branché sous `app.classes`.
- **À savoir** : #616 (MOB-22, poussée, pas encore sur `main`) ajoute un paramètre facultatif `annonces` à `construireFlux`. Le Fil de ce lot ne le passe pas (supports seuls, comme #619). Y mêler les annonces serait un choix de produit à part : la partie Annonces existe déjà.

## 3. Questions

| N° | Question | Proposition | Bloque |
|---|---|---|---|
| 1 | Place du Fil | quatrième partie, après Élèves (consigne du coordinateur) | non |
| 2 | Contenu du Fil | supports publiés de cette classe, 30 jours, comme #619 ; ni annonces ni documents | non |
| 3 | Texte de l'accès perdu | celui de #619 : « Vous n’avez plus accès à cette classe. » / « You no longer have access to this class. » ; il remplace « Cette classe n’est plus disponible » pour le 404 | oui (texte montré) |
| 4 | Tirer pour rafraîchir (dans #619) | **non repris** : hors de la consigne ; à proposer à part si on le veut | non |

## 4. Solution

- `classes/lecture.js` (créé) : `classerLectureClasse(erreur)` rend `accesPerdu` pour 403 et 404, sinon délègue à `classerLecture` ; `dernierAppel()` rend un compteur (`lancer()` donne un numéro, `estDernier(n)` le compare). Ce sont des fonctions pures, testées seules.
- `app/classes/[classe].jsx` : le `Promise.all` prend un numéro et n'écrit l'état que si c'est le dernier. L'erreur passe par `classerLectureClasse`. La partie `fil` s'ajoute en dernier ; son contenu vient d'un composant `classes/PartieFil.jsx` (créé), qui calcule `construireFlux({ espaces: espace ? [espace] : [], documents: [] })` et affiche les lignes, ou « Aucune nouveauté pour le moment. ».
- `app/classes/index.jsx` : même garde de dernière demande, et même classement 403 → accès perdu (une liste refusée dit qu'on n'a plus accès).

```mermaid
sequenceDiagram
    participant E as Fiche de classe
    participant L as classes/lecture.js
    participant S as Serveur
    E->>L: lancer() → n° 2
    E->>S: espace, élèves, annonces (n° 2)
    Note over E: la classe change ou recharge : lancer() → n° 3
    S-->>E: réponse n° 2
    E->>L: estDernier(2) ? non → ignorée
    S-->>E: 403 (n° 3)
    E->>L: classerLectureClasse(403) → accesPerdu
    Note over E: « Vous n’avez plus accès à cette classe. », sans Réessayer
```

## 5. Fichiers

| Fichier | Créé / modifié | Rôle | Taille |
|---|---|---|---|
| `docs/conception/application/mob-16-prof-mobile.md` | modifié | avenant du 24 déc. au § 5, lot 1a | +1 ligne |
| `mobile/src/classes/lecture.js` | créé | classement 403/404, dernière demande | ~25 lignes |
| `mobile/src/classes/PartieFil.jsx` | créé | lignes du Fil, vide, ouverture d'un support | ~60 lignes |
| `mobile/src/app/classes/[classe].jsx` | modifié | partie Fil en dernier, garde, classement | 84 → ~95 |
| `mobile/src/app/classes/index.jsx` | modifié | garde, classement | 80 → ~85 |
| `mobile/src/classes/textes.js` | modifié | `parties.fil`, `filVide`, `accesPerdu` (fr, en) | +6 lignes |
| `mobile/__tests__/classes-fil.test.js` | créé | tests repris de `classes-enseignant.test.js` (#619) : Fil trié et borné à 30 jours, ouverture, vide ; 403 et 404 sans Réessayer ; réponse tardive ignorée (fiche et liste) | ~200 lignes |

Rien dans `navigation/`, `(onglets)/_layout.jsx`, `barre.js` ni `i18n.js` : la navigation de MOB-23 reste telle quelle.

## 6. Sécurité, données, exigences

Aucune route, aucune migration, aucune donnée nouvelle : le Fil lit l'espace déjà chargé par la fiche, sans requête de plus. Le serveur garde ses contrôles (403 hors de ses classes). EP-16 : textes en fr et en (le mobile n'a pas d'arabe). EP-3 et EP-18 : hors ligne, l'écran garde l'état « hors connexion » actuel. Aucune copie nouvelle sur le téléphone.

## 7. Vérification

- **Régression** : `classes-fil.test.js` lancé sur le code d'avant (fichiers du lot mis de côté), puis après : échecs, puis succès, sorties citées dans la fiche. Les tests d'accès perdu et de réponse tardive doivent échouer sur `main`.
- Tests unitaires du mobile (`npx jest -w 2 --testTimeout=60000`), après avoir prévenu le coordinateur ; `npx eslint` sur les fichiers touchés. Essai iPhone ou Android : à la recette.

## 8. Écarts à l'écriture du code (24 déc., nuit)

1. **Ligne du Fil partagée** : la ligne de `cours/PartieFlux.jsx` passe dans `cours/LigneFlux.jsx` (créé), que `PartieFlux` et `PartieFil` importent. Il n'y a pas de copie, et `PartieFil` ne tire pas les sondages de l'élève. Le rendu du Flux de l'élève ne change pas (`cours-ecrans.test.js` et `cours-style.test.js` restent verts). Deux fichiers s'ajoutent au § 5.
2. **Brouillons écartés du Fil** : l'espace lu par l'enseignant contient ses brouillons (`visible: false`). Le Fil ne garde que les supports publiés, comme le dit le § 1.
   - **Complété après relecture (coordinateur, 24 déc., 11 h 22)** : « publiés » veut dire « ouverts aux étudiants aujourd'hui ». L'espace de l'enseignant contient aussi ce qui est programmé ou fermé, car le serveur n'applique pas `conditionOuverte` à qui gère la classe.
   - Le Fil applique donc la règle d'`estOuvert` du serveur (`backend/services/cours/ouverture.js`), au support **et** à sa section : `visible` vrai, puis `visible_du` ≤ jour et `visible_jusqu_au` ≥ jour, ces deux dates étant facultatives.
   - Le jour est celui de l'école, donné par `aujourdhui` de `shared/dates.js`. Une section masquée ou fermée cache ses supports.
   - La règle est dans `mobile/src/classes/ouverture.js` (créé), un fichier de plus qu'au § 5.
   - Montrer au professeur ce qui est programmé serait un choix de produit, à proposer à part.
3. **Liste, à viser** : le § 4 demande pour `index.jsx` « même classement 403 → accès perdu », mais sans texte, et « Vous n’avez plus accès à cette classe. » ne convient pas à une liste. #619 y montrait un simple échec. Seule la garde de dernière demande est faite : une erreur de la liste reste classée comme aujourd'hui. Question au coordinateur, avec la proposition de garder cet état.

