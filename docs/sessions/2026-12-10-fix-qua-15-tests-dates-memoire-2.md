# Session du 2026-12-10 · QUA-15 · Parcours de la PR #473

Branche `fix/qua-15-tests-dates-memoire`, dossier `..\travaux-planner\qua-15-tests-dates-memoire`. Mise à jour par `git pull --ff-only` au commit `b1a1081f`.

## Cause et correction

La préparation Playwright importe `createPlanningFixture` depuis le serveur. QUA-15 avait remplacé la date fixe du 4 janvier 2027 par le prochain lundi, alors que `report.spec.cjs` sélectionne toujours le 4 janvier. Le parcours de publication copie cette séance au 25 janvier. Lorsque le prochain lundi vaut déjà le 25, la séance source occupe la salle au créneau de destination.

Le jeu partagé utilise désormais le 4 janvier pour les parcours et le prochain lundi dans Jest. L'année scolaire des deux groupes est déduite de cette même date. Un nouveau test lance un processus Node hors de Jest et compare ses données au mode relatif. Les modifications restent dans les aides et les tests d'intégration backend.

## Vérifié

- Au 18 janvier simulé, la date relative vaut le 25 janvier et la date des parcours reste le 4. Sur la base de démonstration locale, l'API renvoie 201 pour la création du 25 et confirme l'état approuvé du report du 4 au 11 janvier.
- `npm run test:parcours -- publication report` donne 5 scénarios Playwright verts sur MySQL 8.4.13, avec préchauffage de la page de connexion et une attente d'interface de 25 secondes sur le banc Windows. Ces réglages sont restés locaux.
- Les 6 tests du calendrier passent au 5 janvier 2027 simulé. Le lint backend donne 0 erreur. Les 1 109 tests backend passent en 82 suites.

État pour le coordinateur. Correctif local de la PR #473. La preuve du passage complet au 5 janvier sur #476 figure dans la consigne du coordinateur. Le chef pousse et la CI rejoue #473.

~~~powershell
git -C "..\travaux-planner\qua-15-tests-dates-memoire" push origin fix/qua-15-tests-dates-memoire
~~~

~~~text
Reprends la PR #473 dans ..\travaux-planner\qua-15-tests-dates-memoire.
Lis la conception et cette fiche. Vérifie Test Backend et Parcours de démonstration.
Vérifie la séance Playwright au 4 janvier et la séance Jest au prochain lundi.
Le coordinateur tient le suivi et le chef pousse.
~~~
