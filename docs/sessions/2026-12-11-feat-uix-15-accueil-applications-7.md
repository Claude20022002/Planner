# Session du 2026-12-11. UIX-15, nuages de fond

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `a74a2705` |

## Demande et plan

Le chef demande quelques nuages discrets sur le fond illustré. L’[avenant sur le décor](../conception/interface/uix-15-fond-illustre.md#avenant-nuages-de-fond) est consigné dans `5aa989ad`.

## Changements

Cinq nappes bleutées sont réparties au fond de la page Applications. Elles prennent la couleur de la charte à faible opacité. Leur hauteur et l’écart entre les dégradés sont limités par la largeur de l’écran pour éviter des formes étirées sur téléphone. Le navigateur dessine les nuages en CSS. L’illustration des feuilles reste au bas de la page.

## Vérifications

- Le build de production passe. Le lint relève 0 erreur et 16 avertissements existants.
- Les trois parcours Chromium ciblés passent avec MySQL. Ils vérifient le fond en clair et en sombre, sa disparition dans une application, le toucher à 320 px et le zoom à 200 %.
- Axe-core relève zéro violation WCAG A/AA sur les vues administrateur à 1 440 px en clair et 390 px en sombre.
- Un chargement à froid avec gzip transfère 547 158 octets, soit 344 octets de plus que la version précédente. L’illustration transfère 8 528 octets comme lors de la recette précédente. Le total dépasse de 342 358 octets le repère de 200 Ko de la vitrine.

[Capture bureau](captures/uix-15/nuages-applications-finale-bureau.png) · [Capture téléphone](captures/uix-15/nuages-applications-finale-telephone.png)

## État

Le fond est prêt localement sur UIX-15. La CI de la nouvelle tête reste à vérifier après publication sur #495. La [recette des logos](2026-12-11-feat-uix-15-accueil-applications-5.md) reste la référence pour le contrôle VIT-09e.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends UIX-15 à a74a2705. Lis la fiche sur les nuages de fond.
Vérifie la CI de #495 sur la tête publiée et contrôle la lisibilité
du décor quand les logos VIT-09e arrivent.
```
