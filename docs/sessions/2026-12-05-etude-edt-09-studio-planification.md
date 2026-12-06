# Session du 2026-12-05 · EDT-09 · `etude/edt-09-studio-planification`

| | |
|---|---|
| Fait par | Claude Code, session de RLufwa |
| Chantier | EDT, conception seule, hors chantier (mission de RLufwa, 5 déc.) |
| Dossier de travail | dépôt principal |
| Dernier commit | le dernier de la branche (voir la PR) |

## Objectif de la session

Écrire le plan de conception d'EDT-09, le studio de planification : déplacer une séance sur un calendrier visuel, verdict et raison avant écriture, réarrangement local autour du déplacement. **Aucun code.**

## Plan

[edt-09-studio-planification.md](../conception/emploi-du-temps/edt-09-studio-planification.md), au modèle `docs/plan/modeles/conception.md` : 15 questions numérotées avec proposition, six étapes de taille M au plus, § 7 bis et 7 ter.

## Fait

- Relevé du code de `main` (grille FullCalendar en lecture seule, `interaction` installé et jamais importé, `validerAffectation`, `enregistrerSeance`, publication immédiate, assistant de créneaux, `epinglee`, noyau de MOT-14 non branché), puis le plan. Chaque ligne du § 2 donne son fichier et sa ligne.
- Vérifié par moi dans le code : FullCalendar et `interaction` (`package.json:23-27`), `plugins={[timeGridPlugin]}` (`EnhancedTimetable.jsx:205`), `POST /verifier` (`affectationRoutes.js:43`), `validerAffectation` (`affectationRules.js:172`), `enregistrerSeance` et le forçage (`seances.js:51`, `:66`), `epinglee` (`Lecon.java:46`), génération unique (`generation.js:120`), `Deplacements.java`. Les autres lignes viennent d'un relevé par sous-agent, relu mais pas toutes revérifiées.
- `EDT-emploi-du-temps.md` : ligne EDT-09 « à concevoir ».

## Vérifié

Aucun test (aucun code). Limites : P-90 et P-91, l'étude 16 et la fiche de mission ne sont pas sur `main` (lus sur `origin/doc/etude-planificateurs`) ; le plan d'intégration du noyau (E4) et le banc de déplacements sont sur des branches d'étude non fusionnées (lus avec `git show`). **Aucune mesure de réoptimisation locale n'existe** : les seuils de temps sont renvoyés à l'étape 1.

## Questions

Les 15 questions du plan (§ 3), chacune avec sa proposition. Les plus lourdes : 2 (lot en attente contre publication immédiate), 4 (seuils de temps), 8 (réoptimisation sans solveur d'abord, noyau ensuite), 10 (historique sans migration).

## Choix faits sans le chef

| Question | Option retenue | Autre option | Fichier |
|---|---|---|---|
| Où ranger le plan | `docs/conception/emploi-du-temps/` | `docs/conception/moteur-planification/` | le plan |
| Numéro | EDT-09 (EDT-08 existe) ; ligne ajoutée au fichier du module | ne pas toucher au module | `EDT-emploi-du-temps.md` |
| Carte de changement | format défini ici et réutilisé par IAG-02 | un format par fonction | le plan, § 4 |

## État laissé

- EDT-09 → conception écrite, à valider par le chef. Aucun code, aucune migration.

## Reste à faire, dans l'ordre

1. Le chef valide le plan (ou répond aux questions). 2. Étape 1 du plan : mesure et contrat. 3. IAG-02 (branche `etude/iag-02-assistant-planification`).

## Prompt de reprise

```text
Tu reprends EDT-09 (studio de planification), branche etude/edt-09-studio-planification. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/emploi-du-temps/edt-09-studio-planification.md et cette fiche. Fait : le plan, en attente du « validé » du chef.
Reste : aucune ligne de code avant ce « validé » ; ensuite l'étape 1 (mesure et contrat) sur une branche feat/edt-09-….
Règles : questions avant toute supposition ; fiche de session en fin ; suivi.md non modifié ; ne pousser que ta branche.
```
