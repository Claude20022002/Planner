# Session du 2026-12-11 · UIX-15 · `feat/uix-15-accueil-applications`

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Dernier commit de conception | `64fd5cfc` |

## Objectif de la session

Préparer le plan court de l'accueil des applications du site à partir de `origin/main` et le soumettre au visa du chef.

## Plan

[Conception UIX-15](../conception/interface/uix-15-accueil-applications.md), en attente de visa. Le plan propose une grille des groupes autorisés, avec les logos partagés de Planner, une barre compacte, la recherche et la navigation aux flèches.

## Fait

- Branche et dossier isolés créés depuis `origin/main` à `4edd3fd0`.
- `64fd5cfc` contient le plan seul, avec les huit questions du § 3 et une proposition par question.
- Le code, la recette et les captures avant/après relèvent de la prochaine étape, après le visa.

## Vérifié

- Treize liens locaux du plan et huit lignes de questions vérifiés. `git diff --check` valide pour le plan.
- PR ouvertes consultées par l'API GitHub, `gh` étant indisponible dans cet environnement.
- La fiche de mission a été lue sur `origin/doc/coordination-2026-12-11-soir`. La référence visuelle a été consultée depuis son dossier hors dépôt.
- Les commandes `npm run test:unit`, `npm run lint`, `npm run build`, les parcours et axe-core sont prévus après le visa.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1–2 | Groupes affichés et correspondance des sept logos | § 3 du plan | Au chef |
| 3–5 | Animations, commandes de la barre et thème sombre | § 3 du plan | Au chef |
| 6–8 | Nombre de colonnes, salutation et états, clavier et raccourcis | § 3 du plan | Au chef |

## État laissé

- UIX-15 → Plan commité localement, en attente du visa du chef.
- Si un message de priorité arrive après le 12 décembre à midi pour les branches d'Alexis, commiter l'étape UIX-15 en cours et suivre le message.

## Reste à faire, dans l'ordre

1. Consigner le visa et les réponses du chef dans le plan.
2. Capturer et mesurer la version de départ avec des données fictives. Réaliser les étapes du § 9, un commit par étape.
3. Vérifier les commandes et parcours du § 8. Ajouter à la fiche la recette, la grille RI et les captures avant/après. Déposer le second rapport dans la boîte de sortie.

## Commandes pour le chef de projet

Depuis le dépôt principal, le chef peut publier une PR brouillon pour relire le plan s'il le souhaite.

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr create --draft --base main --head feat/uix-15-accueil-applications --title "UIX-15 : accueil des applications du site" --fill
```

## Prompt de reprise

```text
Reprends UIX-15 sur feat/uix-15-accueil-applications, dans ..\travaux-planner\uix-15-accueil-applications.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md sur origin/main, la boîte ..\boites\codex\entree,
la mission sur origin/doc/coordination-2026-12-11-soir tant qu'elle n'est pas fusionnée et le plan
docs/conception/interface/uix-15-accueil-applications.md (64fd5cfc).
Lis cette fiche. Le chef doit viser le plan et répondre aux questions du § 3 avant le code.
Après visa, prends les captures fictives de départ, suis le § 9 et commite chaque étape.
Lance npm run test:unit, npm run lint et npm run build dans frontend, puis les parcours et axe-core.
Complète la grille RI, la fiche et les captures avant/après. Dépose le rapport dans ..\boites\codex\sortie.
Garde la référence du chef hors dépôt. Aucun push ni changement de suivi.md.
Si un message donne la priorité à la reprise des branches d'Alexis après le 12 décembre à midi,
commite l'étape en cours et suis ce message.
```
