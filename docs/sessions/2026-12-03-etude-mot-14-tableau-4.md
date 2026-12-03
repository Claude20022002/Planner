# Session du 2026-12-03 · MOT-14 · `etude/mot-14-tableau` (CU-02 structure)

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | MOT · hors chantier (suite CU-02 avant gel protocole) |
| Dossier de travail | `..\travaux-planner\mot-14-tableau` |
| Dernier commit | (après commit) |

## Objectif de la session

CU-02 : structure de la page méthodologie avec données factices, **avant** le gel de `docs/PROTOCOL.md` (autorisé par la fiche TASK-CU-02).

## Plan

[TASK-CU-02-methodology.md](../../bench/tasks/TASK-CU-02-methodology.md) ; protocole encore **BROUILLON**.

## Fait

- Générateur `dashboard/outils/methodologie.mjs` (+ `methodologie-vues.mjs`) → `methodologie.html` depuis `PROTOCOL.md` + `data/resume.js`.
- Limites en tête, définitions / environnement / protocole du résumé, guide des six vues.
- Lien depuis `index.html` ; styles `methodologie.css` ; captures `methodo-{clair,sombre}-{1280,390}.png`.
- Aucun chiffre de résultat dans le gabarit des vues.

## Vérifié

- `node --test dashboard/tests/*.test.js` → **38 pass / 0 fail**.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Faut-il régénérer dès le commit de gel du protocole, sans autre consigne ? | Oui, dès message « PROTOCOL figé » en boîte. | proposée |

## État laissé

- CU-02 → **structure livrée** (données fictives, protocole brouillon affiché).
- CU-03 corrections → en attente de relecture coordinateur.
- `bench/` local non commité → intact.

## Reste à faire, dans l'ordre

1. Message coordinateur « PROTOCOL figé » → régénérer `methodologie.html`.
2. Relecture CU-03 / CU-02.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-tableau" push
```

## Prompt de reprise

```text
Tu reprends MOT-14 tableau sur etude/mot-14-tableau.
CU-02 structure livrée (methodologie.html) ; régénérer quand PROTOCOL.md est figé.
CU-03 corrections en attente de relecture. Ne pas toucher bench/ local.
Lis docs/sessions/2026-12-03-etude-mot-14-tableau-4.md. Pas de git push.
```
