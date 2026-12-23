# Session du 2026-12-12. UIX-15, identité de l’école dans le lanceur

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `ee502cf3` |

## Demande et plan

« Les Amandiers » était le nom de l’école fictive des premières captures. Le chef demande le logo de l’école dans la barre et le logo Planner en bas à gauche, avec une visibilité comparable aux nuages. L’[avenant](../conception/interface/uix-15-fond-illustre.md#avenant-du-12-décembre-logo-de-lécole-et-logo-planner) est consigné dans `b6f23bdb`.

## Changements

La barre d’Applications prend l’identité de l’école connectée. Elle affiche le logo configuré, ou le nom court en cas de logo absent ou d’erreur de chargement. Avec l’identité générique, le titre Applications identifie la page.

Le logo horizontal officiel de Planner est en bas à gauche, à 9 % d’opacité. Il utilise la variante de son thème. Les feuilles pliées restent en bas à droite et les deux images sont décoratives. Les positions sont les mêmes en arabe. Le rendu conserve les nuages, la grille centrée et le filtre.

## Vérifications

- Cinq parcours Chromium passent avec MySQL. Ils couvrent le logo d’école configuré, le repli sur le nom, la place du logo Planner à 320 px en arabe et la navigation.
- Les trois tests de sélection des logos passent. Le build de production passe. Le lint relève zéro erreur et 16 avertissements existants.
- Axe-core relève zéro violation WCAG A/AA sur le bureau clair et le téléphone sombre. Les captures utilisent le logo fictif « École démo ».
- Un chargement à froid du build gzip avec le même compte fictif et une école sans image transfère 547 543 octets, soit 385 octets de plus que l’étape précédente et 342 743 octets au-dessus du repère de 200 Ko de la vitrine.

[Capture bureau](captures/uix-15/identite-ecole-finale-bureau.png) · [Capture téléphone](captures/uix-15/identite-ecole-finale-telephone.png)

## État

L’identité est prête localement. Vérifier la CI de #495 après publication. Le contrôle des logos de modules reste suivi dans la [fiche VIT-09e](2026-12-11-feat-uix-15-accueil-applications-5.md).

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends UIX-15 à ee502cf3. Lis la fiche du 12 décembre sur l’identité de l’école.
Vérifie la CI de la tête publiée et contrôle l’affichage avec le logo configuré
sur l’école pilote. Rejoue le contrôle des logos de modules après VIT-09e.
```
