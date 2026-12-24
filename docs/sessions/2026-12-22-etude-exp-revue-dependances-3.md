# Session du 2026-12-22 · EXP (étude) · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EXP · étude hors chantier, demandée par le chef |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche ; avant elle `dd58746f` |

## Objectif de la session

Reprendre la revue des dépendances : consigner les réponses du chef aux questions 5 à 7, corriger l'étude maintenant que #591 est fusionnée, laisser la relecture au coordinateur.

## Plan

Étude, sans code : [etude-exp-revue-dependances.md](../conception/exploitation/etude-exp-revue-dependances.md).

## Fait

- Réponses du chef (outil de questions, 22 déc.) : arbre Maven et OSV dans la CI, **oui** ; actions figées par empreinte SHA, **oui**, mise à jour mensuelle ; Node 24 avant mars 2027, **oui** ; corriger l'étude et la fiche sans fusionner `main`, **oui**.
- `dd58746f` : étude mise à jour (§ 0, § 1, § 2, § 3, § 5, § 6 et § 7). Aucune dépendance changée. `main` non fusionnée.
- #591 (`8220a2e2`) : `mysql2` 3.25.0 et `papaparse` 5.7.2 sur `origin/main` (`61fde397`). Prochain urgent : Vite 7.3.8 et nginx 1.30.

## Vérifié

- Verrous de cette branche : `mysql2` 3.24.5, `papaparse` 5.5.3, `vite` 7.3.7 (base `f406781f`).
- Verrous de `origin/main` : `mysql2` 3.25.0, `papaparse` 5.7.2, `vite` 7.3.7.
- `frontend/Dockerfile` : `nginx:1.27-alpine`. Images Node : deux `node:22-alpine` dans le backend, un `node:22-bookworm-slim` dans le frontend ; `NODE_VERSION: "22"` dans `ci-cd.yml` et `vitrine.yml`.
- PR [#595](https://github.com/Claude20022002/Planner/pull/595) ouverte. Au moment du relevé de cette session : Build Frontend, Test Mobile, Test Solveur, Scripts d'exploitation et Démarrage du README verts ; Test Backend et Parcours encore en cours. La PR GitHub ne contenait pas encore `f7e30911`.
- Aucun test de code : étude seule.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 5 | Arbre Maven et OSV dans la CI | oui, une fonction EXP avec le contrôle npm existant (chef, 22 déc.) | répondue |
| 6 | Actions figées par empreinte | oui, SHA complet, mise à jour mensuelle (chef, 22 déc.) | répondue |
| 7 | Node 24 avant mars 2027 | oui, une fonction EXP pour les images Node et la CI (chef, 22 déc.) | répondue |
| 8 | Mettre à jour l'étude après #591 | oui, sans fusionner `main` ni changer de dépendance (chef, 22 déc.) | répondue |

## État laissé

- Revue des dépendances → **faite**, réponses du chef consignées, à relire par le coordinateur.
- PR #595 ouverte ; cette session ajoute des commits locaux, à pousser par le chef.
- À reporter par le coordinateur : décisions du 22 déc. dans `decisions.md` ; MOT-04 « sortie de Timefold » dans le module MOT ; fonctions EXP à ouvrir pour Maven/OSV, SHA des actions et Node 24, chacune avec son plan.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Correctif `fix/` Vite 7.3.8 et nginx 1.30, plan au chef.
3. Silo, puis retrait du Meilisearch de StudyLib, puis QJE-06.
4. Plans des trois fonctions décidées : OSV Maven, SHA des actions, Node 24.
5. Le reste « à planifier », groupé par paquet.

## Commandes pour le chef de projet

Depuis le dépôt principal :

```powershell
git -C "..\travaux-planner\exp-revue-dependances" push -u origin etude/exp-revue-dependances
```

La PR #595 existe déjà.

## Prompt de reprise

```text
Tu reprends la revue des dépendances (EXP), branche etude/exp-revue-dependances,
dossier ..\travaux-planner\exp-revue-dependances.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/etude-exp-revue-dependances.md et cette fiche
(docs/sessions/2026-12-22-etude-exp-revue-dependances-3.md).
Fait : revue, classement, réponses du chef (ordre des urgents ; MOT-04 = sortie
de Timefold ; #591 faite sur main ; Maven/OSV, SHA des actions et Node 24 = oui).
Reste : relecture du coordinateur ; puis correctif Vite 7.3.8 et nginx 1.30
(plan au chef) ; plans des trois fonctions EXP décidées.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
