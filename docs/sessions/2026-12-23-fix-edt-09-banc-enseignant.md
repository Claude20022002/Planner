# Session du 23 décembre 2026 · EDT-09 E9 · Banc enseignant

| | |
|---|---|
| Fait par | Codex |
| Chantier | Planification |
| Dossier de travail | `..\travaux-planner\edt-09-banc-enseignant` |
| Branche | `fix/edt-09-banc-enseignant` |
| Point de départ | `1bdc83d6` (`origin/main` à l’ouverture) |

Le [plan court](../conception/emploi-du-temps/edt-09-banc-enseignant.md) retrace les six requêtes signalées pour un budget de trois. La recherche des publications croît par lots de 100 candidats. Les chargements de groupes, liens et références publiées sont groupés. Le plan propose une recherche groupée des publications et la réutilisation des données de couverture déjà lues par la liste. Cinq requêtes sont attendues sur le banc après correction.

Vérifié par lecture du code à `1bdc83d6`. Le coordinateur confirmera les six requêtes et lancera le banc et les tests d’intégration sur MySQL. Le plan et la fiche sont à commiter fichier par fichier par le coordinateur, selon la consigne de mission.

## État et reprise

EDT-09 E9, correctif du banc SQL → plan à valider. Après le visa, écrire le test de comptage, appliquer la réduction et fixer le budget sur la mesure. Pour publication après relecture, le chef pousse `fix/edt-09-banc-enseignant` vers `origin` depuis ce dossier de travail et ouvre une PR vers `main`.

```text
Reprends EDT-09 E9 sur fix/edt-09-banc-enseignant dans travaux-planner/edt-09-banc-enseignant.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex et
docs/conception/emploi-du-temps/edt-09-banc-enseignant.md. Attends le visa du coordinateur avant
le code. Une fois le plan validé et commité, vérifie d’abord la régression, réduis les lectures,
puis fais confirmer le budget par le coordinateur sur MySQL. Mets à jour la fiche de session.
Le coordinateur commite et tient le suivi. Le chef pousse et ouvre la PR.
```
