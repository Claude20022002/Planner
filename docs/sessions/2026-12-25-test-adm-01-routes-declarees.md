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
- `f620f305` : avenant du plan (§ 12), **à confirmer par le chef**. L'ancien contrôle compte aussi `services/planning/droits.js` (adaptateur du lot a, conception § 5) : 16 fichiers et 120 routes, `preparationRoutes.js` rejoint le groupe « relevé du 25 déc. ». Une fonction montée sans chemin dans un sous-routeur compte comme montage technique (le fournisseur OIDC en est un).
- `6bff661e` : étape E2. Liste blanche en cinq fichiers de données sous `tests/habilitations/routesDeclarees/` : 23 publiques, 27 techniques, 120 adaptateurs, 225 « soi » (100 et 125), une entrée par route avec sa ligne d'annexe en commentaire ; test réel vert. `fichiersDesRouteurs` ajoutée à l'aide (119 lignes) ; test 198 lignes.

## Vérifié

- `verifier-sensible --indexe`, `verifier-neutre`, `git diff --check`, recherche d'adresses IP : propres.
- `app.js` se charge sans base de données : le test est unitaire.
- E1 : 8 tests sur 8 ; dossier `tests/habilitations` 79 sur 79 ; linter propre. Quatre mutations temporaires (marquage des droits retiré, garde de préfixe appliquée partout, droit inconnu ignoré, entrée obsolète ignorée) font chacune échouer un test ; restaurées, tout repasse.
- L'aide relit la même chose que la mesure de la veille : 640 déclarations, 639 clés, 269 avec un droit, 117 à l'ancien contrôle dans les mêmes 15 fichiers, 23 sans garde, 228 en session seule, 3 gardes préalables, 6 montages techniques (le montage sur deux chemins compte deux fois).

- E2 : 9 tests sur 9 ; `tests/habilitations` 80 sur 80 ; linter, `verifier-sensible`, `verifier-neutre`, recherche d'IP propres. Trois mutations sur l'app réelle (route nue ajoutée à `affectationRoutes.js`, `exigerDroit` retiré d'une route d'`appartenirRoutes.js`, entrée retirée de `soi-2.js`) font chacune échouer le test en nommant la route ; restaurées, tout repasse.
- Relecture des 225 routes « soi » et des 23 publiques : rapprochement avec l'annexe et l'avenant (320 routes), lecture du code pour les 51 autres et pour toute route dont le traitement ne transmet pas le compte au service. Aucune route non justifiable (question 3) ; observations dans `boites\securite\2026-12-25-0131-routes-declarees-observations-e2.md`.

## Questions

Le chef a retenu les huit propositions du § 3. **Reste à confirmer : l'avenant du § 12** (`f620f305`).

## État laissé

- ADM-01 · test `routes.declarees` : plan visé, avenant du § 12 à confirmer ; E1 et E2 faites et commitées ; E3 à faire.
- Jonction `backend\node_modules` du dossier vers `mob-presentation\backend\node_modules` : à retirer, le lien seul, avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Chef : confirmer l'avenant du § 12 du plan.
2. Équipe 6 : E3, suite unitaire sous le verrou, mutations sur l'app réelle, vérificateurs, fiche.

## Prompt de reprise

> Tu es l'équipe 6, sécurité de Planner. Reprends ADM-01, test `routes.declarees`, branche `test/adm-01-routes-declarees`, dossier `travaux-planner\adm-01-routes-declarees`. Lis AGENTS.md, le plan `docs/conception/administration/adm-01-routes-declarees.md` et les réponses du chef à ses questions 1 à 8, puis cette fiche. Le plan est visé (huit propositions) E1 et E2 sont faites (`ee4035fa`, `6bff661e`) ; l'avenant du § 12 attend la confirmation du chef : fais E3 du § 9 (suite unitaire sous le verrou, mutations consignées, vérificateurs, fiche). Périmètre : le test, son aide et ses fichiers de données sous `backend/tests/habilitations/`, le plan, la fiche ; aucune route modifiée, rien dans frontend/, pas de suivi.md. Une route non justifiable : arrêt, détail dans `travaux-planner\boites\securite\` seulement. Inventaire de départ : `boites\securite\2026-12-25-0010-inventaire-routes-declarees.md`. Tests lourds sous verrou-tests.txt, cache de Jest à toi, DB_PORT=3313 si une base est nécessaire. Jamais de git push ni de fusion ; aucun co-auteur dans les commits.
