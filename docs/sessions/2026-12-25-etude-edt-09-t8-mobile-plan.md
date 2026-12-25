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

[edt-09-t8-mobile.md](../conception/emploi-du-temps/edt-09-t8-mobile.md), **à viser** par la coordination de Cursor.

Lu avant : fiche de mission `docs/plan/missions/edt-09-t8-mobile-campagne.md` (`778d5fdc`), avenant 2 § 2, § 5, § 12 à § 14 (`44398d58`), plan de MOB-23 lot 2 (la branche `feat/mob-23-l2-mon-service` n'a que son plan, pas encore de code), `mobile/src/enseignant/seance/`, `mobile/src/alertes/liens.js`, `mobile/src/app/_layout.jsx`, `backend/routes/disponibiliteRoutes.js`.

## Fait

- `7b96cb40` : plan court seul (écrans, états, contrat attendu de T6, entrées, fichiers, tests, captures, Q1 à Q11).
- SHA envoyé à « Coordination Cursor pour Planner » (SendMessage) pour visa.

## Vérifié

Rien à lancer : plan seul, ni Jest ni émulateur (consigne).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 | Motif hors périmètre dans `mobile/src/alertes/liens.js` (entrée par la notification) | proposé : l'autoriser, une ligne et un cas de test | au visa |
| Q2 | Ligne du bandeau dans `PartieDisponibilites.jsx` (L1) | proposé : L1 la pose, ou ce lot après la fusion de L1, par accord | au visa |
| Q3 | Préremplissage d'après les déclarations existantes | proposé : par le serveur ; à trancher par T6 | au visa, puis T6 |
| Q4 à Q11 | voir le § 10 du plan | chacune avec sa proposition | au visa |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 T8 mobile → plan écrit, à viser ; code bloqué par T6 et T8 web.
- Chantier EDT : T6, T7, T8 web et T8 mobile restent à faire pour Recueillir.

## Reste à faire, dans l'ordre

1. Visa du plan et des réponses Q1 à Q11 par la coordination de Cursor ; reporter les réponses dans le plan (commit de plan seul).
2. Attendre les routes de T6 sur `main` et le plan visé de T8 web ; recaler le § 4 (contrat) et les textes.
3. Code sur `feat/edt-09-t8-mobile`, depuis `origin/main`, selon les étapes du § 11.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\edt-09-t8-mobile" push -u origin etude/edt-09-t8-mobile-plan
gh pr create --base main --head etude/edt-09-t8-mobile-plan --title "EDT-09 T8 mobile : plan court" --fill
```

À lancer après le visa de la coordination de Cursor.

## Prompt de reprise

```text
Tu reprends EDT-09 avenant 2, lot T8 mobile (« Mes disponibilités · <campagne> » dans l'application) du chantier EDT,
sur la branche etude/edt-09-t8-mobile-plan, dans le dossier ..\travaux-planner\edt-09-t8-mobile.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la fiche de mission
docs/plan/missions/edt-09-t8-mobile-campagne.md (branche doc/coordination-cursor-2026-12-24),
la conception docs/conception/emploi-du-temps/edt-09-t8-mobile.md et cette fiche
(docs/sessions/2026-12-25-etude-edt-09-t8-mobile-plan.md).
Fait : plan court commité (7b96cb40), envoyé à « Coordination Cursor pour Planner » pour visa.
Reste : reporter le visa et les réponses Q1 à Q11 dans le plan ; attendre T6 sur main et le plan de T8 web,
recaler le contrat (§ 4) et les textes ; puis coder sur feat/edt-09-t8-mobile.
Questions en attente : Q1 à Q11 (§ 10 du plan), surtout Q1 (liens.js hors périmètre) et Q2 (ligne dans L1).
Règles : pas de code avant le visa et avant les routes de T6 sur main ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
