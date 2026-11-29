# M-2a · Quiz imprimé sans les réponses — plan court

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · correctif d'EP-18 (M-2a) |
| Branche | `feat/qje-quiz-imprime` |
| Rédigé par | agent de Cursor (Grok 4.7), le 28 novembre 2026 |
| **Validé** | en attente — le coordinateur valide en lisant ce commit (consigne du 28 nov. 2026, 19 h 48) |

## 1. Objet et critère de « terminé »

La feuille imprimée d'un quiz du Studio montre les questions et cache la correction, pour un élève sans appareil (EP-18, réponse 8, première moitié). Elle suit la même règle que l'écran : `vueEtudiant` après `tirerOrdre`.

Terminé quand :

- l'ordre imprimé d'une question `ordre`, et la colonne de droite d'une `association`, ne sont ni l'ordre juste ni son inverse ;
- une question qui a un `id_media` porte la mention « Média montré en classe » (anglais : « Media shown in class »), sans l'image ;
- les tests de non-fuite restent verts (`SECRET`, le mot `bonne`, la valeur `42`) ;
- `npm run test:unit` dans `frontend/` et `npx eslint` sur les fichiers touchés passent.

La copie saisie par l'enseignant n'est pas dans ce correctif.

## 2. Ce qui existe

`414be2cf` a ajouté la feuille. `contenuFeuille` (`shared/quiz/studio/feuille.js`) reconstruit à la main ce que l'élève peut voir, puis inverse la solution avec `reverse()` pour `ordre` et `association`. Un élève qui le remarque lit la réponse à l'envers. Une question avec `id_media` s'imprime sans le média et sans le dire. `zone_image` a déjà une ligne (`L.image`).

L'écran a déjà le mélange : `shared/quiz/studio/vueEtudiant.js`, `tirerOrdre` (Fisher-Yates, l'ordre juste évité) et `vueEtudiant` (sans les bonnes réponses).

## 4. Solution

La feuille se construit sur `vueEtudiant(question, tirerOrdre(question, {}, aleatoire))`. `aleatoire` est un paramètre (défaut `Math.random`), remplaçable dans les tests. Une seule règle pour l'écran et le papier.

`contenuFeuille` ne mélange plus. Il ne reste que la mise en forme papier : textes des choix, pointillés des trous, ligne de réponse, libellés vrai/faux, mention de zone, mention de média. S'il ne restait que le mélange, on le retirerait : la mise en forme reste, donc il reste.

Quand `id_media` est présent, une ligne « Média montré en classe ». L'image, le son et la vidéo ne sont pas imprimés.

## 5. Fichiers

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `docs/conception/jeux/qui-m2a-quiz-imprime.md` | créé | ce plan |
| `shared/quiz/studio/feuille.js` | modifié | mise en forme sur la vue étudiant |
| `frontend/src/pages/studio/feuilleQuiz.js` | modifié | transmet `aleatoire`, affiche la mention |
| `frontend/src/pages/studio/feuilleQuiz.test.js` | modifié | ordre, association, média, non-fuite |
| `frontend/src/pages/studio/EditeurQuiz.jsx` | modifié | passe le libellé |
| `frontend/src/i18n/studio.fr.js` | modifié | « Média montré en classe » |
| `frontend/src/i18n/studio.en.js` | modifié | « Media shown in class » |
| `docs/plan/modules/QUI-quiz.md` | modifié | une ligne, ce que la feuille fait |
| fiche de session | modifié | section « Corrections du 28 nov. » |

Pas de `docs/plan/suivi.md`.

## 6. Données et migration

Aucune table. Aucun numéro de migration.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Réponse 8, ligne M-2 | EP-18, `etude-ep18-faible-equipement.md` | appliquée | l'impression sans les réponses ; la copie saisie (M) reste pour plus tard |
| M18 | `14-reprendre-et-depasser.md` | sans objet ici | le supérieur est le cœur du produit ; cette feuille ne lui est pas réservée |

Public d'abord : l'élève sans téléphone ni ordinateur, quel que soit le niveau de l'école. Rien dans la feuille n'est propre à un pays ni à un cycle.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Il reçoit la feuille. L'ordre et les paires ne donnent pas la solution, même à l'envers. Un média se regarde en classe, il n'est pas collé sur la feuille. | `feuilleQuiz.test.js` |
| **B. Connexion lente ou coupée** | L'impression est une fenêtre du navigateur déjà ouvert. Rien n'est téléchargé pour la feuille. Le poids de l'écran ne change pas. | pas de requête nouvelle |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | En C1 comme en C2, l'enseignant imprime depuis l'éditeur. Le média se montre au tableau ou se décrit à l'oral. | la mention, pas l'image |

Aucun pays supposé : pas de devise, de fuseau, de férié ni d'outil d'État.

## 8. Tests

Dans `frontend/src/pages/studio/feuilleQuiz.test.js` :

- `ordre`, `aleatoire` fixé : l'ordre imprimé n'est ni l'ordre juste ni son inverse. Ce test échoue tant que `reverse()` est en place, puis passe.
- `association` : la même chose pour la colonne de droite.
- une question avec `id_media` porte la mention, et le HTML n'a pas d'image.
- les tests actuels de non-fuite restent (`SECRET`, `bonne`, `42`).

Puis `npm run test:unit` dans `frontend/` et `npx eslint` sur les fichiers touchés.

## 9. Étapes

1. Ce plan, commité seul.
2. Le code, les tests (échec puis vert), la ligne du module, la fiche. Rien n'est poussé.

## 11. Hors périmètre

La copie saisie par l'enseignant, le sondage papier, le jeu au tableau, l'impression du fichier média, QJE-11 (correction de QCM par photo).
