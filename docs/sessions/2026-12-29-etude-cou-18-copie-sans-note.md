# Session du 2026-12-29 · COU-18 · `etude/cou-18-copie-sans-note`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session de coordination de Cursor |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-18-copie-sans-note` |
| Dernier commit | `93adafa5d` (plan), puis cette fiche |

## Objectif de la session

Écrire le plan court des travaux rendus sans note, demandé par le chef le 29 décembre.

## Plan

[COU-18, valider un travail rendu sans mettre de note](../conception/espace-de-cours/cou-18-copie-sans-note.md), en attente du chef. Aucun code.

## Fait

- `93adafa5d` : le plan, avec cinq questions et leurs propositions.

## Skills appliqués

- `unslop` : phrases courtes, un seul nom par état (« traitée », « sans note »), pas de tiret long.
- `securite-droits` : liste fermée de champs, borne de la liste d'étudiants, droits et tests de refus des deux routes, écriture sous verrou.
- `protection-donnees` : aucune donnée nouvelle, traitement T-10 inchangé.
- `fin-de-session` : cette fiche.
- `conception-mobile`, `impeccable`, `modern-web-guidance` : pas utilisés, aucun écran n'est écrit. À appliquer aux étapes 2 et 3.

## Vérifié

- Le code des devoirs a été lu sur le serveur, le site et le téléphone, dans `feat/mob-copies-une-a-une` (431d2f63d).
- `verifier-neutre` et le contrôle des secrets : bons. Aucun test lancé : la branche ne contient que de la documentation.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 5 | celles du § 3 du plan | | attendues du chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : COU-18 → plan écrit, au visa du chef
- La ligne COU-18 du fichier du module s'ajoute après le visa.

## Reste à faire, dans l'ordre

1. Relecture par la coordination, puis visa du chef.
2. Étape 1, serveur ; étape 2, téléphone ; étape 3, site.

## Commandes pour le chef de projet

Au signal de la coordination :

```powershell
git -C "..\travaux-planner\cou-18-copie-sans-note" push -u origin etude/cou-18-copie-sans-note
gh pr create -R Claude20022002/Planner --base main --head etude/cou-18-copie-sans-note --title "COU-18 : plan court, valider un travail rendu sans note" --body-file "..\travaux-planner\cou-18-copie-sans-note\docs\sessions\2026-12-29-etude-cou-18-copie-sans-note.md"
```

## Prompt de reprise

```text
Tu reprends COU-18 (valider un travail rendu sans note) du chantier COU.
Lis d'abord ..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md, AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-de-cours/cou-18-copie-sans-note.md (branche etude/cou-18-copie-sans-note)
et la fiche docs/sessions/2026-12-29-etude-cou-18-copie-sans-note.md.
Fait : le plan. Reste : étapes 1 (serveur), 2 (téléphone), 3 (site), une PR par étape.
Ne commence le code que si la ligne « Validé » du plan est remplie par le chef ; sinon, demande-lui ses réponses aux cinq questions.
Demande à la coordination de quelle branche partir : le code s'appuie sur les écrans de feat/mob-copies-une-a-une.
Règles : pas de code hors du plan validé ; commits locaux ; suivi.md non modifié ; jamais de git push.
```
