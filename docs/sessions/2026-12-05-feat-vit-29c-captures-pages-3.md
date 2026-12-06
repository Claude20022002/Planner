# Session du 2026-12-05 · VIT-29c · `feat/vit-29c-captures-pages`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-29c-captures-pages` |
| Dernier commit | `7c0f5d8c` |

## Objectif de la session

Reprendre le seuil d'images de VIT-29b et remettre Emploi du temps sous 200 Ko.

## Plan

Message du coordinateur du 5 décembre, 19 h 21. Fusion de la branche locale `feat/vit-29b-captures`. Le seuil EP-19 ne bouge pas.

## Fait

- `7c0f5d8c` : fusion de `feat/vit-29b-captures` (`528e1e75`). La fonction `assetsInlineLimit` et la fiche VIT-29b arrivent. Aucun conflit.

## Vérifié

- `npm run test:unit` : 178 verts, 1 ignoré.
- `npm run build` : 43 pages.
- `node --test "tests/*.rendu.cjs"` : 110 verts, dont `images-data.rendu.cjs`.
- `npm run test:poids` : vert. Page la plus lourde, `fr/applications/emploi-du-temps/index.html`, 201 210 octets. Marge : 3 590 octets. Avant la fonction : 205 792, dépassement 992.
- `en/applications/emploi-du-temps/` : 198 356 octets. Marge : 6 444.
- `/fr/` : 194 620. `/en/` : 188 448.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.

## Écarts avec le plan

Aucun. Aucune image ni aucun contenu retiré.

## Questions

Aucune.

## État laissé

- État de la fonction, pour `suivi.md` : VIT-29c, fusion du seuil d'images commitée, EP-19 vert, en attente de push. Pas de push.
- Chantier VIT : `suivi.md` et `decisions.md` non modifiés.

## Reste à faire, dans l'ordre

1. Le chef pousse `feat/vit-29c-captures-pages`. #374 se met à jour.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-29c-captures-pages" push -u origin feat/vit-29c-captures-pages
```

Le push n'est pas lancé depuis cette session.

## Prompt de reprise

```text
Tu reprends VIT-29c (captures dans les pages de module) du chantier VIT,
sur la branche feat/vit-29c-captures-pages,
dans le dossier ..\travaux-planner\vit-29c-captures-pages.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-29-style-captures.md et cette fiche.
Fait : pages de module (b4f3bb76), README (cf42bf08), fusion CSP (dfc5bf11),
fusion du seuil limité aux images (7c0f5d8c).
assetsInlineLimit renvoie false pour les images et undefined pour le reste.
test:poids est vert. Page la plus lourde : fr/applications/emploi-du-temps, 201 210 octets, marge 3 590.
Reste : push du chef sur #374.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
