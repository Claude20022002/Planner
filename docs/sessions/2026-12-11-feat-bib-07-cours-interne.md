# Session du 2026-12-11 · BIB-07 · `feat/bib-07-cours-interne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | BIB, lot B5 autorisé hors chantier |
| Dossier de travail | `..\travaux-planner\bib-07-cours-interne` |
| Dernier commit de travail | `eae68772` |

## Objectif de la session

Concevoir le passage des supports de cours au service natif de la Bibliothèque. Le mandat du coordinateur du 11 décembre à 00 h 32 porte sur le plan seul.

## Plan

[Conception BIB-07](../conception/bibliotheque/bib-07-cours-service-interne.md), en attente du visa du chef pour la reprise de données et les décisions de droits.

## Fait

- `eae68772` ajoute la conception seule depuis `origin/main` (`b0bf708a`). Elle décrit les deux routes multipart, la conservation de l’UUID, la preuve de l’intégrité des fichiers avant bascule et la recette par rôle et par école.
- Le client web envoie `title` et `file` via XHR. Le client mobile de cours consulté appelle la liste et l’ouverture. Le plan demande de confirmer les contrats effectivement distribués.

## Vérifié

- Liens relatifs contrôlés dans le dossier BIB-07 et `git diff --cached --check` réussi. Les appels et types cités ont été relus dans `origin/main`.
- La recette d’implémentation et la reprise sur copie figurent dans le plan. Cette session a livré de la documentation.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 7 | Contrats clients, source de reprise, anomalies, schéma, activation, retrait et reprise de téléchargement | Propositions au § 3 du plan | Visa du chef attendu |
| 4 | Numéro de migration SQL si le visa l’exige | La proposition utilise le schéma existant et une reprise BIB-08. Demande conditionnelle transmise au coordinateur. | Aucun numéro attribué |

## État laissé

- BIB-07 → conception committée, en attente du visa du chef.
- Lot B5 → étapes de code, recette et reprise à engager après cette validation.

## Reste à faire, dans l’ordre

1. Faire trancher les questions et valider la conception par le chef.
2. Si une migration SQL est requise, obtenir le numéro du coordinateur et amender la conception pour un nouveau visa.
3. Écrire le contrat, puis implémenter et recetter sur école neuve. Coordonner la preuve de reprise avec BIB-08 avant le passage d’une école peuplée.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\bib-07-cours-interne" push -u origin feat/bib-07-cours-interne
gh pr create --base main --head feat/bib-07-cours-interne --title "BIB-07 : conception du service interne des supports de cours" --fill
```

## Prompt de reprise

```text
Tu reprends BIB-07, le lot B5, dans ..\travaux-planner\bib-07-cours-interne
sur feat/bib-07-cours-interne. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la boîte Codex, puis docs/conception/bibliotheque/bib-07-cours-service-interne.md
et docs/sessions/2026-12-11-feat-bib-07-cours-interne.md.
Le plan eae68772 attend le visa du chef. Traite les questions numérotées, en particulier
le contrat des deux dépôts, les droits et les preuves de reprise avec BIB-08.
Si le chef décide une migration SQL, demande au coordinateur son numéro avant de coder.
Après validation, écris le contrat, implémente les opérations natives et joue les tests prévus.
Le coordinateur tient suivi.md. Le chef pousse et lance la reprise réelle.
```
