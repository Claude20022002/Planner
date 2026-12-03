# Session du 2026-12-03 · MOT-14 · `feat/mot-14-marge-deploiement`

| | |
|---|---|
| Fait par | Codex |
| Programme | MOT-14, marge de capacité, étape 3 |
| Dossier | `..\travaux-planner\mot-14-marge-deploiement` |
| Base de travail | `ece7910f` (`origin/main` à `25a3794a`) |
| Visa du chef | `cd81a993`, propositions 1 à 8 |

## Objectif

Implémenter l'étape 3 du [plan visé](../conception/moteur-planification/mot-14-marge-deploiement.md), avec la migration additive 0100 réservée, une règle de capacité commune et les contrôles côté serveur.

## État laissé

L'étape 3 est suspendue avant toute modification du produit, comme le demande la fiche de mission en cas d'écart avec le code.

- La fiche autorise `probleme.js` et `rapport.js` dans `backend/services/planning/`. Ils se trouvent dans `backend/services/generation/timefold/`. Dans ce dernier dossier, `deploiement.js` ne conserve que les violations bloquantes. Pour que le rapport décrive les dépassements effectivement déployés, il faut pouvoir y relever l'avertissement quand tous les créneaux d'une séance sont acceptés. Le rapport reçoit déjà les lignes par enseignement.
- Le plan compte deux contrôles dans l'assistant. Le second (`proposerCreneauxReservation`) traite les réservations, que la question 6 et la fiche excluent de la marge.
- Le plan demande `tolerance` et `hard_cap` côté calcul. Le solveur actuel n'a que `capacite` et l'étape 4 est dédiée à Timefold. De plus, les comptages ajoutés depuis la rédaction du plan comparent encore l'effectif à la capacité nominale et peuvent annoncer une salle manquante alors qu'une marge la rend admissible.
- Les portées MP-1 existantes couvrent l'établissement, la pédagogie et les individus, dont une salle. Elles ne comportent pas de portée de type de salle. Le plan conditionne le dépassement à une activation explicite par l'école et prévoit le plafond de sécurité. La représentation du réglage et de la confirmation doit être précisée avant le branchement.

## Vérifié

- Backend identique à `origin/main` avant les essais. Suite unitaire d'origine avec `npm test -- --runInBand` : 631 tests réussis dans 50 suites, 1 suite non chargée sur 51 (`bibliothequeStockage.test.js`, module `@aws-sdk/client-s3` absent de la jonction).
- Intégration : 74 fichiers collectés par `npm run test:integration -- --listTests --runInBand --no-cache`, aucun exécuté. La connexion à `127.0.0.1:3307` renvoie `ECONNREFUSED`. Cela couvre notamment `regles`, `referentiel`, `imprevus`, `reservations`, `valeursMoteur`, `baseNeuve`, `generation` et `generationContraintes`.
- Jeu de 200 cas uniques livré dans `boites/codex/sortie/2026-12-03-marge-etape-3-cas.json`. Les résultats attendus viennent de `7eb6f0f3:bench/margin.py` (contrat v1.2, § 3.6). Le jeu a été relu automatiquement après écriture. Il couvre notamment la troncature, les marges à zéro, les seuils de part et d'autre de la limite et les plafonds sous la capacité. La concordance avec Node, l'égalité des violations à marge nulle et la génération suivie du déploiement restent à démontrer après implémentation.

## Questions

1. **Coordinateur.** Corriger les chemins de `probleme.js` et `rapport.js` et autoriser `backend/services/generation/timefold/deploiement.js` avec ses tests ? Proposition : transmettre dans les lignes existantes du rapport les dépassements des seules séances créées, et préciser que l'assistant des réservations reste strict.
2. **Chef, via le coordinateur.** Quel lot met les paramètres de marge sur le fil vers Timefold et adapte les comptages ? Proposition : préparer les bornes côté Node à l'étape 3, vérifier le déploiement avec une réponse de solveur simulée, puis brancher ensemble la transmission, les comptages et leur test de bout en bout quand le solveur accepte le contrat à l'étape 4.
3. **Chef, via le coordinateur.** Comment versionner les valeurs par type et matérialiser la confirmation de sécurité ? Proposition : deux valeurs MP-1 de portée établissement, chacune indexée par type, avec un défaut de 0. Garder la marge désactivée à l'étape 3 jusqu'à ce que l'étape 5 fournisse l'activation explicite et que la condition pour une salle sans `capacite_max` soit documentée.

## Suite

Le coordinateur met à jour la mission et le plan pour le visa du chef. Il reporte dans `suivi.md` que l'étape 3 attend cette clarification. Publication du code et ouverture de PR après implémentation et vérification.

## Prompt de reprise

```text
Reprends MOT-14 marge, étape 3, dans ..\travaux-planner\mot-14-marge-deploiement,
branche feat/mot-14-marge-deploiement. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la boîte Codex et le plan mot-14-marge-deploiement.md.
Lis cette fiche et les réponses aux trois questions avant de modifier le produit.
La migration 0100 est réservée. Les 200 cas de référence sont en sortie de boîte.
Rejoue la suite avec les dépendances déclarées et l'intégration sur la base MySQL de test.
Compare les violations à marge nulle avec main et vérifie le passage calcul-déploiement.
Respecte le périmètre de la mission mise à jour. Aucun push ni gh.
```
