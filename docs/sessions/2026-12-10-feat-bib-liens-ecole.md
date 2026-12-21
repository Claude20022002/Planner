# Session du 2026-12-10 · S3 · `feat/bib-liens-ecole`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C, lot serveur S3 avec BIB |
| Dossier de travail | `..\travaux-planner\bib-liens-ecole` |
| Commit du plan | `5d4165aa` |

## Objectif et travail livré

Concevoir la liste de liens HTTPS que l'administration gère sur le site et que l'école consulte dans l'application. Le [plan S3](../conception/bibliotheque/bib-liens-ecole.md) propose les routes, la migration 0114 réservée, le droit ADM-01, la validation, l'interface web et les preuves d'isolation. Le commit du plan contient uniquement la conception. État à reporter par le coordinateur : plan soumis au visa du chef.

## Vérification

Lecture statique du montage de la Bibliothèque et de sa garde d'activation, des droits ADM-01 sur `1db71491` et de l'avenant 4 sur `origin/feat/mob-ab-c`. Les tests applicatifs sont prévus pour l'étape de code.

## Questions et suite

Les six questions attendent le chef, dont le droit nommé et ses rôles, les publics, l'interrupteur, la publication, les bornes et le parcours dégradé. Le contrat de lecture validé part au lot M3.

## Commandes pour le chef de projet

~~~powershell
git -C "..\travaux-planner\bib-liens-ecole" push -u origin feat/bib-liens-ecole
gh pr create --base main --head feat/bib-liens-ecole --title "S3 : plan des liens de l’école" --fill
~~~

## Prompt de reprise

~~~text
Reprends S3 dans ..\travaux-planner\bib-liens-ecole sur feat/bib-liens-ecole.
Lis AGENTS.md, le suivi, la boîte Codex, la grille securite-droits et
docs/conception/bibliotheque/bib-liens-ecole.md. La migration 0114 est réservée.
Obtiens le visa du chef et les réponses aux six questions avant le code. Livre le
contrat et les tests d'isolation, puis l'API et l'administration web. Transmets le
contrat de consultation à M3. Mets à jour la fiche et commite en local.
Le coordinateur tient suivi.md.
~~~
