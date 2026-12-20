# Session du 2026-12-11. UIX-15, barre et recherche

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `e96eb076` |

## Demande et plan

Le chef demande de retirer les doublons de la barre et d’améliorer le champ de recherche. L’[avenant au plan](../conception/interface/uix-15-accueil-applications.md#avenant-du-11-décembre-barre-et-recherche) est consigné dans `bd1755e0`.

## Changements

Sur Applications, le titre identifie l’écran et le lien mène au Tableau de bord. Sur le Tableau de bord de l’administration, le lien ramène à Applications. La barre de l’administration affiche « Recherche globale » pour l’accès aux données. Le champ centré de 52 px affiche une loupe et l’invite « Application ou rubrique ». Il conserve un nom accessible, le compteur de résultats et la navigation par Tab. Échap vide la saisie.

## Vérifications

- Les 21 parcours Chromium passent avec MySQL. Le parcours du catalogue vide passe en développement. Les 20 autres parcours Applications et Tableau de bord passent sur le build de production. Un délai de démarrage étendu dans la configuration temporaire a permis de terminer la recette.
- Build de production réussi. Lint avec 0 erreur et 16 avertissements existants.
- Axe-core relève zéro violation WCAG A/AA en clair à 1 440 px, en sombre à 390 et 320 px et en arabe à 700 px. Les contrôles de la barre, du filtre et de la loupe ont aussi été exécutés sur le build avec une API fictive.
- Un chargement à froid du build servi avec gzip transfère 546 814 octets, soit 95 octets de plus que le lanceur centré. L’écart au repère de 200 Ko de la vitrine est de 342 014 octets.

[Capture bureau](captures/uix-15/barre-recherche-finale-bureau.png) · [Capture téléphone](captures/uix-15/barre-recherche-finale-telephone.png)

## État

La PR [#495](https://github.com/Claude20022002/Planner/pull/495) était en brouillon à `dbe1aa15` lors du relevé. La finition est commitée localement. Vérifier la CI sur la tête publiée. Le suivi VIT-09e reste dans la [fiche de recette des logos](2026-12-11-feat-uix-15-accueil-applications-5.md).

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends UIX-15 à e96eb076 et lis la fiche du 11 décembre sur la barre et le filtre.
Vérifie la CI de #495 après publication de la finition. Vérifie ensuite
les logos et le transfert à froid à la livraison de VIT-09e.
```
