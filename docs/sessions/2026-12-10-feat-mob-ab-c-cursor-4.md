# Session du 2026-12-10 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `24c487f6` |

## Objectif de la session

Lire la boîte. Écrire le visa de M4, puis coder les trois écrans.

## Plan

[docs/conception/application/mob-ab-c-bibliotheque-stage.md](../conception/application/mob-ab-c-bibliotheque-stage.md), section 12. Validé par le coordinateur le 10 déc.

## Fait

- `e59cd675` — « Validé : coordinateur, 10 déc. » dans la section 12, plan seul.
- `24c487f6` — Mes documents, Nouvelle demande, Suivi. Le client n'envoie pas d'identifiant de compte et n'appelle pas les gestes de la scolarité.

`compte.jsx` gagne le groupe Scolarité. `alertes/liens.js` ouvre `/demandes/<id>`. `suivi.md` n'est pas modifié. Pas de `git push`. M5 n'est pas commencé.

## Vérifié

- `npm test` dans `mobile/` : **87 suites, 616 tests verts**.
- `eslint src` : 0 erreur, 3 avertissements anciens dans `i18n.js`.
- `node scripts/verifier-neutre.mjs` : OK.
- Pas de capture d'émulateur : Metro tournait déjà, son dernier paquet échouait sur l'asset pdf.js (MOB-09), que cette session ne touche pas.

## Questions

Aucune.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → M4 en local (`24c487f6`), M5 en attente.
- `suivi.md` n'est pas modifié. Pas de `git push`.

## Reste à faire, dans l'ordre

1. M5, quand le coordinateur le dira (serveur VSC-03a pas encore fusionné).
2. Brancher « Liens de l'école » quand le coordinateur le dira (S3, `feat/bib-liens-ecole`).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-ab-c-bibliotheque-stage.md
et cette fiche (docs/sessions/2026-12-10-feat-mob-ab-c-cursor-4.md).
Fait : M4 codé (24c487f6), visa e59cd675. Lot B et la fusion de main sont déjà sur la branche.
Reste : M5 quand le coordinateur l'ouvrira. Liens de l'école plus tard.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
