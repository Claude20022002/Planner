# Session du 2026-12-17 · QJE-14a · `doc/qje-14a-plan-court`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | QUI · QJE-14, exception de la sortie de ClassQuiz |
| Dossier de travail | `..\travaux-planner\qje-14a-plan` |
| Dernier commit | `00610ff7` (le plan) ; cette fiche est le commit qui suit |

## Objectif de la session

Écrire le plan court de QJE-14a (modèle et règles partagées), sans code. Vérifier si une base déjà à 0122 applique une migration 0084.

## Plan

[docs/conception/jeux/qje-14a-modele.md](../conception/jeux/qje-14a-modele.md), en attente du visa du chef. Quatre questions au § 3.

## Fait

- `00610ff7` — plan court : migration A colonne par colonne, ordre des numéros, règles partagées, API, régression des quiz notés, point d'extension de 14f.

## Vérifié

Aucun test de comportement : pas de code. Lecture de `backend/migrations/migrator.js` et d'Umzug 3.8.3 : `up()` sans borne applique tout fichier absent de `SequelizeMeta`. **0084 s'appliquera sur une base déjà à 0122.** Pas de renumérotation.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Bornes de l'échelle linéaire (proposition : entiers, 0 à 10, défaut 1 à 5) | | au chef |
| 2 | Grille : une coche par ligne (proposition) ou plusieurs | | au chef |
| 3 | Export version 2 seulement s'il y a des sections ou une nature questionnaire ; version 1 inchangée | | au chef |
| 4 | `close_le` en `DATEONLY`, obligation et fuseau reportés à 14c | | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QJE-14a → plan court écrit, en attente du visa du chef (`00610ff7`)
- 0084, 0085 et 0086 restent réservées. 0084 n'a pas à être renumérotée.
- Chantier QUI : QJE-14a en attente de visa ; ensuite 14b, 14c, 14d, 14e, puis 14f

## Reste à faire, dans l'ordre

1. Le chef vise le plan et répond aux quatre questions.
2. Coder sur `feat/qje-14a-modele` (migration 0084, règles partagées, API). Pas de code avant le visa.
3. 14b, puis 14c (0085), puis 14d et 14e, puis 14f.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qje-14a-plan" push -u origin doc/qje-14a-plan-court
gh pr create --base main --head doc/qje-14a-plan-court --title "QJE-14a : plan court du modèle partagé" --fill
```

## Prompt de reprise

```text
Tu reprends QJE-14a (modèle et règles partagées) du module QUI, sur la branche doc/qje-14a-plan-court,
dans le dossier ..\travaux-planner\qje-14a-plan.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/jeux/qje-14a-modele.md et cette fiche.
Fait : plan court commité (00610ff7). 0084 s'applique sur une base déjà à 0122 (Umzug, SequelizeMeta). Aucun code.
Reste : visa du chef et réponses aux questions 1 à 4, puis le code sur feat/qje-14a-modele.
Questions en attente : échelle, grille, version d'export, close_le.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
