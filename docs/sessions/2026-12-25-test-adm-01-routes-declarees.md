# Session du 2026-12-25 · ADM-01 · `test/adm-01-routes-declarees`

| | |
|---|---|
| Fait par | équipe 6, sécurité (Claude Code, VS Code) |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01-routes-declarees` |
| Base du travail | `origin/main` à `32700bd0` |

## Objectif de la session

Écrire le plan court du test `routes.declarees` d'ADM-01 (parade au risque « une route oubliée garde l'ancien contrôle », § 10 de la conception), sur la consigne du coordinateur du 24 déc. à 23 h 48. Aucun code avant le visa du chef.

## Plan

[adm-01-routes-declarees.md](../conception/administration/adm-01-routes-declarees.md) : visé par le chef le 25 déc. (les huit propositions du § 3).

## Fait

- `51ac8872` : le plan, seul commit de la branche.
- Inventaire mesuré hors du dépôt : 640 déclarations, 269 avec un droit nommé, 117 avec l'ancien contrôle, environ 231 en session seule, 23 sans garde de route, 5 montages techniques.
- Écart relevé : l'ancien contrôle est dans 15 fichiers, pas dans les 6 de la consigne (question 1 du plan).
- Rapport et questions déposés au coordinateur.
- `d8d0b92a` : visa du chef inscrit au plan (« visé, suis tes huit propositions », 25 déc. vers 1 h).
- `ee4035fa` : étape E1. Aide `tests/habilitations/aides/parcoursRoutes.js` (96 lignes) et test `tests/habilitations/routes.declarees.test.js` (183 lignes) : marquage des gardes par `jest.unstable_mockModule` (question 5, sans repli), contrôle du § 4.2, sept cas d'essai du § 8 et une vérification du marquage sur l'app réelle.

## Vérifié

- `verifier-sensible --indexe`, `verifier-neutre`, `git diff --check`, recherche d'adresses IP : propres.
- `app.js` se charge sans base de données : le test est unitaire.
- E1 : 8 tests sur 8 ; dossier `tests/habilitations` 79 sur 79 ; linter propre. Quatre mutations temporaires (marquage des droits retiré, garde de préfixe appliquée partout, droit inconnu ignoré, entrée obsolète ignorée) font chacune échouer un test ; restaurées, tout repasse.
- L'aide relit la même chose que la mesure de la veille : 640 déclarations, 639 clés, 269 avec un droit, 117 à l'ancien contrôle dans les mêmes 15 fichiers, 23 sans garde, 228 en session seule, 3 gardes préalables, 6 montages techniques (le montage sur deux chemins compte deux fois).

## Questions

Aucune : le chef a retenu les huit propositions du § 3.

## État laissé

- ADM-01 · test `routes.declarees` : plan visé ; E1 faite et commitée ; E2 et E3 à faire.
- Jonction `backend\node_modules` du dossier vers `mob-presentation\backend\node_modules` : à retirer, le lien seul, avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Équipe 6 : E2, liste blanche relue route par route dans `tests/habilitations/routesDeclarees/`, et test réel vert.
2. Équipe 6 : E3, suite unitaire sous le verrou, mutations sur l'app réelle, vérificateurs, fiche.

## Prompt de reprise

> Tu es l'équipe 6, sécurité de Planner. Reprends ADM-01, test `routes.declarees`, branche `test/adm-01-routes-declarees`, dossier `travaux-planner\adm-01-routes-declarees`. Lis AGENTS.md, le plan `docs/conception/administration/adm-01-routes-declarees.md` et les réponses du chef à ses questions 1 à 8, puis cette fiche. Le plan est visé (huit propositions) et E1 est faite (`ee4035fa`) : fais E2 puis E3 du § 9, un commit chacune. Périmètre : le test, son aide et ses fichiers de données sous `backend/tests/habilitations/`, le plan, la fiche ; aucune route modifiée, rien dans frontend/, pas de suivi.md. Une route non justifiable : arrêt, détail dans `travaux-planner\boites\securite\` seulement. Inventaire de départ : `boites\securite\2026-12-25-0010-inventaire-routes-declarees.md`. Tests lourds sous verrou-tests.txt, cache de Jest à toi, DB_PORT=3313 si une base est nécessaire. Jamais de git push ni de fusion ; aucun co-auteur dans les commits.
