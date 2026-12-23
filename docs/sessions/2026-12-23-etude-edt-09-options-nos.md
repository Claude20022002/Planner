# Session du 2026-12-23 · EDT-09 et IAG-02 · `etude/edt-09-options-nos`

| | |
|---|---|
| Fait par | session Claude Code (Claude Opus 5.5) |
| Chantier | EDT (bloc C, la planification et son studio), avec IAG |
| Dossier de travail | `..\travaux-planner\edt-09-options-nos` |
| Dernier commit | `2d3262d3` (les deux études) ; cette fiche est commitée à part |

## Objectif de la session

Demande du chef du 23 déc. : (1) que le studio offre **les mêmes options que nOS**, dans le style de Planner, sans rien copier ; (2) préparer le test de l'assistant **dans le plus grand nombre possible de scénarios**, quand l'interface sera finie et que le chef aura posé une clé d'API. Étude seule : aucun code, aucune branche de code touchée (E2, E9, I2, contributions de RLufwa).

## Plan

Pas de plan de code : deux études, au visa du chef après relecture du coordinateur. Elles s'appuient sur les plans visés le 21 déc. : [vision](../conception/emploi-du-temps/studio-planification.md), [EDT-09](../conception/emploi-du-temps/edt-09-studio-planification.md), [avenant d'après nOS](../conception/emploi-du-temps/edt-09-avenant-nos.md), [IAG-02](../conception/ia/iag-02-assistant-planification.md), et le [plan de travail d'E2](../conception/emploi-du-temps/edt-09-e2-plan-travail.md).

## Fait

- `2d3262d3` : deux documents.
  - [`edt-09-options-nos.md`](../conception/emploi-du-temps/edt-09-options-nos.md) : 69 options de nOS sur seize écrans ou zones ; 9 faites, 43 prévues, 8 écartées, 9 qui manquent, rangées en **7 manques** (M1 à M7) : une étape nouvelle **N-g** (exporter et imprimer la vue du studio, sans route ni dépendance nouvelle), des ajouts à N-a (regrouper par module), N-b (« Ce qui débloque le plus » sans IA, « Ignorer » gardé dans la table de N-d), E4 (échanger deux séances, plein écran), G1 (résumé avant le calcul), G2 (charges et occupation), et un report à ADM-03 (import revu avant d'entrer). Les **routes des étapes N-a à N-e**, absentes de l'avenant, sont écrites (§ 5.8). 15 questions (Q1 à Q15).
  - [`iag-02-banc-scenarios.md`](../conception/emploi-du-temps/iag-02-banc-scenarios.md) : **53 scénarios** en dix familles, sur une école fictive à graine (`bench/studio/jeu-fictif.mjs`, 960 étudiants, deux campus, férié et régime de Ramadan inventés) ; chaque scénario joué **avec et sans l'assistant** (chemin de référence du studio) pour mesurer ce qu'il améliore ; note sur 100 avec **six garde-fous éliminatoires** ; rejeu en mémoire (CI, modèle simulé) et de bout en bout (base MySQL jetable) ; contraintes dures comptées par l'évaluateur unique **et** par `bench/verifier` ; règles de la clé d'API ; DeepSeek sur données fictives seules ; tableau des scénarios jouables par étape. 11 questions (B1 à B11).

## Vérifié

- `node scripts/verifier-sensible.mjs` : aucun secret ni donnée réelle (5 219 fichiers suivis, les deux documents à l'index) ; le crochet du commit l'a relancé sur les deux fichiers : propre.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.
- Recherche dans les deux documents : aucun libellé d'écran de nOS, aucune adresse IP, aucun nom d'école.
- Chaque ligne « Fait » de l'inventaire renvoie à un fichier de `main` (`71a07faf`) lu pendant la session (routes de `imprevuRoutes.js`, `generationAutomatiqueRoutes.js`, `moteurValeursRoutes.js`, `contraintes/contradictions.js`, `phrases.js`, `SectionMarge.jsx`, `themeCharte.js:19`, etc.).
- **Non lu** : `G:\usenos` (disque non branché) et `docs/studio schedule example/` (dossier absent du poste, ni dans le dépôt principal ni dans les dossiers de travail). L'inventaire repose sur le relevé hors dépôt du 20 déc. ; les lignes qui demandent l'image restent « à confirmer » (question Q1).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 à Q15 | options de nOS : § 7 de `edt-09-options-nos.md` (sources absentes, N-g, regroupement par module, charges dans Résultats, leviers sans IA, « Ignorer », poste à pourvoir, image jointe, question 12 de MOT-13c, import revu, résumé avant calcul, plein écran, « Reprendre », échanger, calcul en arrière-plan) | — | au chef, après relecture du coordinateur |
| B1 à B11 | banc : § 10 de `iag-02-banc-scenarios.md` (résultats, vérificateur hors de `main`, seuil d'amélioration, plafond de coût, auteur des intentions attendues, passages, formulations, propriétaire du banc, CI, deux constats, chemin de référence avant N-b et E4) | — | au chef, après relecture du coordinateur |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) : EDT-09 → plans visés inchangés ; **étude des options de nOS écrite, à relire** ; IAG-02 → **banc de scénarios conçu, à relire** ; aucun code.
- Chantier EDT (bloc C) : E1 et I1 fusionnées, E2 attend EDT-03, E9 en relecture chez Codex ; cette étude ne change ni l'ordre ni les étapes visées, elle propose N-g et des ajouts (§ 6 des options).
- Aucune migration nouvelle proposée.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur (skill `relecture-branche`), puis visa du chef sur les questions Q1 à Q15 et B1 à B11.
2. Quand `G:\usenos` et les captures du chef sont de retour : compléter le relevé hors dépôt, puis un avenant d'une page qui corrige les lignes « à confirmer » (Q1).
3. Après le visa : reporter les ajouts dans les plans de travail des étapes concernées (N-a, N-b, E4, G1, G2) et écrire le plan court de N-g.
4. Après le visa du banc : branche `test/iag-02-banc-scenarios`, mode simulé (N1) avec l'étape I3 d'IAG-02, fichiers de scénarios ajoutés par chaque PR d'IAG-02.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\edt-09-options-nos" push -u origin etude/edt-09-options-nos
gh pr create --base main --head etude/edt-09-options-nos --title "EDT-09 et IAG-02 : options de nOS et banc de scénarios de l'assistant" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 (studio de planification) et IAG-02 (assistant de planification), chantier EDT,
sur la branche etude/edt-09-options-nos, dans le dossier ..\travaux-planner\edt-09-options-nos.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-09-options-nos.md, docs/conception/emploi-du-temps/iag-02-banc-scenarios.md
et cette fiche (docs/sessions/2026-12-23-etude-edt-09-options-nos.md).
Fait : inventaire de 69 options de nOS (7 manques rangés en étapes, routes de N-a à N-e) ; banc de 53 scénarios
de l'assistant, joués avec et sans lui, note sur 100, rejeu automatique, règles de la clé d'API. Aucun code.
Reste : relecture du coordinateur, visa du chef ; puis, si G:\usenos est branché, compléter le relevé hors dépôt
et corriger les lignes « à confirmer » ; puis reporter les ajouts visés dans les plans de travail des étapes.
Questions en attente : Q1 à Q15 (options), B1 à B11 (banc).
Règles : aucun code ; ne toucher à aucune branche de code du studio (E2, E9, I2, RLufwa) ; rien de nOS copié
(ni texte, ni image, ni libellé) ; captures jamais commitées ; aucune donnée réelle ni adresse IP ;
questions avant toute supposition ; suivi.md non modifié ; git add fichier par fichier ; jamais de git push ;
aucune ligne de co-auteur.
```
