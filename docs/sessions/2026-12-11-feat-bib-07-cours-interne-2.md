# Session du 2026-12-11 · BIB-07a · `feat/bib-07-cours-interne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | BIB, lot B5 autorisé hors chantier |
| Dossier de travail | `..\travaux-planner\bib-07-cours-interne` |
| Dernier commit de travail | `b8ae065e` |

## Objectif

Appliquer la décision du chef du 11 décembre. BIB-07a livre le parcours natif des supports de cours sur une installation neuve. BIB-07b prépare plus tard la reprise avec BIB-08.

## Fait

- [Plan BIB-07a](../conception/bibliotheque/bib-07-cours-service-interne.md) à valider. Le parcours couvre dépôt, ouverture, recherche, épinglage, publication, retrait et contrôle des droits sur deux écoles.
- Le plan propose un réglage d’installation pour activer le natif. Par défaut, le chemin historique reste utilisé jusqu’à BIB-07b sur les installations avec des supports StudyLib. BIB-07a utilise le schéma existant.
- Le § 12 conserve l’inventaire, la copie et ses contrôles ainsi que les propositions des questions 2, 3 et 4 pour BIB-07b. Le fichier du module donne un critère et un état à chaque lot.

## Vérifié

- Questions 1, 5, 6 et 7 dans BIB-07a et questions 2, 3 et 4 dans la section reportée. Liens relatifs, dépendance à BIB-08, absence de reprise dans les étapes de BIB-07a et `git diff --check` vérifiés.

## État laissé

- BIB-07a → plan à valider par le chef avant d’écrire le contrat ou de coder.
- BIB-07b → reportée, à instruire avec BIB-08.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\bib-07-cours-interne" push -u origin feat/bib-07-cours-interne
gh pr create --base main --head feat/bib-07-cours-interne --title "BIB-07a : conception du parcours natif des supports de cours" --fill
```

## Prompt de reprise

```text
Reprends BIB-07a sur feat/bib-07-cours-interne, dans ..\travaux-planner\bib-07-cours-interne.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex et le plan
docs/conception/bibliotheque/bib-07-cours-service-interne.md. Vérifie que le chef a visé
le plan et donné ses réponses aux questions 1, 5, 6 et 7 avant d’écrire le contrat et de coder.
Garde le chemin StudyLib pour les installations avec historique jusqu’à BIB-07b et vérifie en recette
le parcours natif sur une installation neuve, avec les droits de classe et deux écoles.
La reprise et les questions 2, 3 et 4 relèvent de BIB-07b avec BIB-08.
Le coordinateur tient suivi.md. Le chef pousse uniquement depuis sa session.
```
