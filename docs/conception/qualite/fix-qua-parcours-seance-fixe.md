# Correctif : le parcours « publication » échoue selon la date du jour · plan court

| | |
|---|---|
| Module | QUA · correctif de test, sans chantier |
| Branche | `fix/qua-parcours-seance-fixe`, depuis `origin/main` (`c003fa528`) |
| Rédigé par | Claude Code (Opus 5.6), le 28 décembre 2026 |
| **Validé** | visa de la coordination Cursor, 28 déc. |

## 1. La cause

Le 28 décembre, `publication.spec.cjs` échoue sur des PR qui ne touchent que le téléphone (#714, #726). L'application fait ce qu'elle doit ; le test se trompe de séance.

`donnees.mjs` crée pour la même classe quatre séances de 0 h à 24 h autour du jour du passage : hier et J+7 (à distance, sans salle), aujourd'hui et demain (avec salle). Le parcours, lui, travaille sur deux dates écrites en dur.

1. **Le 4 janvier.** `seanceFixeDe` prend la première séance de la classe à cette date. Quand une séance de 24 h y tombe aussi, le test peut prendre celle-là et recopier son créneau, et sa salle absente. D'où « Une séance en présentiel a besoin d'une salle » et « 24.0 h de cours ».
2. **Le 25 janvier.** Le second test y ajoute une séance. Si une séance de 24 h occupe ce jour, le serveur refuse à raison : l'enseignante et la classe sont prises, et les 8 h par jour dépassées.

À la reprise, le premier test échoue aussi : le passage précédent a déjà publié puis retiré la séance en attente.

## 2. Les jours à risque

| Date écrite en dur | Jours où le parcours échoue |
|---|---|
| 4 janvier | 28 décembre, 3, 4 et 5 janvier |
| 25 janvier | 18, 24, 25 et 26 janvier, **puis tous les jours suivants** : le serveur refuse une date passée |

## 3. Ce qui change

1. `donnees.mjs` rend l'identifiant de la séance fixe. `publication.spec.cjs` la lit par `GET /api/affectations/:id`, jamais par sa date.
2. Un petit module sans base, `frontend/tests/parcours/jours.mjs`, donne les quatre jours de la classe et le **jour de publication** : le premier lundi à partir du 25 janvier qui est à venir et qu'aucune de ces séances n'occupe. `donnees.mjs` s'en sert pour les quatre séances et pour la séance en attente, publie le mois de ce lundi, et rend sa date. Le parcours lit cette date et ce mois au lieu de « 2027-01-25 » et « 2027-01 ». Sans lundi libre avant le 28 juin, la préparation s'arrête avec une phrase claire (demande de la coordination).

Aujourd'hui, ce lundi reste le 25 janvier. Le 18 janvier il devient le 1er février, le 25 janvier il devient le 8 février.

Aucun attendu du parcours ne change, ni aucun fichier de `frontend/src` ou du serveur.

## 4. Vérification

1. `frontend/tests/parcours/jours.test.mjs`, sans base ni navigateur : pour chaque jour du 28 décembre au 13 juin, le jour de publication est un lundi à venir qu'aucune séance de la classe n'occupe. Avec l'ancienne date fixe, il échoue les 18, 24, 25 et 26 janvier, puis après. `npm run test:unit` le lance, donc la CI aussi.
2. Pour le 4 janvier, pas de test léger : lue par son identifiant, la séance ne dépend plus d'aucune date, et l'éprouver sans serveur obligerait à déplacer du code pour le seul test. **La preuve est la CI de la PR, lancée le 28 décembre, un des jours en défaut.**
3. ESLint sur `frontend` et `verifier-neutre.mjs`.

## 5. Limite : trois autres parcours ont aussi des dates en dur

Lu dans le code, non essayé. Ils ne sont pas corrigés ici.

| Parcours | Date en dur | Échec attendu |
|---|---|---|
| `affectations.spec.cjs` | séance créée le 11 janvier | les 4, 10 et 11 janvier, puis tous les jours à partir du 12 |
| `reservations.spec.cjs` | salle réservée le 5 janvier | les 4 et 5 janvier, puis tous les jours à partir du 6 |
| `report.spec.cjs` | reports aux 11 et 18 janvier, puis en février | les 4 et 10 janvier, puis tous les jours à partir du 11 ; les 3, 4 et 5 janvier, à vérifier : il choisit la séance par sa date |

`ressources-salles.spec.cjs` ne lit que le nom de la salle : pas de risque.

**Proposition** : un second correctif, à fusionner avant le 3 janvier, qui calcule toutes ces dates à partir du jour du passage. Il touche cinq fichiers et la séance fixe elle-même : trop pour la fenêtre d'aujourd'hui.

Dans ce parcours-ci, le jour de publication atteint mars à partir du 15 février. Les séances générées pour le second semestre commencent le 1er mars : le second correctif devra aussi le prévoir.
