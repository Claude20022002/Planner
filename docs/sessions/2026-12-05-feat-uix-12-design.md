# Session du 2026-12-05 · UIX-12 · `feat/uix-12-design`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | UIX, hors chantier (décision du chef du 5 décembre) |
| Dossier de travail | `..\travaux-planner\uix-12-design` |
| Dernier commit | `fde58fe3` (la fiche est le commit suivant) |

## Objectif de la session

Réduire `DESIGN.md` à un renvoi vers la charte et les règles d'interface, sans nom ni photo d'école.

## Plan

[docs/conception/interface/uix-12-design.md](../conception/interface/uix-12-design.md), validé le 2026-12-05 par l'agent de Cursor, par délégation (fonction S, documentation seule). Le fond vient du chef, le 5 décembre.

## Fait

- `fd54fc47` — plan seul, avant le renvoi.
- `fde58fe3` — `DESIGN.md` passe de 332 lignes à 28. Il indique la charte (`node shared/charte/generer.mjs --verifier`), les règles RI-01 à RI-59, la grille du § 9, les numéros des règles bloquantes, et l'endroit du thème du site, du mobile, de la vitrine et des jeux. `README.md` et `docs/README.md` disent « Charte et règles d'interface ». Le module UIX corrige la phrase sur le système visuel et ajoute la ligne UIX-12. Le commentaire de `StateChip.jsx` ne cite plus une règle disparue.

`docs/plan/regles-interface.md` n'est pas sur cette branche : il arrive avec la PR #345. Le lien est écrit comme s'il y était déjà.

## Vérifié

- `node scripts/verifier-neutre.mjs` : **passe**. Sortie : « Aucun nom d'école écrit en dur » (backend, frontend/src, mobile/src, shared, vitrine, `backend/.env.example`, `DEPLOIEMENT.md` ; 7 exceptions justifiées).
- Relecture de `DESIGN.md` (28 lignes) : aucun nom d'école, aucun pays, aucune image, aucune couleur écrite en dur. Le script ne lit pas ce fichier : ce contrôle est la relecture.
- Non lancé : tests unitaires, parcours, `generer.mjs --verifier`. Aucun jeton ni aucun écran n'a changé. Le seul code touché est un commentaire.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | À la fusion avec la PR #345, quelle ligne UIX-12 garder ? | Garder « renvoi écrit » et retirer « à faire » | ouverte, coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-12 → en cours, branche `feat/uix-12-design`, renvoi commité, PR à ouvrir par le chef
- `suivi.md` n'a pas été modifié
- Chantier UIX : pas ouvert ; cette fonction est hors chantier, taille S

## Écarts avec le plan

Aucun. Les conceptions datées, la vision `docs/ecole/plan.txt`, la mission UIX-06b, la fiche du 11 novembre et le brief `.impeccable` gardent leur texte, comme le plan le dit.

## Reste à faire, dans l'ordre

1. Le chef pousse la branche et ouvre la PR.
2. Le coordinateur relit, et réconcilie la ligne UIX-12 avec celle de la PR #345.
3. Le lien vers `docs/plan/regles-interface.md` se résout quand la PR #345 est sur `main`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-12-design" push -u origin feat/uix-12-design
gh pr create --base main --head feat/uix-12-design --title "UIX-12 : DESIGN.md réduit à un renvoi" --fill
```

## Prompt de reprise

```text
Tu reprends UIX-12 (DESIGN.md réduit à un renvoi) du module UIX, hors chantier,
sur la branche feat/uix-12-design, dans le dossier ..\travaux-planner\uix-12-design.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/interface/uix-12-design.md
et cette fiche (docs/sessions/2026-12-05-feat-uix-12-design.md).
Fait : plan fd54fc47, renvoi fde58fe3 (DESIGN.md, 28 lignes),
verifier-neutre.mjs passe. Le lien vers docs/plan/regles-interface.md
est écrit comme si le fichier était déjà sur main ; il arrive avec la PR #345.
Reste : push et PR par le chef ; relecture ; réconcilier la ligne UIX-12
avec celle « à faire » de la PR #345.
Questions en attente : une, pour le coordinateur (quelle ligne garder à la fusion).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
