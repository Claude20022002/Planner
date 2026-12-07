# Session du 2026-12-07 · EDT (écrans du planificateur) · `etude/edt-ecrans-planificateur`

| | |
|---|---|
| Fait par | Claude Code, session du chef |
| Chantier | bloc C (planification) ; étude seule, demandée par le chef |
| Dossier de travail | `..\travaux-planner\etude-edt-ecrans` |
| Dernier commit | le dernier de la branche |

## Objectif de la session

Comparer six écrans demandés par le chef à ce que Planner a et prévoit.

## Plan

Pas de conception : [l'étude](../conception/emploi-du-temps/edt-ecrans-planificateur.md) est le livrable. Aucun code.

## Fait

- L'étude et cette fiche.
- Un premier tableau, donné dans la conversation, venait du `main` local, en retard de 587 commits : il est remplacé par l'étude.

## Vérifié

Aucun test (aucun code). L'application n'a pas été lancée. Lecture d'`origin/main` (`86900605`), des branches EDT-03 et EDT-09 et d'`origin/doc/coordination-2026-12-07`. La liste des PR n'a pas été lue (`gh` introuvable dans ce terminal) ; les numéros viennent du suivi.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| a | Que faire de la liste ? | étude d'écart | fait |
| b | Jusqu'où va le choix des cours ? | options seulement | noté |
| c | Quels manques comptent ? | les quatre | noté |
| 1 | Contraintes : que manque-t-il ? | modifier, voir les futures, voir les effets, autres modèles | modèles à préciser |
| 2 | Modules au choix au pilote ? | à demander à l'école | à demander |
| 3 | Prévenir l'enseignant remplacé ? | oui, en correctif, plan validé | branche `fix/edt-remplace-prevenu` |
| 4 | Autres écrans ? | | en attente |

## État laissé

- Aucune fonction ne change d'état. `suivi.md` et les fichiers des modules ne sont pas modifiés.

## Reste à faire, dans l'ordre

1. Le chef dit quels modèles de contrainte manquent, et demande à l'école pilote pour les modules au choix.
2. Reporter les réponses dans le plan (coordinateur).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\etude-edt-ecrans" push -u origin etude/edt-ecrans-planificateur
gh pr create --base main --head etude/edt-ecrans-planificateur --title "EDT : étude d'écart des écrans du planificateur" --fill
```

## Prompt de reprise

```text
Tu reprends l'étude des écrans du planificateur, branche etude/edt-ecrans-planificateur,
dossier ..\travaux-planner\etude-edt-ecrans.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-ecrans-planificateur.md et cette fiche.
Fait : l'étude. Reste : les modèles de contrainte à ajouter, la réponse de l'école pilote, les autres écrans, puis le report au plan.
Règles : pas de code sans plan validé ; questions avant toute supposition ; jamais de git push.
```
