# Session du 2026-12-11. UIX-15, centrage des applications

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `2926aa00` |

## Objectif et plan

Le chef a demandé de centrer le bloc des applications et de relire les textes avec `unslop`. Les points 6 et 8 du [plan approuvé](../conception/interface/uix-15-accueil-applications.md) couvrent le centrage des tuiles et les flèches du clavier.

## Changements

La salutation, la recherche et le compteur partagent le même axe horizontal que les tuiles. La grille centre chaque rangée, même pendant le filtrage. Elle conserve ses paliers d’une, trois et six colonnes. Les flèches verticales utilisent la position de la tuile dans sa rangée. Si la rangée voisine est trop courte pour cette position, le focus reste sur la tuile active.

La relecture `unslop` a porté sur les commentaires, les intitulés des parcours et la fiche. Les libellés de l’écran décrivent la recherche, ses résultats et les destinations.

## Vérifications

- Chromium contrôle le centrage de cinq tuiles à 1 440 px, d’un résultat filtré et de la rangée incomplète en arabe à 700 px. Les parcours contrôlent aussi le toucher à 320 px et le zoom à 200 %. Neuf parcours passent sur le build de production avec MySQL. Le parcours du catalogue vide passe en développement, où il peut remplacer le module source.
- Les trois tests unitaires des flèches passent. Le build de production passe. Le lint relève 0 erreur et 16 avertissements déjà présents.
- Axe-core relève 0 violation WCAG A/AA sur le bureau clair et le téléphone sombre.
- Le lanceur transfère 546 719 octets à froid avec le build gzip, soit 128 octets de plus que la version illustrée précédente. Le WebP transfère 8 528 octets. Le total dépasse de 341 919 octets le repère de 200 Ko de la vitrine. Ce contrôle a mesuré les octets sur un seul chargement local.

[Capture du bureau, 1 440 × 900](captures/uix-15/centre-bureau.png) · [Capture du téléphone, fenêtre 390 × 844](captures/uix-15/centre-telephone.png)

## État

La [PR #495](https://github.com/Claude20022002/Planner/pull/495) reste en brouillon sur `20b0f22f`, dont la CI est verte. Les commits locaux du fond illustré et du centrage attendent leur publication. Les suivis de #492 et de VIT-09e figurent dans la [recette du fond](2026-12-11-feat-uix-15-accueil-applications-3.md).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends #495 sur feat/uix-15-accueil-applications.
Lis la fiche docs/sessions/2026-12-11-feat-uix-15-accueil-applications-4.md.
Vérifie la description et la CI de la tête publiée avec le fond illustré et
le centrage. Suis #492 et contrôle les nouveaux logos après la livraison VIT-09e.
```
