# Session du 2026-12-14 · UIX-03 · `test/uix-03-axe-parcours`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-03-axe-parcours` |
| Dernier commit | le commit qui ajoute ce plan et cette fiche (`git log -1`) |

## Objectif de la session

Plan court d'UIX-03 : quelles pages du site un parcours ouvre déjà avec axe-core, et lesquelles ajouter d'abord. Pas de code. Pas de recette de la version C.

## Plan

[docs/conception/interface/uix-03-axe-parcours.md](../conception/interface/uix-03-axe-parcours.md) — en attente du coordinateur.

## Fait

Relevé sur `origin/main` (`d3d6f65f`). Le plan est écrit. Aucun fichier de `frontend/` ni de `mobile/` modifié.

## Vérifié

Lecture des routes (`frontend/src/App.jsx` et `frontend/src/routes/`) et des appels `verifierAccessibilite` / `axe.run` dans `frontend/tests/`. Aucun parcours lancé : il n'y a pas de code à prouver.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Ordre : EDT, appel, personnes, affectations, notifications, tableaux enseignant et étudiant | | en attente |
| 2 | Un commit pour les trois listes Personnes | | en attente |
| 3 | Parcours court pour l'EDT admin et les deux tableaux sans parcours | | en attente |
| 4 | Laisser le drapeau des devoirs fichier éteint | | en attente |
| 5 | Ne pas ajouter de largeur ni de thème | | en attente |
| 6 | Garder les étiquettes WCAG 2.1 AA du référentiel | | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-03 → en partie ; plan de la vague 1 écrit, pas visé
- Chantier UIX : la recette de C attend le signal d'après le lot 13e

## Reste à faire, dans l'ordre

1. Visa du coordinateur sur le plan (questions 1 à 3 bloquent le code).
2. Vague 1, une page par commit, après le visa.
3. Recette de la version C quand le coordinateur le dira, sur `hestim_pixel`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-03-axe-parcours" push -u origin test/uix-03-axe-parcours
gh pr create --base main --head test/uix-03-axe-parcours --title "UIX-03 : plan des parcours axe-core" --fill
```

## Prompt de reprise

```text
Tu reprends UIX-03 (parcours axe-core) du chantier UIX, sur la branche test/uix-03-axe-parcours,
dans le dossier ..\travaux-planner\uix-03-axe-parcours.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/interface/uix-03-axe-parcours.md et cette fiche
(docs/sessions/2026-12-14-test-uix-03-axe-parcours.md).
Fait : relevé des pages et plan court, sans code.
Reste : visa du coordinateur, puis la vague 1 (une page par commit).
Questions en attente : 1 à 6 du plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Ne rien écrire dans mobile/. La recette de C attend le signal du coordinateur.
```
