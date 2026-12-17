# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `60d4374e` |

## Objectif de la session

Déposer une idée de projet depuis la Bibliothèque, et retirer la sienne. Consigne du coordinateur de 13 h 45 : la page est `/idee`.

## Plan

[docs/conception/application/mob-ab-c-ecrans-manquants.md](../conception/application/mob-ab-c-ecrans-manquants.md), section « Proposer une idée de projet », validée par le chef le 9 déc. vers 13 h 19. Route `/idee` confirmée à 13 h 45.

## Fait

- `60d4374e` — bouton « Proposer une idée », formulaire `/idee`, retrait sur une carte `mine`. Hors connexion, rien ne part.

## Vérifié

- `npx jest` : 65 suites, 460 tests, tous verts.
- `npx eslint src` : les fichiers touchés n'ajoutent pas d'erreur. Les 3 avertissements de `mobile/src/i18n.js` étaient déjà là.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- Pas d'essai sur l'émulateur.
- Pas de `git pull`, pas de `git push`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Route du formulaire. Proposition : `/idee`. | `/idee`, `src/app/idee.jsx` (coordinateur, 13 h 45) | tranchée |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours, branche `feat/mob-ab-c`, commit `60d4374e` en local, pas de push.
- Chantier MOB : « Proposer une idée » fait. Reste le trajet, Mon stage, les anciens. Les quatre demandes du chef (13 h 50) attendent ces écrans, puis une conception, sans code.

## Reste à faire, dans l'ordre

1. Trajet entre deux campus (une ligne sur la séance).
2. Mon stage.
3. Réseau des anciens.
4. Conception `docs/conception/application/mob-ab-c-demandes-9-dec.md` pour les quatre lots du chef (offres, frise, absences, archives). Pas de code avant son « validé ».
5. Pas de code pour les écrans P2.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La branche a déjà une demande de fusion. Pas de nouvelle demande à ouvrir d'ici.

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-ab-c-ecrans-manquants.md
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-2.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : 60d4374e (formulaire /idee, retrait si mine, rien n'est envoyé hors
connexion). Jest 65 suites, 460 verts. Pas de push.
Reste : trajet, Mon stage, anciens, puis la conception
docs/conception/application/mob-ab-c-demandes-9-dec.md (consigne de 13 h 50).
Pas de code pour cette conception avant le « validé » du chef. Pas de code P2.
Règle d'écran : pas de Animated.View dont le style mêle un style fixe et un
style animé. ui/Appui et ui/Apparition passent par className.
Fichiers interdits : navigation/, verre/, auth/, intro/, app/cours/, cours/.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
