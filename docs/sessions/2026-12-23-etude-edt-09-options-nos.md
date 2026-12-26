# Session du 2026-12-23 · EDT-09 et IAG-02 · `etude/edt-09-options-nos`

| | |
|---|---|
| Fait par | session Claude Code (Claude Opus 5.5) |
| Chantier | EDT (bloc C, la planification et son studio), avec IAG |
| Dossier de travail | `..\travaux-planner\edt-09-options-nos` |
| Dernier commit | `450be212` (visa du chef) ; cette fiche est commitée à part |

## Objectif de la session

Demande du chef du 23 déc. : (1) que le studio offre **les mêmes options que nOS**, dans le style de Planner, sans rien copier ; (2) préparer le test de l'assistant **dans le plus grand nombre possible de scénarios**, quand l'interface sera finie et que le chef aura posé une clé d'API. Étude seule : aucun code, aucune branche de code touchée (E2, E9, I2, contributions de RLufwa).

## Plan

Pas de plan de code : deux études, au visa du chef après relecture du coordinateur. Elles s'appuient sur les plans visés le 21 déc. : [vision](../conception/emploi-du-temps/studio-planification.md), [EDT-09](../conception/emploi-du-temps/edt-09-studio-planification.md), [avenant d'après nOS](../conception/emploi-du-temps/edt-09-avenant-nos.md), [IAG-02](../conception/ia/iag-02-assistant-planification.md), et le [plan de travail d'E2](../conception/emploi-du-temps/edt-09-e2-plan-travail.md).

## Fait

- `2d3262d3` : deux documents (premier jet ; les chiffres ci-dessous sont ceux de `a1fe68f7`).
  - [`edt-09-options-nos.md`](../conception/emploi-du-temps/edt-09-options-nos.md) : 69 options de nOS sur seize écrans ou zones ; 9 faites, 43 prévues, 8 écartées, 9 qui manquent, rangées en **7 manques** (M1 à M7) : une étape nouvelle **N-g** (exporter et imprimer la vue du studio, sans route ni dépendance nouvelle), des ajouts à N-a (regrouper par module), N-b (« Ce qui débloque le plus » sans IA, « Ignorer » gardé dans la table de N-d), E4 (échanger deux séances, plein écran), G1 (résumé avant le calcul), G2 (charges et occupation), et un report à ADM-03 (import revu avant d'entrer). Les **routes des étapes N-a à N-e**, absentes de l'avenant, sont écrites (§ 5.8). 15 questions (Q1 à Q15).
  - [`iag-02-banc-scenarios.md`](../conception/emploi-du-temps/iag-02-banc-scenarios.md) : **53 scénarios** en dix familles, sur une école fictive à graine (`bench/studio/jeu-fictif.mjs`, 960 étudiants, deux campus, férié et régime de Ramadan inventés) ; chaque scénario joué **avec et sans l'assistant** (chemin de référence du studio) pour mesurer ce qu'il améliore ; note sur 100 avec **six garde-fous éliminatoires** ; rejeu en mémoire (CI, modèle simulé) et de bout en bout (base MySQL jetable) ; contraintes dures comptées par l'évaluateur unique **et** par `bench/verifier` ; règles de la clé d'API ; DeepSeek sur données fictives seules ; tableau des scénarios jouables par étape. 11 questions (B1 à B11).
- `a1fe68f7` corrige les deux études après la relecture interne, faite à la demande du chef.
  - Options :
    - 33 options ont déjà un écran ou un service, et non 20 ; la liste est écrite (I-26 et I-69 exclues).
    - `comparer.js` est marqué « à écrire » à l'étape 3 d'IAG-02.
    - « Ignorer » devient une troisième nature, `ignore`, dans `NotesPlanification`. Elle est à prévoir dans la migration de N-d, et le § 4.7 de l'avenant, qui n'a que note et signet, est à corriger (Q6 mise à jour).
  - Banc :
    - S14 était faux : un écart de 30 min avec un trajet de 30 min n'est pas un conflit. Le trajet passe à 45 min.
    - Une ligne « Semaines » est ajoutée : le générateur fait une semaine, et `ecole.mjs` la répète du lundi 8 janvier au samedi 17 mars 2035.
    - Dans S03 et S52, « IAG-02 E7 » devient « EDT-09 E7 ».
    - Au § 9, chaque scénario est rangé sous la dernière étape dont il a besoin (S10 sous I6, S36 sous I7). Il y a toujours 53 scénarios.
- `450be212` (le chef) : les deux études sont visées le 23 déc. à 1 h 33, avec toutes leurs propositions.

## Vérifié

- `node scripts/verifier-sensible.mjs` : aucun secret ni donnée réelle (5 219 fichiers suivis, les deux documents à l'index) ; le crochet du commit l'a relancé sur les deux fichiers : propre.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.
- Recherche dans les deux documents : aucun libellé d'écran de nOS, aucune adresse IP, aucun nom d'école.
- Chaque ligne « Fait » de l'inventaire renvoie à un fichier de `main` (`71a07faf`) lu pendant la session (routes de `imprevuRoutes.js`, `generationAutomatiqueRoutes.js`, `moteurValeursRoutes.js`, `contraintes/contradictions.js`, `phrases.js`, `SectionMarge.jsx`, `themeCharte.js:19`, etc.).
- **Non lu** : `G:\usenos` (disque non branché) et `docs/studio schedule example/` (dossier absent du poste, ni dans le dépôt principal ni dans les dossiers de travail). L'inventaire repose sur le relevé hors dépôt du 20 déc. ; les lignes qui demandent l'image restent « à confirmer » (question Q1).
- Relecture interne (`a1fe68f7`), avec les comptes refaits :
  - 69 options = 9 + 43 + 8 + 9 ;
  - 53 scénarios, et le tableau du § 9 est complet.
- Chaque fichier cité est confronté à `main` : `construireJeu`, `definirClientIa`, `remplacantsPossibles`, `relogerSeances`, `proposerCreneauxSeance`, `manquesDePlace`, la dépendance `xlsx`, et `@fullcalendar/interaction`, jamais importé.
- `verifier-sensible` et `verifier-neutre` sont propres.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 à Q15 | options de nOS : § 7 de `edt-09-options-nos.md` (sources absentes, N-g, regroupement par module, charges dans Résultats, leviers sans IA, « Ignorer », poste à pourvoir, image jointe, question 12 de MOT-13c, import revu, résumé avant calcul, plein écran, « Reprendre », échanger, calcul en arrière-plan) | — | **visées par le chef** (23 déc., 1 h 33), toutes les propositions retenues |
| B1 à B11 | banc : § 10 de `iag-02-banc-scenarios.md` (résultats, vérificateur hors de `main`, seuil d'amélioration, plafond de coût, auteur des intentions attendues, passages, formulations, propriétaire du banc, CI, deux constats, chemin de référence avant N-b et E4) | — | **visées par le chef** (23 déc., 1 h 33), toutes les propositions retenues |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) : EDT-09 → **étude des options de nOS visée** (23 déc.) ; IAG-02 → **banc de scénarios visé** (23 déc.) ; aucun code.
- Le report dans les plans est le **lot P** de la vague 3 (fiche d'équipe, § 10), sur `doc/edt-09-avenant-604`.
- Constat pour le coordinateur : la fiche d'équipe (§ 9, lot F) appelle I2 « indisponibilité ». Le plan IAG-02 (§ 9) dit pourtant I2 = cache et I6 = disponibilités.
- Chantier EDT (bloc C) : E1 et I1 fusionnées ; D1 (#599) relue, à fusionner ; E2 commencé sur `feat/edt-09-e2-lecture`, avec sa PR après la fusion de D1 ; E9 chez Codex ; cette étude ne change ni l'ordre ni les étapes visées, elle propose N-g et des ajouts (§ 6 des options).
- Aucune migration nouvelle proposée.

## Reste à faire, dans l'ordre

1. ~~Relecture, puis visa du chef~~ : faits le 23 déc. (`a1fe68f7`, `450be212`).
2. Quand `G:\usenos` et les captures du chef sont de retour : compléter le relevé hors dépôt, puis un avenant d'une page qui corrige les lignes « à confirmer » (Q1).
3. Lot P (`doc/edt-09-avenant-604`) : reporter les ajouts dans les plans (N-g, M1 à M6, nature `ignore`, routes du § 5.8). Le plan court de N-g vient ensuite.
4. Après le visa du banc : branche `test/iag-02-banc-scenarios`, mode simulé (N1) avec l'étape I3 d'IAG-02, fichiers de scénarios ajoutés par chaque PR d'IAG-02.

## Commandes pour le chef de projet

La branche est déjà poussée jusqu'à `450be212`, et la PR #604 est ouverte. Il reste à pousser cette fiche, qui s'ajoute à #604.

```powershell
git -C "..\travaux-planner\edt-09-options-nos" push origin etude/edt-09-options-nos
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
Relecture interne faite (a1fe68f7) ; les deux études sont visées par le chef le 23 déc. (450be212), Q1 à Q15 et B1 à B11 compris.
Le report dans les plans est fait par le lot P, sur doc/edt-09-avenant-604.
Reste : si G:\usenos est branché, compléter le relevé hors dépôt et corriger les lignes « à confirmer » (Q1).
Questions en attente : aucune.
Règles : aucun code ; ne toucher à aucune branche de code du studio (E2, E9, I2, RLufwa) ; rien de nOS copié
(ni texte, ni image, ni libellé) ; captures jamais commitées ; aucune donnée réelle ni adresse IP ;
questions avant toute supposition ; suivi.md non modifié ; git add fichier par fichier ; jamais de git push ;
aucune ligne de co-auteur.
```
