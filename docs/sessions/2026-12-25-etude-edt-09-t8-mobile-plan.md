# Session du 2026-12-25 · EDT-09 T8 mobile · `etude/edt-09-t8-mobile-plan`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session de Cursor |
| Chantier | EDT (EDT-09, avenant 2, lot T8, partie mobile) |
| Dossier de travail | `..\travaux-planner\edt-09-t8-mobile` |
| Dernier commit | plan : `7b96cb40` ; cette fiche dans le commit suivant |

## Objectif de la session

Écrire le plan court du lot T8 mobile (« Mes disponibilités · <campagne> » sur le téléphone) et l'envoyer à la coordination de Cursor pour visa. Aucun code : T6 (serveur) n'existe pas encore.

## Plan

[edt-09-t8-mobile.md](../conception/emploi-du-temps/edt-09-t8-mobile.md), **visé par la coordination de Cursor le 25 déc. vers 12 h 05**, avec une réserve : le contrat des routes (§ 4) n'est qu'une proposition, T6 le fixe ; le plan se recale sur T6 et T8 web avant tout code. La coordination transmet la proposition de contrat à VS Code.

Lu avant : fiche de mission `docs/plan/missions/edt-09-t8-mobile-campagne.md` (`778d5fdc`), avenant 2 § 2, § 5, § 12 à § 14 (`44398d58`), plan de MOB-23 lot 2 (la branche `feat/mob-23-l2-mon-service` n'a que son plan, pas encore de code), `mobile/src/enseignant/seance/`, `mobile/src/alertes/liens.js`, `mobile/src/app/_layout.jsx`, `backend/routes/disponibiliteRoutes.js`.

## Fait

- `7b96cb40` : plan court seul (écrans, états, contrat attendu de T6, entrées, fichiers, tests, captures, Q1 à Q11).
- SHA envoyé à « Coordination Cursor pour Planner » (SendMessage) ; visa reçu vers 12 h 05.
- Commit suivant : visa et réponses reportés dans le plan, et cette fiche mise à jour.

## Vérifié

Rien à lancer : plan seul, ni Jest ni émulateur (consigne).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 | Motif hors périmètre dans `mobile/src/alertes/liens.js` (entrée par la notification) | autorisée : un motif dans `liens.js`, un cas dans `liens.test.js` | tranchée |
| Q2 | Ligne du bandeau dans `PartieDisponibilites.jsx` (L1) | oui : posée après la fusion de L1, par accord avec elle | tranchée |
| Q3 | Préremplissage d'après les déclarations existantes | renvoyée à T6 et T8 web, « à trancher par T6 » | ouverte (T6) |
| Q9 | `unique` et `sur_demande` à l'écran | renvoyée à T6 et T8 web, « à trancher par T6 » | ouverte (T6) |
| Q4 à Q8, Q10, Q11 | voir le § 10 du plan | propositions retenues | tranchées |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 T8 mobile → plan visé (coordination de Cursor, 25 déc.) ; code bloqué par T6 (routes sur `main`) et T8 web.
- Chantier EDT : T6, T7, T8 web et T8 mobile restent à faire pour Recueillir.

## Reste à faire, dans l'ordre

1. Attendre les routes de T6 sur `main` et le plan visé de T8 web ; recaler le § 4 (contrat) et les textes.
2. Code sur `feat/edt-09-t8-mobile`, depuis `origin/main`, selon les étapes du § 11.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\edt-09-t8-mobile" push -u origin etude/edt-09-t8-mobile-plan
gh pr create --base main --head etude/edt-09-t8-mobile-plan --title "EDT-09 T8 mobile : plan court" --fill
```

Le visa est donné ; le push reste au chef.

## Prompt de reprise

```text
Tu reprends EDT-09 avenant 2, lot T8 mobile (« Mes disponibilités · <campagne> » dans l'application) du chantier EDT,
sur la branche etude/edt-09-t8-mobile-plan, dans le dossier ..\travaux-planner\edt-09-t8-mobile.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la fiche de mission
docs/plan/missions/edt-09-t8-mobile-campagne.md (branche doc/coordination-cursor-2026-12-24),
la conception docs/conception/emploi-du-temps/edt-09-t8-mobile.md et cette fiche
(docs/sessions/2026-12-25-etude-edt-09-t8-mobile-plan.md).
Fait : plan court commité (7b96cb40), visé par la coordination de Cursor le 25 déc. vers 12 h 05 (réserve : T6 fixe le contrat).
Reste : attendre T6 sur main et le plan de T8 web,
recaler le contrat (§ 4) et les textes ; puis coder sur feat/edt-09-t8-mobile.
Questions en attente : Q3 et Q9, à trancher par T6. Q1 autorisée (liens.js) ; Q2 : ligne dans L1 après sa fusion, par accord.
Règles : pas de code avant le visa et avant les routes de T6 sur main ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
