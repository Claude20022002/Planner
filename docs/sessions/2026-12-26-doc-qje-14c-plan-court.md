# Session du 2026-12-26 · QJE-14c · `doc/qje-14c-plan-court`

| | |
|---|---|
| Fait par | Claude Code (session « L3 stages encadrés ») |
| Chantier | QUI · QJE-14, exception de la sortie de ClassQuiz |
| Dossier de travail | `..\travaux-planner\qje-14c-plan-court` |
| Dernier commit | `df9a5182a` (le plan) ; cette fiche est le commit qui suit |

## Objectif de la session

Écrire le plan court de QJE-14c, qui permet aux étudiants de répondre à un questionnaire. Un document seulement, aucun code.

## Plan

[docs/conception/jeux/qje-14c-reponses.md](../conception/jeux/qje-14c-reponses.md), **en attente du chef**.

## Fait

- `df9a5182a` : le plan, avec onze écarts entre le plan d'ensemble et le code livré par 14a et 14b (§ 2), et neuf questions (§ 3).

## Vérifié

- Écarts lus dans le code de `main` à `a613c75af`. Aucun test lancé : il n'y a pas de code.
- Liens du document : tous existent. `verifier-neutre.mjs` et `verifier-sensible.mjs` : aucun signalement.

## Questions

Les neuf questions sont au § 3 du plan, chacune avec sa proposition. Toutes attendent le chef.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QJE-14c → plan court écrit, à valider par le chef ; 0085 toujours réservée.
- À signaler hors de 14c : `purgerStudio` est lancée sans contexte d'école. Sur une installation à plusieurs écoles, l'effacement à 30 jours des supports d'IA du Studio est à contrôler pour chacune.

## Reste à faire, dans l'ordre

1. Réponses du chef au § 3, puis la ligne « Validé » du plan.
2. Code sur `feat/qje-14c-reponses`, par l'agent que la coordination désigne.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qje-14c-plan-court" push -u origin doc/qje-14c-plan-court
gh pr create --base main --head doc/qje-14c-plan-court --title "QJE-14c : plan court des réponses aux questionnaires" --fill
```

## Prompt de reprise

```text
Tu reprends QJE-14c (répondre à un questionnaire) du chantier QUI, sur la branche doc/qje-14c-plan-court,
dans le dossier ..\travaux-planner\qje-14c-plan-court.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/jeux/qje-14c-reponses.md et cette fiche
(docs/sessions/2026-12-26-doc-qje-14c-plan-court.md).
Fait : plan court écrit (df9a5182a), aucun code.
Reste : réponses du chef aux neuf questions du § 3, à reporter dans le plan ; ensuite le code sur feat/qje-14c-reponses.
Questions en attente : les neuf du § 3.
Règles : aucun code avant le « validé » du chef ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; pas de co-auteur ; jamais de git push.
```
