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

[adm-01-routes-declarees.md](../conception/administration/adm-01-routes-declarees.md) : en attente du visa du chef.

## Fait

- `51ac8872` : le plan, seul commit de la branche.
- Inventaire mesuré hors du dépôt : 640 déclarations, 269 avec un droit nommé, 117 avec l'ancien contrôle, environ 231 en session seule, 23 sans garde de route, 5 montages techniques.
- Écart relevé : l'ancien contrôle est dans 15 fichiers, pas dans les 6 de la consigne (question 1 du plan).
- Rapport et questions déposés au coordinateur.

## Vérifié

- `verifier-sensible --indexe`, `verifier-neutre`, `git diff --check`, recherche d'adresses IP : propres.
- `app.js` se charge sans base de données : le test pourra être unitaire.

## Questions

Les questions 1 à 8 du § 3 du plan attendent le chef.

## État laissé

- ADM-01 · test `routes.declarees` : plan écrit et commité, au visa du chef. Aucun code.
- Jonction `backend\node_modules` du dossier vers `mob-presentation\backend\node_modules` : à retirer, le lien seul, avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Chef : viser le plan et répondre aux questions 1 à 8.
2. Équipe 6 : étapes E1 (aide de parcours et cas d'essai), E2 (liste blanche relue route par route), E3 (suite unitaire, mutations, fiche).

## Prompt de reprise

> Tu es l'équipe 6, sécurité de Planner. Reprends ADM-01, test `routes.declarees`, branche `test/adm-01-routes-declarees`, dossier `travaux-planner\adm-01-routes-declarees`. Lis AGENTS.md, le plan `docs/conception/administration/adm-01-routes-declarees.md` et les réponses du chef à ses questions 1 à 8, puis cette fiche. Si le plan n'est pas visé, ne code rien. S'il l'est : étapes E1, E2, E3 du § 9, un commit chacune. Périmètre : le test, son aide et ses fichiers de données sous `backend/tests/habilitations/`, le plan, la fiche ; aucune route modifiée, rien dans frontend/, pas de suivi.md. Une route non justifiable : arrêt, détail dans `travaux-planner\boites\securite\` seulement. Inventaire de départ : `boites\securite\2026-12-25-0010-inventaire-routes-declarees.md`. Tests lourds sous verrou-tests.txt, cache de Jest à toi, DB_PORT=3313 si une base est nécessaire. Jamais de git push ni de fusion ; aucun co-auteur dans les commits.
