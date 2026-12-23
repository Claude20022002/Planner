# Session du 2026-12-10 · S6 · `fix/dep-controle-depots`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C, lot serveur S6 |
| Dossier de travail | `..\travaux-planner\dep-controle-depots` |
| Commit du plan | `4122345c` |

## Objectif et travail livré

Concevoir le contrôle des dépôts demandé au § 12 de l'avenant 4 de C. Le [plan S6](../conception/qualite/dep-controle-depots.md) inventorie les 11 routes directes, le chemin d'import ClassQuiz et les dépôts à venir. Il propose un contrôle commun, des régressions par route et des décisions pour les deux entrées de cours encore reliées à StudyLib. Le commit du plan contient uniquement la conception. État à reporter par le coordinateur : plan soumis au visa du chef.

## Vérification

Lecture statique des routes, services et droits sur `1db71491`. Le nouveau routeur DOC-03 de `08377af33` traite des champs JSON. Les tests applicatifs sont prévus pour l'étape de code.

## Questions et suite

Les cinq questions du plan attendent le chef, en particulier la coordination avec BIB-07, la validation des formats Office, les statuts HTTP, la cohérence des types et l'intégration de S1/S2/S5.

## Commandes pour le chef de projet

~~~powershell
git -C "..\travaux-planner\dep-controle-depots" push -u origin fix/dep-controle-depots
gh pr create --base main --head fix/dep-controle-depots --title "S6 : plan de contrôle des dépôts" --fill
~~~

## Prompt de reprise

~~~text
Reprends S6 dans ..\travaux-planner\dep-controle-depots sur fix/dep-controle-depots.
Lis AGENTS.md, le suivi, la boîte Codex, la grille securite-droits et
docs/conception/qualite/dep-controle-depots.md. Le plan inventorie 11 routes directes.
Obtiens le visa du chef et les réponses aux cinq questions avant le code. Rejoue
l'inventaire sur main, coordonne les routes de cours avec BIB-07 et livre les régressions.
Mets à jour la fiche de session et commite en local. Le coordinateur tient suivi.md.
~~~
