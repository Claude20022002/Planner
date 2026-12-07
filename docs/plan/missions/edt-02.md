# Mission · EDT-02 · horaires saisonniers

| | |
|---|---|
| État | **ouverte le 5 déc. 2026, 19 h 40** : plan d'abord |
| Agent | Claude n° 2 (session ouverte ; MOT-16a attend le compte d'ITC 2019 et CX-30) |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : touche au moteur et sans doute au schéma |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) · chantier ouvert le 5 déc. (chef) |
| Fonction | EDT-02 : horaires saisonniers (ramadan, hiver, été) appliqués sans tout regénérer (F-11) · taille M |
| Dépend de | MOT-01 (fait) ; ADM-11 (calendrier de l'école, Ramadan lié au calendrier marocain, migration 0098) |
| Branche | `feat/edt-02-horaires-saisonniers`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\edt-02-horaires-saisonniers` (créé par le coordinateur) |
| Plan de conception | à écrire : `docs/conception/emploi-du-temps/edt-02-horaires-saisonniers.md` · validé par **le chef** si migration ou choix de produit, sinon par le coordinateur |

## Critère de « terminé »

Passer à l'horaire de ramadan sur une période donnée ne déplace que les séances de cette période. Un parcours le prouve.

## Périmètre d'écriture

Le plan, puis (après le visa) : les services et contrôleurs de l'emploi du temps qui appliquent un horaire à une période, leurs tests et le parcours, les écrans qui choisissent la période et l'horaire, le fichier du module EDT, la fiche de session. Une migration se réserve auprès du coordinateur avant d'être écrite (0102 et suivants libres). Pas `solver/` sans le dire au plan (le noyau a son propriétaire, MOT-14), ni `docs/plan/suivi.md`, ni `decisions.md`.

Hors de la fonction : EDT-05 (paramètres datés complets, reporté) ; EDT-08 (rythme de l'école) ; le calendrier d'ADM-11, qu'EDT-02 lit sans le refaire.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 19 h 40 | fiche écrite par le coordinateur, mission à Claude n° 2 par sa boîte | — |
