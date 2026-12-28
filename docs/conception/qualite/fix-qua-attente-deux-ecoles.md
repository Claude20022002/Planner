# Correctif : la préparation d'une seconde école dépasse 30 s sur une machine lente · plan court

| | |
|---|---|
| Module | QUA · correctif des tests, sans chantier |
| Branche | `fix/qua-attente-deux-ecoles`, depuis `origin/main` (`c003fa528`) |
| Rédigé par | Claude Code (Opus 5.6), le 28 décembre 2026 |
| **Validé** | visa de la coordination Cursor, 28 déc. |

## 1. La cause

Des tests d'intégration vérifient que deux écoles restent séparées. Leur préparation (`beforeAll`) crée une seconde base et y joue toutes les migrations. Sans délai propre, elle a la limite générale de `backend/jest.integration.config.js` : 30 s.

Le 28 décembre, sur la PR #714, une machine de GitHub plus lente que d'habitude a dépassé cette limite dans `contexteEtablissement.test.js` : les 11 tests du fichier ont échoué avec « Exceeded timeout of 30000 ms for a hook ». La PR ne touche pas au serveur.

## 2. Les fichiers concernés

26 fichiers d'intégration créent une seconde base. Vingt-trois ont déjà un délai propre, pour le fichier (`jest.setTimeout`) ou pour la préparation. Trois n'en ont aucun :

| Fichier (`backend/tests/integration/`) | Durée du fichier entier, dernière CI de `main` | Machine lente (#714) |
|---|---|---|
| `contexteEtablissement.test.js` | 21,2 s | 31,5 s, en échec |
| `anciens.test.js` (seconde préparation) | 14,5 s | 30,5 s |
| `avisStage.test.js` (seconde préparation) | 14,5 s | 23,7 s |

## 3. Ce qui change

1. Dans ces trois fichiers, la seule préparation qui crée la seconde base reçoit 90 s, en second argument de `beforeAll`. C'est la valeur et la forme de `lecturesExplications.test.js`, qui fait le même travail.
2. Un test de règle, `backend/tests/architecture/attenteSecondeBase.test.js`, lit les fichiers d'intégration sans MySQL : une préparation qui contient `CREATE DATABASE` doit avoir un délai propre, ou son fichier un `jest.setTimeout`. Le prochain fichier oublié est nommé avant d'échouer au hasard.

Ce qui ne change pas : la limite générale de 30 s, celle des tests de ces trois fichiers, les délais déjà posés ailleurs, le code du serveur.

## 4. Vérification

1. Le test de règle échoue sur les trois fichiers avant le correctif et les nomme, puis passe. Il ne demande ni base ni navigateur.
2. ESLint sur `backend` et `verifier-neutre.mjs`.
3. La CI de la PR est verte. Les tests avec MySQL ne tournent pas sur le poste.

## 5. Limites

- Ce correctif n'accélère rien : il laisse finir une préparation lente. Au-delà de 90 s, elle échoue encore.
- D'autres fichiers longs ont la limite de 30 s par test sans créer de seconde base (`habilitations/migration.test.js`, 126 s au total sur la machine lente). La CI n'écrit pas la durée de chaque test : leur marge n'est pas connue, et ils ne sont pas touchés ici.
