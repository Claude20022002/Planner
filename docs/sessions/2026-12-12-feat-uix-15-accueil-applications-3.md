# Session du 12 décembre 2026 · Corrections de relecture UIX-15

| | |
|---|---|
| Fait par | Codex |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commits vérifiés | `3d476fb9`, `8a2a398a` |

## Corrections

- Fusion de `origin/main` sans conflit. Le changement de #492 rétablit le test du sélecteur de langues.
- Les dix parcours Applications gardent leurs assertions. La recherche et la navigation au clavier sont réparties dans deux fichiers de 239 et 83 lignes.

## Vérifications

- Tests unitaires du frontend, 314/314. Lint, 0 erreur et 16 avertissements préexistants. Build réussi.
- Chromium, 12/12, avec une base MySQL jetable. Les parcours d’identité de l’école sont inclus.
- La série B mesurée transfère 548 098 octets au premier chargement à froid, contre 571 813 avant UIX-15. La baisse est de 23 715 octets (4,1 %). EP-19 demande de publier cette mesure pour l’application web. Le seuil de 200 Ko s’applique aux pages de la vitrine.

## Commandes pour le chef

~~~powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
~~~

## Prompt de reprise

~~~text
Reprends UIX-15 (#495) après les corrections de relecture. Vérifie la CI
sur la tête publiée et vérifie que la description reprend la mesure EP-19.
~~~
