# Session du 2026-12-12 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | fiche de cette session |

## Objectif de la session

Viser la section 14, afficher les liens de l'école, puis fusionner `origin/main`.

## Plan

[docs/conception/application/mob-ab-c-bibliotheque-stage.md](../conception/application/mob-ab-c-bibliotheque-stage.md), section 14. Visa : coordinateur, 11 déc., 23 h 35.

## Fait

- Visa de la section 14, sans code. Commit `86db8696`. L'heure écrite est 23 h 35, celle du message de correction.
- La Bibliothèque lit `GET /api/bibliotheque/liens`. Le bloc est en tête, avant la recherche. Seules les adresses `https://` sont montrées. Le toucher passe par `ouvrirAdresse`. Le rôle est « lien », le nom lu est le titre et le domaine, la cible est `min-h-11` (44 px). Une liste vide ne montre pas le bloc. Un 503 montre `app.bibliotheque.indisponible` et rien d'autre. Commit `94b6b56d`.
- Fusion simple de `origin/main` (charte du téléphone `#494`, audit MOB-15 `#493`). Commit `0118f5ce`. `shared/charte/**` vient de `main`, il n'a pas été modifié ici. `mobile/src/justificatifs/**` et `suivi.md` n'ont pas été édités.

## Vérifié

- `mobile/__tests__/bibliotheque-liens.test.js` et `bibliotheque-liens-textes.test.js` : 2 suites, 10 tests passés.
- `bibliotheque-liste.test.js` et `textes-unslop.test.js`, lancés avec : 4 suites, 17 tests passés.
- ESLint des quatre sources (`bibliotheque.jsx`, `liensEcole.js`, `BlocLiens.jsx`, `donnees.js`) : rien.
- `node scripts/verifier-neutre.mjs` : rien, avant le commit du code.

## Écarts

- La liste des liens reste la première page du contrat. Le plan ne demande pas de suite.
- Un échec autre que 503 ne montre pas le bloc et laisse les documents. Le plan ne décrit que le 503.
- Les lots 1 à 11 de l'audit, puis G11-7 et le lot 12, ne sont pas commencés.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | S'il y a une page suivante de liens, le bloc reste-t-il sur la première page ? Proposition : oui, tant que le plan ne demande pas la suite. | | en attente |
| 2 | Un échec des liens autre que 503 laisse-t-il les documents visibles ? Proposition : oui. Le lot 1 remplacera le message du 503 par le composant d'échec commun. | | en attente |

## État laissé

- MOB-ab-c → en cours, branche `feat/mob-ab-c`, PR #457. Liens de l'école codés. Lots 1 à 12 de l'audit pas commencés. `origin/main` est fusionné.

## Reste à faire, dans l'ordre

1. Lot 1 de l'audit (composant d'échec, cinq états). Le 503 des liens le reprend.
2. Lots 2 à 11, un commit par lot. Le lot 2 inclut G11-7 : `sceneDe()` dans `mobile/src/theme.js`, sans toucher `shared/charte/**`.
3. Lot 12 en dernier : `mobile/tailwind.config.js` lit les familles `espaces` et `typographie`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-ab-c-bibliotheque-stage.md (section 14 visée),
l'audit docs/conception/application/mob-15-audit-ecrans.md (§ 13, lots),
la charte docs/conception/application/mob-15b-charte-telephone.md (§ 8)
et la fiche docs/sessions/2026-12-12-feat-mob-ab-c.md.
Fait : section 14 visée (86db8696, 23 h 35). Liens https de l'école (94b6b56d).
Fusion simple de origin/main (0118f5ce) : charte #494 et audit #493 sont sur la branche.
Reste : lot 1 de l'audit, puis les lots 2 à 11 (le lot 2 fait G11-7 dans theme.js),
puis le lot 12 (tailwind). Un commit par lot. Un test de régression par lot.
Ne touche pas mobile/src/justificatifs/**, shared/charte/** ni suivi.md. Jamais de git push.
Lis la boîte cursor.
```
