# QJE-19, lot 1a · Historique et résultats d'un quiz en direct

| | |
|---|---|
| Plan d'ensemble | [qje-19-quiz-complet.md](../../conception/jeux/qje-19-quiz-complet.md), **validé par le chef le 26 déc. 2026**, sur `etude/qje-19-quiz-complet` (`fd6e60ed0`) ; son § 5 dit que cette partie peut partir tout de suite |
| Agent | session « Correctif N1 MOB-20 champ nom » |
| Branche | `feat/qje-19-1a-historique-direct`, depuis `origin/main` |
| Dossier | `..\travaux-planner\qje-19-1a-historique-direct` |
| Taille | S, sans migration : **la coordination de Cursor valide le plan court** |

## Le défaut (lu dans le code)

- `listerSessions` (`backend/services/studio/sessions.js`) ne compte que `TentativeQuiz`. Un direct range ses réponses dans `JoueurDirect` et `ReponseDirect` : l'historique le montre sans participants ni réussite.
- `supprimerQuestionnaire` (`questionnaires.js`) et `supprimerSession` (`sessions.js`) ne comptent aussi que `TentativeQuiz` : supprimer un quiz joué seulement en direct efface ses parties, alors que le serveur le refuse pour un quiz fait seul. À confirmer par un test qui échoue d'abord.

## À faire

1. **Plan court** `docs/conception/jeux/qje-19-1a-historique-direct.md`, commité seul : ce que le serveur rend pour un direct (participants, réussite, résultats par question), comment la réussite se calcule, quelle route sert les résultats, ce que montre le site. Questions numérotées avec proposition. L'envoyer à la coordination et attendre le visa.
2. Code du serveur et du site, avec un test de régression par défaut.
3. Le téléphone vient après la fusion de MOB-25 lot A : ne pas toucher `mobile/`.

## Conditions

- Un prof ne lit que ses propres sessions ; 404 pour les autres. Aucun nom nouveau n'est renvoyé.
- Pas plus d'une requête par table pour toute la liste (200 sessions au plus).
- QJE-14c travaille aussi dans `backend/services/studio/` : rester dans les trois fonctions nommées et des fichiers nouveaux.
- À 20 h, au signal : fusion de `main` sur #701 et #702, qui passe avant.
- Une commande lourde à la fois ; Docker seulement avec le verrou de tests, au signal. Pas de co-auteur ; pas de push ; `suivi.md` non modifié.

## Garde de suppression (26 déc.)

Dans un fichier à part, `backend/services/studio/participations.js`, avec un compte par table : QJE-14c y ajoutera les réponses anonymes. Ce lot fusionne donc avant QJE-14c.

## Suivi

- 26 déc., 22 h : plan court `f841c67da` **visé** par la coordination de Cursor (huit propositions acceptées, `resultatsSession` ajoutée, contrôle de `natureQuestionnaire.js` demandé). Code en cours.
