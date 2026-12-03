# Session du 2 décembre 2026 · Identifiants neutres mobile · `fix/mob-identifiants-neutres`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB (hors chantier, correctif) |
| Dossier de travail | `..\travaux-planner\mob-identifiants-neutres` |
| Dernier commit | 7453a817 |

## Objectif de la session

Visa du chef (domaine `iplanner.fr`, paquets `fr.iplanner.app`, name affiché encore « Planner ») puis code des identifiants neutres. Aucun push.

## Plan

[fix-mob-identifiants-neutres.md](../conception/application/fix-mob-identifiants-neutres.md) — **validé** Claude20022002 le 2026-12-02.

## Fait

- Relecture + visa (Iplanner / `iplanner.fr` / `fr.iplanner.app` / name Planner).
- Code `7453a817` : app.json, npm, README, clés `iplanner.*`, tests, verifier-neutre ciblé, ligne module MOB.
- ClassQuiz et `eas.json` inchangés.

## Vérifié

| Contrôle | Résultat |
|---|---|
| `npx jest` cache + client + theme | **17/17** |
| `node scripts/verifier-neutre.mjs` | vert |
| Mutant slug `hestim-planner` | échec ciblé, restauration verte |

## Questions

Toutes tranchées (plan § 3).

## État laissé

- Identifiants neutres mobile → **code fait, local**, prêt push/PR par le chef.
- Décisions rouvertes COU-12 / COU-02 : attente relecture coordinateur.

## Reste à faire, dans l'ordre

1. Push + PR (chef).
2. Chef : Expo / EAS avant build magasin ; prévenir testeurs APK.
3. Plus tard : plan renommage produit « Iplanner ».

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-identifiants-neutres" push -u origin fix/mob-identifiants-neutres
gh pr create --base main --head fix/mob-identifiants-neutres --title "Identifiants neutres mobile (iplanner / fr.iplanner.app)" --fill
```

## Prompt de reprise

```text
Reprends fix/mob-identifiants-neutres dans ..\travaux-planner\mob-identifiants-neutres.
Code fait après visa du 2 déc. Corrections de relecture si PR ouverte.
Jamais de push depuis l'agent.
```
