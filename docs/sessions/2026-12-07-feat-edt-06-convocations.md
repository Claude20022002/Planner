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

[docs/conception/emploi-du-temps/edt-06-convocations.md](../conception/emploi-du-temps/edt-06-convocations.md), **en attente de visa**. Il propose une migration (une table `PlacementsExamen`) : il va donc au chef.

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

Les 14 questions sont au § 3 du plan. Le numéro de migration est demandé au coordinateur dans #422.

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : EDT-06 → plan écrit, **en attente de visa du chef** (migration), PR du plan ouverte.
- Aucun code.

## Reste à faire, dans l'ordre

1. Attendre les réponses aux 14 questions et le visa ; reporter les réponses au § 3, puis commiter.
2. Obtenir le numéro de migration du coordinateur.
3. Puis les étapes 2 à 5 du § 9 du plan.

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
Fait : plan écrit (bdcc4768), 14 questions au § 3, PR du plan ouverte.
Reste : réponses et visa du chef (migration), numéro de migration par le coordinateur,
puis les étapes 2 à 5 du § 9.
Règles : aucun code avant le visa ; questions avant toute supposition ;
fiche à jour ; suivi.md non modifié ; Whissy pousse ses propres branches, jamais main.
```
