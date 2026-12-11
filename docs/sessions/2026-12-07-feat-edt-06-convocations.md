# Session du 2026-12-07 · EDT-06 · `feat/edt-06-convocations`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5), sur consigne du coordinateur (#422, 7 déc.) |
| Chantier | EDT (bloc C du pilote) |
| Dossier de travail | `..\travaux-planner\edt-06-convocations`, depuis `origin/main` (`f9e6178b`) |
| Dernier commit | `bdcc4768` (le plan), puis cette fiche |

## Objectif de la session

EDT-06, convocations aux examens : **la conception seule.** Le plan, les questions numérotées avec leurs propositions, la PR du plan, le rapport. Aucun code avant le visa.

## Plan

[docs/conception/emploi-du-temps/edt-06-convocations.md](../conception/emploi-du-temps/edt-06-convocations.md), **visé par le chef le 7 déc.** (réponse transmise par le coordinateur dans #422). Il porte une migration (**0111**, table `PlacementsExamen`).

## Fait

- Lu dans le code :
  - les épreuves : `SessionExamen`, `SessionExamenSalle`, `SessionExamenGroupe`, `Surveillance` ;
  - la répartition et la publication (`services/planning/examens.js`) ;
  - le contrôleur, les routes, et les écrans `MesExamens.jsx` et `Examens.jsx` ;
  - l'impression de l'emploi du temps (EDT-04) ;
  - les langues écrites (`langues.js`) ;
  - le modèle `Etudiant` ;
  - les groupes (`avecDescendants`) ;
  - la convocation de FOR-01, § 6.
- `bdcc4768` : le plan, avec **14 questions**, dont 8 bloquantes : 1, 2, 3, 4, 6, 8 et 11.
  - **L'essentiel** : la place de chaque étudiant est **gardée** dans une table, posée à la publication. Sans cette table, ajouter un étudiant décale les places, et une convocation déjà imprimée devient fausse.

## Vérifié

- Aucun test : seuls le plan et cette fiche sont commités.
- Faits du plan relus dans le code :
  - `Examens.jsx` fait 305 lignes ;
  - la notification de publication cite toutes les salles (`examens.js`, l. 246 à 253) ;
  - `numero_etudiant` est obligatoire ;
  - l'application mobile lit les examens publiés (`mobile/src/api/donnees.js`, l. 35).

## Questions

Les 14 questions sont au § 3 du plan.

**Réponse du coordinateur, 7 déc. ([#429](https://github.com/Claude20022002/Planner/pull/429)) :**
- il porte le plan au chef, en recommandant les propositions ;
- **migration 0111** réservée, sous réserve du visa ;
- **questions 7, 10 et 14 retenues** (découpage) : la trace d'envoi, la saisie des présences et l'application mobile sortent d'EDT-06 ;
- question 9 : il proposera au chef la variante « à afficher » pour le supérieur seul.

Les réponses sont reportées au § 3 et au § 6 du plan.

**Visa du chef, 7 déc. (transmis par le coordinateur dans [#422](https://github.com/Claude20022002/Planner/issues/422), écrit dans `decisions.md`, `ebaf4260`) :**
- migration **0111** (`PlacementsExamen`) ;
- questions 1 à 6, 8 et 11 à 13 : les propositions du plan ;
- questions 7, 10 et 14 : comme le coordinateur les a tranchées ;
- question 9 : la liste d'émargement du plan, avec la variante « à afficher » **pour le supérieur seulement** ; la question sera reposée avant toute école qui compte des mineurs.

Le visa est reporté dans la ligne « Validé », au § 3, au § 6 et au § 7 du plan.

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : EDT-06 → **plan visé par le chef le 7 déc.** (migration 0111), PR du plan (#429) à fusionner.
- Aucun code.

## Reste à faire, dans l'ordre

1. Le coordinateur fusionne #429.
2. Le code, sur une nouvelle branche `feat/edt-06-convocations-code`, partie de `main` après #429 : les étapes 2 à 5 du § 9 du plan, avec la migration 0111.

## Commandes

```powershell
git -C "..\travaux-planner\edt-06-convocations" push -u origin feat/edt-06-convocations
```

## Prompt de reprise

```text
Tu reprends EDT-06 (convocations aux examens) du chantier EDT (bloc C), sur la branche
feat/edt-06-convocations, dans le dossier ..\travaux-planner\edt-06-convocations.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/emploi-du-temps/edt-06-convocations.md
et cette fiche (docs/sessions/2026-12-07-feat-edt-06-convocations.md).
Fait : plan écrit (bdcc4768), visé par le chef le 7 déc. (migration 0111 ; question 9 : variante
« à afficher » pour le supérieur seulement), PR du plan #429.
Reste : après la fusion de #429, coder les étapes 2 à 5 du § 9 sur feat/edt-06-convocations-code,
partie de main.
Règles : aucun code avant le visa ; questions avant toute supposition ;
fiche à jour ; suivi.md non modifié ; Whissy pousse ses propres branches, jamais main.
```
