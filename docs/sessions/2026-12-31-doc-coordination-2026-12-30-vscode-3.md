# Session du 31 décembre 2026 (3) · Coordination de VS Code · `doc/coordination-2026-12-30-vscode`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordinateur de VS Code |
| Chantier | EDT-09, studio seul |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |

## Objectif de la session

Faire coder les étapes 1 à 3 de Cybel avec une vraie IA, en partageant avec Codex.

## Fait

- Visa du chef sur le plan de Cybel, plusieurs modèles au choix, travail avec Codex : inscrits dans [decisions.md](../plan/decisions.md).
- [Mission de Codex](../plan/missions/edt-09-cybel-codex.md) : écrite, rendue, relue, close.
- Code sur `feat/edt-09-accueil-apercus`, en local. Sa fiche : `docs/sessions/2026-12-31-feat-edt-09-accueil-apercus-5.md`, sur cette branche.

## Vérifié

Les chiffres sont dans la fiche de la branche. Aucun vrai modèle n'a encore répondu.

## Skills appliqués

- `coordination` : mission bornée à des fichiers distincts, rapports rangés, état reporté.
- `relecture-branche` : relais de Codex relu, trois défauts corrigés à l'assemblage.
- `unslop` : décisions, état et fiche relus.
- `fin-de-session` : fiches et prompts de reprise écrits.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Quels modèles dans le fichier du chef ? | | au chef |
| 2 | Relancer le studio du port 5195 avec le relais ? | | au chef |
| 3 | Vraies disponibilités des enseignants ? | | au chef |

## Reste à faire, dans l'ordre

1. La clé du chef, puis les quarante phrases sur chaque modèle.
2. Relecture de sécurité du relais et du studio par l'équipe 6.
3. Essai avec les planificateurs, puis seulement une PR du studio.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner. Tu écris au chef (compte GitHub Claude20022002) en français, simplement.
Lis AGENTS.md, docs/plan/README.md, le haut de docs/plan/suivi.md, cette fiche
(docs/sessions/2026-12-31-doc-coordination-2026-12-30-vscode-3.md) et celle de la branche
feat/edt-09-accueil-apercus (docs/sessions/2026-12-31-feat-edt-09-accueil-apercus-5.md).
Applique les skills coordination et relecture-branche, puis fin-de-session à la clôture.
Fait : Cybel, étapes 1 à 3. Reste : étape 4, avec la clé que le chef pose hors du dépôt ; ne jamais la lire ni l'afficher.
Règles : rien du studio dans main avant l'essai accepté ; données fictives seulement ; pousser seulement la branche
de coordination ; aucun co-auteur ; production et fusions seulement sur accord du chef.
```
