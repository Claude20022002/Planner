# Session du 23 décembre 2026 · QUA-20 · `test/qua-20-reset-base`

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA, correctif de test demandé par le chef |
| Dossier de travail | `..\travaux-planner\test-qua-20-reset-base` |
| Dernier commit | `4a27f5cc` au moment de la remise |

## Objectif et travail remis

Rédiger le [plan de conception de QUA-20](../conception/qualite/qua-20-reset-base.md) avant le code. Il décrit la capture de l’état après migrations, la vérification du schéma, les exceptions, les fixtures, le test de garde et les mesures. Le plan attend le visa du coordinateur, qui prendra en charge les commits selon sa consigne.

## Vérifié

Le migrateur charge les fichiers `NNNN-*.js`. À `4a27f5cc`, 96 fichiers correspondent à ce glob, contre 129 annoncés dans la consigne. Les deux suites à chronométrer sont présentes, ainsi que `rateLimiterBase.test.js`. La configuration Jest impose un worker et la CI exécute trois lots. Aucun test MySQL ni chronométrage effectué durant cette étape documentaire.

## Questions et état

Les six propositions du § 3 du plan attendent validation. Le coordinateur peut vérifier le relevé de CI et confirmer les modifications d’initialisation nécessaires dans les suites de migration. QUA-20 est au stade « plan à valider ».

## Reste à faire

1. Faire valider puis commiter le plan seul. Commiter la fiche de session séparément.
2. Mettre en œuvre le plan et faire la preuve rouge puis verte du test de garde.
3. Faire mesurer les deux révisions par le coordinateur sur MySQL jetable et consigner les résultats.
4. Remettre la branche vérifiée au chef pour publication et ouverture de la PR `QUA-20 · Accélérer la remise à zéro de la base d’intégration` contre `main`.

## Prompt de reprise

```text
Tu reprends QUA-20 sur test/qua-20-reset-base, dans ..\travaux-planner\test-qua-20-reset-base.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex, le plan
docs/conception/qualite/qua-20-reset-base.md et cette fiche.
Le plan est rédigé. Vérifie le visa du coordinateur et le commit du plan avant de coder.
Après visa, respecte le périmètre du § 5 et prépare la preuve rouge puis verte du test de garde.
Le coordinateur fait les mesures MySQL d’après le § 7. Consigne les résultats et l’état dans la fiche.
Ne modifie pas suivi.md. Aucun push ni gh depuis cette session.
```
