# QJE-19, lot 1b · Demander un avis en direct — plan court

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) ; plan d'ensemble [QJE-19](qje-19-quiz-complet.md), lot 1 |
| Branche | `feat/qje-19-1b-avis-en-direct`, à créer après la fusion de #709 (tables sans nom) et de #710 (historique du direct) |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-27 |
| Taille, migration | L ; **aucune migration** (§ 4.2) |
| **Validé** | oui, par le chef, le 27 décembre (réponses 1 à 5 du § 3) et le 28 décembre (réponses 6 et 7 : « Oui je suis d'accord », transmis par la coordination) |

## 1. Objet et critère de « terminé »

Le prof demande un avis à sa classe pendant le cours : sondage, nuage de mots, échelle ou question ouverte, seuls ou au milieu d'un quiz noté.

C'est terminé quand un prof, depuis son téléphone, lance une question rapide, voit les résultats arriver, les montre à la classe à la fin, et les retrouve dans son historique ; et quand aucune table ne relie un avis à un étudiant.

## 2. Ce qui existe

- **Le suivi du prof.** `GET /api/quiz-direct/:id?suivi=1` rend déjà les réponses reçues pendant une question, sans nom, à son téléphone seulement (`suiviDe`, `backend/services/studio/direct.js`). Barres et nuage sont dans `mobile/src/direct/suivi/`.
- **Le secret pour la classe.** L'écran projeté et le téléphone de l'étudiant ne montrent rien avant la fin de la question.
- **Ce qui manque.** `lancerDirect` refuse les questions sans bonne réponse. Et `ReponsesDirect` garde la réponse avec le nom.
- **Les tables sans nom de #709** (`ReponsesAnonymes`, `ParticipationsAnonymes`) : la clé de la seconde est (passation, étudiant). Elle permet une réponse par partie, pas une par question.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Qui voit les résultats pendant le vote ? | le prof sur son téléphone ; la classe à la fin seulement | **oui (27 déc.)** |
| 2 | Si les résultats bougent à chaque vote, un prof qui regarde la salle devine qui a voté quoi. Comment l'éviter ? | Rien avant 3 votes, puis une mise à jour tous les 3 votes. À la fin du vote, le total exact. | **oui, comme proposé (27 déc.)** |
| 3 | Un mot déplacé dans un nuage ou une réponse ouverte peut-il arriver au tableau ? | Non. Pour ces deux activités, la fin du vote n'affiche rien au tableau : le prof relit sur son téléphone, retire ce qu'il veut, puis touche « Montrer à la classe ». Sondage et échelle s'affichent dès la fin. | **oui, comme proposé (27 déc.)** |
| 4 | Combien de temps garder les avis ? | 12 mois après la partie, comme les questionnaires de #709. Le quiz et ses questions restent. | **oui, comme proposé (27 déc.)** |
| 5 | La question rapide a-t-elle un chrono ? | Non : elle reste ouverte jusqu'à ce que le prof la ferme, ou que tous aient répondu. | **oui, comme proposé (27 déc.)** |
| 6 | La base note l'heure de chaque vote à côté du nom de l'étudiant. Faut-il l'éviter ? | Oui. Écrire à la place l'heure d'ouverture de la question, la même pour tous : on sait qui a voté, jamais quand. | **oui, comme proposé (28 déc.)** |
| 7 | Une partie en direct n'a pas de date de fin enregistrée, et l'effacement de #709 ne vise que les questionnaires. D'où compter les 12 mois de la réponse 4 ? | De la fin de la partie, enregistrée quand le prof la termine. Partie jamais terminée : de l'ouverture de sa dernière question. Seuls les avis s'effacent ; le quiz, les questions notées et leurs résultats restent. | **oui, comme proposé (28 déc.)** |

## 4. Solution

### 4.1 Quatre activités d'avis

| Activité | L'étudiant répond | Résultat |
|---|---|---|
| Sondage | un choix, ou plusieurs si le prof le permet ; 2 à 8 choix | une barre par choix |
| Nuage de mots | 1 à 3 mots ou expressions, 40 caractères chacun | nuage ; casse et accents regroupés |
| Échelle | une note, de 1 à 5 par défaut | répartition et moyenne |
| Question ouverte | un texte, 300 caractères au plus | liste des textes |

Elles ne se jouent qu'en direct : ouvrir un quiz « chacun à son rythme » qui contient un avis est refusé, avec un message qui le dit. Elles n'ont ni bonne réponse, ni points, ni place au classement. Le classement ne paraît que si la partie a une question notée.

### 4.2 Sans nom, sans migration

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant S as Serveur
    participant B as Base
    E->>S: sa réponse
    S->>B: ReponsesDirect : cet étudiant a répondu à la question 2 (réponse vide, statut « avis », 0 point)
    S->>B: ReponsesAnonymes : la réponse, sans étudiant ni heure, numéro tiré au hasard
    S-->>E: envoyée
```

- Les deux écritures sont dans la même transaction. La clé de `ReponsesDirect` refuse un second vote ; alors rien n'est écrit.
- Le délai de réponse est enregistré à 0 pour un avis. Dans `ReponsesDirect`, `createdAt` **et** `updatedAt` portent l'heure d'ouverture de la question, la même pour tous (réponse 6). La ligne ne se modifie plus ensuite.
- La liste des réponses montrées s'écrit sans changer le `updatedAt` de la partie, qui donnerait l'heure d'un vote.
- **Mise à jour tous les 3 votes** (précision du 28 déc., accord de la coordination). `ReponsesAnonymes` n'a pas d'ordre : au quatrième vote, rien ne dit plus quels étaient les trois premiers. À chaque multiple de 3, le serveur garde donc, dans les réglages de la partie, la liste des réponses déjà montrées : leurs numéros tirés au hasard, triés, sans heure ni étudiant. Entre deux mises à jour, le prof ne voit que celles-là. La liste s'écrit dans la transaction du vote, la partie étant verrouillée.
- L'étudiant ne peut pas relire son avis depuis le serveur. Son téléphone le garde à l'écran jusqu'à la question suivante.
- Même limite que #709 : l'exploitant du serveur, avec ses droits d'administration, pourrait rapprocher les deux lignes. Le numéro de la ligne, qui croît, lui dirait aussi dans quel ordre les étudiants ont voté, pas ce qu'ils ont répondu. L'école et le prof ne le peuvent pas. L'éditeur le dit.

### 4.3 Ce que voit chacun

| Moment | Téléphone du prof | Tableau | Étudiant |
|---|---|---|---|
| Vote ouvert | nombre de réponses et résultats (réponse 2) | question et nombre de réponses | ses choix, puis « Réponse envoyée » |
| Vote fermé, moins de 3 réponses | « Pas assez de réponses » | la même phrase | la même phrase |
| Vote fermé, 3 réponses ou plus | résultats exacts ; retrait d'un mot ou d'un texte | résultats (réponse 3) | résultats |

### 4.4 Question rapide

Dans « Créer » d'une classe et dans Quiz : le prof choisit l'activité, écrit une phrase, touche « Lancer ». Le serveur crée un quiz d'une activité, titré par cette phrase, et ouvre le vote. Il se retrouve dans l'historique et se relance.

## 5. Fichiers

| Où | Ce qui change |
|---|---|
| `shared/quiz/studio/` | `types.js` (quatre types, famille « avis »), `direct.js` (types permis, calcul des résultats, seuil et pas de 3) |
| `backend/services/studio/` | `directAvis.js` créé (écriture sans nom, lecture, retrait d'un texte, question rapide) ; `direct.js`, `directJoueur.js`, `directEtat.js`, `resultatsDirect.js` branchés |
| `backend/services/studio/sessions.js` | refus d'un avis dans un quiz fait seul |
| `backend/services/studio/conservation.js`, `backend/services/taches/periodiques.js` | effacement des avis à 12 mois, selon la question 7 |
| `backend/routes/quizDirectRoutes.js` | montrer à la classe, retirer un texte, question rapide ; champs acceptés et types |
| Site | éditeur, écran projeté, résultats |
| Téléphone | éditeur de questions, pilotage, réponse de l'étudiant, « Créer » |

Un fichier reste sous 300 lignes : `direct.js` est déjà long, donc les avis vont dans `directAvis.js`.

## 6. Sécurité et contextes

- **Contrôle strict des entrées** (règle du chef, 28 déc.) : liste fermée de champs par route, type, longueur, bornes et nombre d'éléments vérifiés avant toute écriture ; un champ en trop est refusé (400) sur les routes neuves. Les anciennes applications continuent de répondre à un quiz noté.
- Le serveur vérifie la classe, l'étape, une seule réponse et la longueur. Un texte est nettoyé de ses balises, jamais envoyé à l'IA.
- Aucune route ne rend une réponse avec un étudiant, ni la liste de ceux qui ont voté.
- **Sans téléphone** : un poste de l'école, avec son compte. Compter les mains levées vient au lot 4.
- **Connexion lente** : une réponse pèse quelques octets ; renvoyée, elle ne compte qu'une fois.
- **Sans projecteur** : les résultats s'affichent sur les téléphones.

## 7. Tests

- Aucune ligne ne porte à la fois l'étudiant et son avis ; second vote refusé sans rien écrire.
- Pendant le vote : rien à 2 réponses, résultats à 3, inchangés à 4 et 5, à jour à 6. L'étudiant et le tableau ne reçoivent jamais de résultat avant la fin.
- Nuage et question ouverte : rien au tableau avant « Montrer à la classe » ; un mot retiré n'y arrive pas.
- Partie mêlée : le score, le classement et la réussite de l'historique ne comptent que les questions notées.
- Un quiz noté en direct se joue comme avant.
- Un quiz fait seul qui contient un avis ne s'ouvre pas.
- Un refus par cas d'entrée : champ en trop, mauvais type, trop long, trop de mots ou de choix, hors bornes, partie d'un autre prof ou d'une autre classe. Rien n'est écrit.
- La liste des réponses montrées ne contient ni étudiant ni heure.
- Lecture de la ligne en base après deux votes à des moments différents : `createdAt` et `updatedAt` valent l'heure d'ouverture de la question, `delai_ms` vaut 0, `reponse` est vide. Le `updatedAt` de la partie n'a pas bougé.
- Effacement : gardé la veille des 12 mois, effacé le lendemain ; partie jamais terminée, compté de l'ouverture de sa dernière question ; les questions notées et leurs résultats restent.

## 8. Étapes

1. Partagé et serveur, avec leurs tests.
2. Téléphone : répondre, piloter, question rapide.
3. Site : écrire, projeter, résultats.

Une PR par étape. Les activités ne se proposent dans les éditeurs qu'à la troisième, pour qu'un prof ne crée rien que la classe ne sache afficher.

## 9. Retour arrière et hors périmètre

Retirer les types de la liste permise suffit à fermer la fonction ; les parties passées restent lisibles. Hors du lot : faire un avis seul, à son rythme (suite du lot 1), le mur de questions (lot 3), la comparaison de deux votes (lot 6), la disparition de l'ancien sondage de la classe (MOB-25, lot E).
