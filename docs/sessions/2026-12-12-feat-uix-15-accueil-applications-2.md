# Session du 2026-12-12. UIX-15, favicon de la vitrine dans le fond

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `ed2dfb0c` |

## Demande et plan

Le chef précise que le logo du fond est le chapeau à l’horloge de [`vitrine/public/favicon.svg`](../../vitrine/public/favicon.svg). Le [choix du fichier](../conception/interface/uix-15-fond-illustre.md#correction-du-12-décembre-logo-au-chapeau-et-à-lhorloge) est consigné dans `bbf885c9`.

## Changements

Le lanceur sert une copie du favicon dans `frontend/public/marque/planner-icone-horloge.svg`. Le build du frontend s’exécute avec les fichiers frontend et partagés. Le dessin carré se place en bas à gauche à 9 % d’opacité dans les deux thèmes. L’école fournit le logo affiché dans la barre.

## Vérifications

- Le favicon utilisé dans le build a la même empreinte SHA-256 que le fichier de la vitrine.
- Les quatre tests de marque et les deux parcours Chromium d’identité passent. Le build passe. Le lint relève zéro erreur et 16 avertissements existants.
- Axe-core relève zéro violation WCAG A/AA sur les captures avec le logo d’école fictif en clair et en sombre.
- Sur le build servi localement en gzip, le premier chargement à cache froid d’une école sans image transfère 546 518 octets, soit 1 025 octets de moins que le relevé précédent et 341 718 octets au-dessus du seuil de 200 Kio (204 800 octets).

[Capture bureau](captures/uix-15/favicon-vitrine-finale-bureau.png) · [Capture téléphone](captures/uix-15/favicon-vitrine-finale-telephone.png)

## État

La correction est commitée localement sur UIX-15. La CI de #495 reste à vérifier sur la tête publiée. Les logos de modules relèvent du [contrôle VIT-09e](2026-12-11-feat-uix-15-accueil-applications-5.md).

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends UIX-15 à ed2dfb0c. Confirme que le fond d’Applications affiche le
favicon de la vitrine en bas à gauche et que la barre affiche le logo de l’école.
Vérifie la CI de #495 sur la tête qui contient la correction.
```
