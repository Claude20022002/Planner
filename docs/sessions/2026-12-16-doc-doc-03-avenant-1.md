# Session du 2026-12-16 · DOC-03 avenant 1 · `doc/doc-03-avenant-1`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | DOC · avenant hors chantier (consigne du 16 déc., 1 h 18) |
| Dossier de travail | `..\travaux-planner\doc-03-avenant-1` |
| Dernier commit | `2c95dd5d` (le commit de cette fiche suit) |

## Objectif de la session

Écrire le plan de l'avenant 1 de DOC-03 (catalogue de l'école, PDF déposé ou retrait au guichet, bulletin repris de VSC-08). Aucun code.

## Plan

[docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md](../conception/documents/doc-03-avenant-1-catalogue-delivrance.md) — **à valider** par le chef. Neuf questions au § 3, chacune avec une proposition.

## Fait

- `2c95dd5d` — plan seul, migration 0121 décrite, lots A (Codex), B et C (agent de Cursor) sans fichier en commun.

## Vérifié

Aucun test de comportement : le dépôt ne contient que le plan. `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur (7 exceptions déjà justifiées). `suivi.md` et le fichier du module ne sont pas modifiés. Pas de `git push`, pas de `gh`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Catalogue fermé de codes, sans nouveaux `TYPES_DOCUMENT` ? | | en attente du chef |
| 2 | Dépôt et guichet par `exigerAdmin` (rôle `admin`) ? | | en attente du chef |
| 3 | PDF seul, 20 Mio, `LONGBLOB` ? | | en attente du chef |
| 4 | Conservation du PDF dans T-15 / R-11, pas dans T-22 ? | | en attente du chef |
| 5 | Libellé libre montré à l'étudiant, sans code de vérification ? | | en attente du chef |
| 6 | Geste `reprendre` après « prêt », pour le fichier et le guichet ? | | en attente du chef |
| 7 | Lot A d'abord, puis B et C en parallèle ? | | en attente du chef |
| 8 | Plusieurs « Autre » ; semestre du bulletin choisi à la délivrance ? | | en attente du chef |
| 9 | Phrases françaises du § 3 ? | | en attente du chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : DOC-03 avenant 1 → plan écrit, en attente du visa, branche `doc/doc-03-avenant-1` (`2c95dd5d`), non poussée. Migration 0121 déjà réservée sur la coordination (`94476b7e`).
- Chantier DOC : non ouvert. Cet avenant est un plan seul.

## Reste à faire, dans l'ordre

1. Visa du chef sur le plan et les neuf questions.
2. Lot A, Codex : serveur et migration 0121. L'appel au relevé de VSC-08 quand #522 est sur `main`.
3. Lot B, agent de Cursor : site (ancien lot 3 de DOC-03, avec l'avenant).
4. Lot C, agent de Cursor : application version C.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-03-avenant-1" push -u origin doc/doc-03-avenant-1
gh pr create --base main --head doc/doc-03-avenant-1 --title "DOC-03 : avenant 1, catalogue et délivrance (plan)" --fill
```

## Prompt de reprise

```text
Tu reprends l'avenant 1 de DOC-03 (catalogue de l'école et délivrance), sur la branche doc/doc-03-avenant-1,
dans le dossier ..\travaux-planner\doc-03-avenant-1.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md
et cette fiche (docs/sessions/2026-12-16-doc-doc-03-avenant-1.md).
Fait : plan seul commité (2c95dd5d), en attente du visa. Aucun code.
Reste : visa du chef, puis lot A (Codex, migration 0121), lot B site et lot C application.
Questions en attente : les neuf du § 3 du plan, toutes au chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Les paramètres annee et periode de VSC-08 ne sont pas dans ce plan : ils viennent après la fusion de #522.
```
