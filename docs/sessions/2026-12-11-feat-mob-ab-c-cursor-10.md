# Session du 2026-12-11 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | fiche de cette session |

## Objectif de la session

Lire la boîte : dire où le relais du téléphone renvoie, sortir les écrans C du dossier du socle, puis poser la section des liens d'école pour visa.

## Plan

[docs/conception/application/mob-ab-c-bibliotheque-stage.md](../conception/application/mob-ab-c-bibliotheque-stage.md). Section 13 visée. Section 14 écrite, en attente de visa.

## Fait

- Le relais du téléphone écoute sur le port 5393. Sa réponse sur `GET /api/etablissement` est la même que celle du serveur local du port 5391, et différente de celle du serveur de cette session (port 5000). L'envoi du justificatif reste à la session VSC-03a.
- `LigneAbsence.jsx` et `Diagrammes.jsx` sont dans `mobile/src/etudes/`. `mobile/src/justificatifs/` ne garde que `api.js`, `depot.js`, `regles.js`, `textes.js`. Commit `f62232a2`.
- Section 14 des liens d'école, plan à valider, aucun code. Commit `de7eb643`.
- `suivi.md` n'est pas modifié. Pas de `git push`.

## Vérifié

- `textes-unslop` et `justificatifsC` : 7 tests passés. La clé `erreur` de `textes.js` contient encore « Impossible de » ; le fichier n'a pas été modifié.
- Lint des trois fichiers touchés par le déplacement : rien à signaler.
- `verifier-neutre` : rien.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 3 | La section 14 (liens en tête de la Bibliothèque) est-elle visée ? | | en attente |

## État laissé

- MOB-ab-c → en cours, branche `feat/mob-ab-c`, PR #457. Lots 1 à 11 de l'audit MOB-15 pas commencés.

## Reste à faire, dans l'ordre

1. Visa de la section 14, puis le code des liens.
2. Lots 1 à 11 de l'audit, un commit par lot. Le lot 12 attend la charte.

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
(section 14 en attente de visa) et la fiche docs/sessions/2026-12-11-feat-mob-ab-c-cursor-10.md.
Fait : écrans C déplacés dans mobile/src/etudes/ (f62232a2). Section 14 écrite (de7eb643), aucun code.
Le relais du téléphone (port 5393) renvoie vers le serveur local du port 5391.
Reste : après visa, les liens d'école, puis les lots 1 à 11 de l'audit MOB-15.
Ne touche pas mobile/src/justificatifs/**, shared/charte/** ni suivi.md. Jamais de git push.
Lis la boîte cursor.
```
