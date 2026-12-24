# Session du 2026-12-22 · EXP (étude) · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session d'étude demandée par le chef le 21 déc. à 23 h 26 |
| Chantier | EXP (étude hors chantier, demandée par le chef) |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche ; avant elle `4f486820` |

Session commune avec `etude/exp-stockage-s3` (fiche à part sur cette branche-là).

## Objectif de la session

Revue de tous les outils et bibliothèques (backend, frontend, mobile, vitrine, shared, solveur, images Docker, CI, `deploy/`) : version, dernière version, maintenance, alertes, mieux et à jour ; classement en urgent, à planifier ou à garder.

## Plan

Étude, sans code : [etude-exp-revue-dependances.md](../conception/exploitation/etude-exp-revue-dependances.md).

## Fait

- `15d2d43e` : la revue (alertes, images, npm par paquet, solveur, CI, questions).
- `4f486820` : les réponses du chef (§ 7).

## Vérifié

- `npm audit --package-lock-only` : backend 17 alertes (1 élevée, mysql2), frontend 3 (1 critique, Vite dev ; 1 élevée, papaparse), mobile 51 (21 élevées, outils de la chaîne Expo), vitrine 4 modérées, racine 0.
- OSV-Scanner (verrous npm et `pom.xml`) : 18 alertes, concordantes ; xlsx 0.20.3 en faux positif. Pas lancé : l'arbre Maven transitif (OSV ne le résout pas).
- Versions : registre npm, Maven Central, Docker Hub, API GitHub, endoflife.date (22 déc., de 0 h à 1 h).
- `scripts/verifier-sensible.mjs` : aucun secret.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Outils d'audit locaux | oui, les trois (chef, 21 déc.) | répondue |
| 2 | Périmètre StudyLib et ClassQuiz | ClassQuiz est à retirer du projet (chef) ; images seulement | répondue |
| 3 | Ordre des correctifs urgents | #591, Vite et nginx, Silo, Meilisearch de StudyLib, QJE-06 (chef, 22 déc.) | répondue |
| 4 | Timefold | MOT-04 devient la sortie de Timefold ; on reste en 1.35 jusque-là (chef, 22 déc. vers 10 h 38) | répondue |
| 5 | Arbre Maven et OSV dans la CI | — | ouverte, au chef |
| 6 | Actions figées par empreinte | — | ouverte, au chef |
| 7 | Node 24 avant mars 2027 | — | ouverte, au chef |

## État laissé

- Revue des dépendances → **faite**, à relire par le coordinateur ; branche locale, pas poussée.
- À reporter par le coordinateur : décisions du 22 déc. dans `decisions.md` ; MOT-04 renommée « sortie de Timefold » dans le module MOT (fonction L, plan au visa du chef) ; correctif `fix/` Vite 7.3.8 et nginx 1.30.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Correctifs urgents dans l'ordre accepté (§ 7).
3. Questions 5 à 7 au chef.
4. Le reste « à planifier », groupé par paquet.

## Commandes pour le chef de projet

Depuis le dépôt principal :

```powershell
git push -u origin etude/exp-revue-dependances
gh pr create --base main --head etude/exp-revue-dependances --title "EXP : revue des outils et bibliothèques" --fill
```

## Prompt de reprise

```text
Tu reprends la revue des dépendances (EXP), branche etude/exp-revue-dependances,
dossier ..\travaux-planner\exp-revue-dependances.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/etude-exp-revue-dependances.md et cette fiche
(docs/sessions/2026-12-22-etude-exp-revue-dependances.md).
Fait : revue complète, classement, réponses du chef au § 7 (ordre des correctifs urgents ; MOT-04 = sortie de Timefold).
Reste : relecture par le coordinateur ; questions 5 à 7 (arbre Maven, actions par empreinte, Node 24) au chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
