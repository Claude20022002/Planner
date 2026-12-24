# Session du 18 décembre 2026 · STA-05 · `doc/sta-05-mon-stage`

| | |
|---|---|
| Fait par | Codex |
| Module | STA · Stages et alternance. Chantier de réalisation à confirmer par le chef. |
| Dossier de travail | `..\travaux-planner\sta-05-plan` |
| Dernier commit local | `bf700917` (base `origin/main`) |

## Objectif et plan

Rédiger le [plan court Mon stage](../conception/stages/sta-05-mon-stage.md) demandé par le chef le 18 décembre, pour réunir déclaration, suivi avec l’encadrant, rapport et présentation PPTX sur le site et l’application. Le coordinateur a remis la mission à Codex par le canal direct. La fiche transmise portait encore l’ancien nom d’agent dans son en-tête.

## Fait

Le plan décrit les droits, les deux remises individuelles, le fil d’échanges, la migration proposée, les lots serveur/site/application, la recette EP-18 et six questions à viser. Git confirme que #409 a livré le suivi côté serveur et site avec 0106. VSC-15b fournit le contrat d’envoi avec reçu, la remise papier et la reprise du téléchargement. Son renvoi après coupure repart avec le fichier entier quand aucun reçu n’est confirmé. Le serveur connaît déjà le PPTX dans la bibliothèque et VSC-15b.

## Vérifié

Contrôles documentaires ciblés sur les deux fichiers et revue des sources locales. Aucun test produit, la mission porte sur la conception. Le rapport de boîte consigne les chiffres. L’ajout à l’index a échoué sur `index.lock` du worktree et la demande d’autorisation hors bac à sable a été rejetée. Les deux fichiers restent disponibles dans le dossier de travail.

## Questions et état laissé

STA-05 → plan rédigé, six propositions à arbitrer par le chef. Le coordinateur contrôle le plan et transmet au chef les choix de produit, les droits, la migration et la conservation. Après visa et inscription du chantier, il réserve le numéro de migration et ordonnance les lots avec VSC-15b et les branches mobiles. Aucun code produit ni migration écrits.

## Commandes de reprise et de publication

Depuis le dossier `sta-05-plan`, avec un accès en écriture à l’index Git local :

```powershell
git add -- docs/conception/stages/sta-05-mon-stage.md
git diff --cached --check
node scripts/verifier-sensible.mjs --indexe
git commit -m "STA-05 : plan de Mon stage"
git add -- docs/sessions/2026-12-18-doc-sta-05-mon-stage.md
git diff --cached --check
node scripts/verifier-sensible.mjs --indexe
git commit -m "STA-05 : fiche de session du plan"
```

Le chef publie les commits après relecture avec `git push -u origin doc/sta-05-mon-stage`, puis ouvre sur GitHub une PR de `doc/sta-05-mon-stage` vers `main`, intitulée « STA-05 · Plan de Mon stage ».

## Prompt de reprise

```text
Reprends STA-05 Mon stage, branche doc/sta-05-mon-stage, dossier ../travaux-planner/sta-05-plan.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan docs/conception/stages/sta-05-mon-stage.md
et cette fiche docs/sessions/2026-12-18-doc-sta-05-mon-stage.md.
Le plan et la fiche sont rédigés. Commiter séparément les deux fichiers avec un accès à l’index local.
Soumettre les six propositions au chef et attendre son visa avant le code. Après visa, confirmer
le chantier, demander le numéro de migration au coordinateur et attendre l’intégration VSC-15b.
Laisser le chef publier. Terminer avec une fiche de session et un rapport de boîte.
```
