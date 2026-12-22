# Session du 2026-12-20 · UIX-14 · `doc/uix-14-ecrans-roles`

| | |
|---|---|
| Fait par | Claude Code (Sonnet 5.5) ; la fiche de mission recommandait Opus 5.5 ou Fable 5.2 |
| Chantier | UIX (bloc B du pilote) |
| Dossier de travail | `..\travaux-planner\uix-14-plan` |
| Dernier commit | `535a2ba7` (le plan) ; la fiche est commitée après |

## Objectif de la session

Concevoir UIX-14 (écrans de chaque rôle), conception seule : tâches des douze rôles, une Vue d'ensemble par application, tableau de la direction réduit, compte cumulé, maquettes.

## Plan

[uix-14-ecrans-roles.md](../conception/interface/uix-14-ecrans-roles.md), avec [taches-par-role.md](../conception/interface/uix-14/taches-par-role.md) et [13 maquettes](../conception/interface/uix-14/maquettes/) (HTML et PNG à 1440 et 390 px). **Validé par le chef le 20 déc.**, avec les propositions Q9 à Q17 et T1 à T14 ; relecture du coordinateur en attente.

## Fait

- `535a2ba7` : le plan, l'annexe des tâches, les maquettes, la ligne UIX-14 de `UIX-interface.md`.
- Huit questions posées au chef par l'outil de questions (Q1 à Q8), toutes répondues selon la proposition.
- Les quatre retouches de la relecture du 20 déc., 18 h 05, faites par l'agent de Cursor le 21 déc.

## Vérifié

- `scripts/verifier-neutre.mjs` : vert. Contrôle de secrets du commit : vert.
- Maquettes rendues et regardées à 1440 px (Planification) et 390 px (Observation). axe-core **non lancé** sur les maquettes : ce sont des illustrations, pas du code du site.
- Aucun code, aucun test : conception seule.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 à Q8 | tuiles, ancien plan, rôles sans tuile, blocs de la direction, source des tâches, maquettes, applications maigres, rôle non propriétaire | selon les propositions (chef, 20 déc.) | **répondues** |
| Q9 à Q17 | rubriques sans application, file « À traiter », noms, tableau de la direction, sélecteur de rôle, pastille, comptes à traiter, observateur, IA | propositions dans le plan, § 3.2 | **validées par le chef (20 déc.)** |
| T1 à T14 | tâches non établies par un document | propositions dans l'annexe | **validées par le chef (20 déc.)** |

## À signaler au coordinateur

1. **EDT-10** : la ligne du fichier de module dit que le responsable pédagogique demande la validation ; l'avenant d'ADM-01 (A4) l'a donnée au rôle 9. Le plan suit l'avenant.
2. **Plan du 8 déc.** (`feat/uix-14-modules-applications`) : remplacé par ce plan (réponse Q2). À archiver ; son étude des noms est reprise au § 4.8. ADM-01 § 4.5 **n'est donc plus à réécrire** en « rôle → applications autorisées » (demande du 8 déc.) : il reste la source des douze applications, avec l'ajout des rubriques de Q9.
3. **ADM-01 § 4.5** ne nomme pas : documents, justificatifs, stages, évaluations, liens de l'école, projets de filière, espace Carrière. Le plan les place (Q9) ; le coordinateur reporte le résultat au lot d.
4. **Routes de lecture manquantes** (§ 6 du plan) : dix blocs. Chaque module propriétaire écrit la sienne avant l'écran.
5. **Fiche de mission** `uix-14-plan.md` : elle n'est pas sur `main`. À passer à « remise » sur la branche de coordination.

## État laissé

- UIX-14 → conception écrite, à relire puis à viser (aucun code avant le lot d d'ADM-01).
- Chantier UIX (bloc B) : reste le code d'UIX-14, après le lot d.

## Reste à faire, dans l'ordre

1. Le coordinateur relit le plan (RI, § 4.3 à 4.6, § 6).
2. Le chef vise, ou corrige Q9 à Q17 et T1 à T14.
3. Après le lot d d'ADM-01 : UIX-14a, 14b, 14c (§ 9 du plan).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-14-plan" push -u origin doc/uix-14-ecrans-roles
gh pr create --base main --head doc/uix-14-ecrans-roles --title "UIX-14 : conception des écrans de chaque rôle" --fill
```

## Prompt de reprise

```text
Tu reprends UIX-14 (écrans de chaque rôle) du chantier UIX, sur la branche doc/uix-14-ecrans-roles,
dans le dossier ..\travaux-planner\uix-14-plan.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/interface/uix-14-ecrans-roles.md et cette fiche
(docs/sessions/2026-12-20-doc-uix-14-ecrans-roles.md).
Fait : plan, tâches des douze rôles, treize maquettes ; Q1 à Q8 répondues.
Reste : reporter les réponses du chef à Q9-Q17 et T1-T14 dans le plan (§ 3), mettre « Validé »,
puis, seulement après le lot d d'ADM-01, UIX-14a.
Questions en attente : Q9 à Q17, T1 à T14.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
