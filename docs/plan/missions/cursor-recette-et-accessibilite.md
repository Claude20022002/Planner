# Mission · Agent de Cursor · recette de la version C, puis accessibilité du site

| | |
|---|---|
| État | **ouverte** le 2026-12-12 ; l'agent la prend à son retour |
| Agent | agent de Cursor |
| Modèle recommandé | un modèle moyen pour le lot 1 ; le plus fort de l'éditeur pour le lot 2 |
| Attribuée le | 2026-12-12, par le coordinateur ; demande du chef : des tâches dans sa boîte pour son retour |
| Modules | [MOB](../modules/MOB-application.md), [UIX](../modules/UIX-interface.md) |

## Lot 1 · Recette de la version C sur l'émulateur

**Aucun code de l'application** : une session Claude la modifie en ce moment. Partir du dernier commit de `feat/mob-ab-c`, dans un dossier à part, branche `doc/mob-12-recette`.

1. Les tâches T1 à T3 de `docs/recette/comparaison-abc.md`, sur l'émulateur Android.
2. Les cinq écrans des onglets et le dépôt d'un justificatif, à 360, 390 et 412 points de large, en thème clair et sombre, puis avec le texte du téléphone à 130 %.
3. Les mêmes écrans en droite à gauche.
4. Ce que lit TalkBack sur l'accueil, la semaine et le dépôt d'un justificatif.

Livrable : `docs/recette/mob-12-recette-c.md`, un tableau des défauts (écran, geste, attendu, obtenu, gravité), captures sans donnée réelle. Un défaut se décrit, il ne se corrige pas.

## Lot 2 · UIX-03 : accessibilité du site

Les parcours contrôlés par axe-core ne couvrent pas tous les écrans du site de l'école. Branche `test/uix-03-axe-parcours`, depuis `origin/main`.

1. Relever les pages de `frontend/src/pages/` et dire lesquelles un parcours ouvre déjà avec axe-core.
2. Plan court, validé par le coordinateur : les pages à ajouter, les plus utilisées d'abord.
3. Les contrôles, puis les corrections qu'ils demandent : nom accessible, contraste, focus visible (RI-05, RI-14 à RI-18). Une page par commit.

Périmètre : les parcours, et dans `frontend/src/` seulement ce qu'une violation relevée impose. Ni dépendance, ni couleur hors de la charte. `frontend/src/components/auth/` et les pages de connexion sont réservées à Whissy.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | fiche écrite, message déposé dans la boîte | ouverte |
