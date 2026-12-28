# Session du 2026-12-28 · QUA-21 · `etude/qua-21-controle-entrees`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « Audit de sécurité » |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-21-controle-entrees` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Écrire le plan du contrôle commun des entrées du serveur, dont le chef a accepté le principe le 28 décembre. Sans code.

## Fait

- Le plan : [qua-21-controle-entrees.md](../conception/qualite/qua-21-controle-entrees.md). Trois questions au chef, chacune avec une proposition.

## Vérifié

- Le plan s'appuie sur le code lu à `d1948ba94`.
- Un essai isolé, hors du dépôt : Express 4.22.1 laisse une garde remplacer le chemin, les filtres et le corps.
- Contrôle de neutralité : bon. Aucun test lancé, aucun code écrit.

## Questions

Celles du § 3 du plan.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-21 → plan écrit, en attente de validation. Identifiant à confirmer.

## Reste à faire, dans l'ordre

1. Réponses du chef aux trois questions, puis sa validation. La relecture de la coordination est intégrée : champs vidés, codes de refus, ordre des étapes.
2. Étape 1 : le module et ses tests, sans toucher à une route.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-21-controle-entrees" push -u origin etude/qua-21-controle-entrees
```

## Prompt de reprise

```text
Tu reprends QUA-21 (contrôle commun des entrées) du chantier QUA, sur la branche etude/qua-21-controle-entrees,
dans le dossier ..\travaux-planner\qua-21-controle-entrees.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/qualite/qua-21-controle-entrees.md et cette fiche.
Fait : le plan.
Reste : les réponses du chef aux trois questions et sa validation, puis l'étape 1.
Questions en attente : § 3 du plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
