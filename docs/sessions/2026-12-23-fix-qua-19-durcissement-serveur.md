# Session du 23 décembre 2026 · QUA-19 · Durcissement du serveur

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA-19, mission hors chantier du 23 décembre |
| Dossier de travail | `..\travaux-planner\qua-19-durcissement-serveur` |
| Branche | `fix/qua-19-durcissement-serveur` |
| Dernier commit | `1bdc83d6` (base de la relecture, commit des documents confié au coordinateur) |

## Objectif

Préparer le plan court de durcissement du serveur issu du lot B et le soumettre à la relecture du coordinateur, puis au visa du chef.

## Fait et vérifié

Le [plan court](../conception/qualite/qua-19-durcissement-serveur.md) décrit six correctifs, leurs tests de régression proposés et l'ordre des lots. Les six points ont été recoupés statiquement à `1bdc83d6`. Cette session livre le plan et la fiche. Tests applicatifs exécutés pendant la session : zéro.

## Questions

Les six décisions proposées figurent au § 3 du plan. Le visa du chef reste attendu.

## État et suite

QUA-19 reste en cours. Le coordinateur relit le plan, le soumet au chef et prend en charge les commits des documents. Après le visa, le plan est commité seul avant le code. Le coordinateur reprend le bilan et organise la recette avec MySQL.

## Commandes pour le chef de projet

Après visa et commit des documents, si le chef ouvre une PR pour cette branche :

```powershell
git -C '..\travaux-planner\qua-19-durcissement-serveur' push -u origin fix/qua-19-durcissement-serveur
gh pr create --base main --head fix/qua-19-durcissement-serveur --title 'QUA-19 : durcissement du serveur' --fill
```

## Prompt de reprise

```text
Tu reprends QUA-19, durcissement du serveur, sur fix/qua-19-durcissement-serveur,
dans ..\travaux-planner\qua-19-durcissement-serveur.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/qualite/qua-19-durcissement-serveur.md et cette fiche.
Le plan court est rédigé. Vérifie la relecture, les décisions du § 3 et le visa
du chef avant le premier lot du § 4. Code et tests suivent le plan visé.
Le relevé de QUA-19, lot B, reste dans la boîte privée. Mets à jour la fiche de
session en fin d'étape. Le coordinateur tient suivi.md. Aucun push ni appel à gh.
```
