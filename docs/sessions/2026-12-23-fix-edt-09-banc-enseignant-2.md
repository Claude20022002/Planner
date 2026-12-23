# Session du 23 décembre 2026 · EDT-09 E9 · Correctif du banc enseignant

| | |
|---|---|
| Fait par | Codex |
| Chantier | Planification |
| Dossier de travail | `..\travaux-planner\edt-09-banc-enseignant` |
| Branche | `fix/edt-09-banc-enseignant` |
| Dernier commit | `83e0f63e` |

## Objectif et plan

Ramener à cinq le plafond de requêtes de la route enseignant sur la base du banc et éviter la croissance par lots. Sur la base de 18 000 séances, le coordinateur a relevé six requêtes, 31 ms de SQL et 43 séances candidates avant correction. Le [plan validé](../conception/emploi-du-temps/edt-09-banc-enseignant.md) décrit les lectures.

## Fait

- Une recherche avec `JSON_OVERLAPS` couvre tous les identifiants candidats. Les listes limitent cette recherche aux mois hors de leur plage, puis réutilisent les envois de la plage pour décider quelles séances de travail sont visibles. La lecture directe cherche la publication dans tous les mois et conserve sa lecture de couverture.
- Les deux recherches d'envois restent séparées. La première révèle aussi des séances sorties de la plage de travail ou réattribuées. Leurs identifiants doivent être chargés avant la recherche des publications plus récentes hors plage.
- Le banc fixe le plafond proposé à cinq requêtes et date le commentaire E9. Le coordinateur doit confirmer cette valeur sur MySQL avant de commiter le banc.

## Vérifié

- Avant correction, le test unitaire compte huit lectures sur une séance candidate et neuf sur 101. Après correction, il compte sept lectures dans chacun des quatre cas, avec un ou deux mois publiés et des groupes mutualisés.
- Le contrôle du SQL émis par Sequelize couvre les plages à deux bornes, les deux plages à une borne, la lecture directe et l'absence de candidat. Il vérifie le paramètre JSON dédupliqué et le maintien de la lecture de couverture pour la séance isolée.
- Un cas d'intégration vérifie que la recherche retient la publication plus récente du 101e candidat, hors du mois demandé, et restitue l'horaire publié. Son exécution sur MySQL reste à faire.
- Les cinq suites du studio passent, soit 89 tests. La suite unitaire serveur complète passe, avec 1 591 tests dans 121 suites. ESLint, la vérification de syntaxe du banc et du test d'intégration, ainsi que le contrôle des données sensibles sur les fichiers suivis passent.

## État et reprise

EDT-09 E9, correctif du banc disponible dans le dossier de travail. Le coordinateur exécute le banc ciblé puis complet avec `--verifier`, rejoue les tests d'intégration de l'emploi du temps et mesure le SQL sur une base avec des publications. Le plafond de cinq reste à confirmer sur MySQL. Le coordinateur commite après relecture et reporte l'état dans `suivi.md`.

Depuis le dépôt principal, le chef publie après validation des mesures et relecture.

```powershell
git -C "..\travaux-planner\edt-09-banc-enseignant" push -u origin fix/edt-09-banc-enseignant
gh pr create --base main --head fix/edt-09-banc-enseignant --title "EDT-09 : budget SQL de l'emploi du temps enseignant" --fill
```

## Prompt de reprise

```text
Reprends EDT-09 E9 sur fix/edt-09-banc-enseignant, dans travaux-planner/edt-09-banc-enseignant.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex et
docs/conception/emploi-du-temps/edt-09-banc-enseignant.md. La recherche d'envois est groupée et la
liste réutilise les publications de sa plage. Rejoue les tests et le banc MySQL ciblé puis complet
avec --verifier, confirme le plafond de cinq et mesure le SQL avec des publications. Le coordinateur
commite les cinq fichiers indiqués dans le rapport et met à jour suivi.md. Le chef pousse et ouvre
la PR après la relecture.
```

## Recette du coordinateur (MySQL 8.4.13 jetable, 23 décembre, 15 h 33)

- Base du banc (`preparer-base.mjs`, 18 000 séances). Avant le correctif : **6 requêtes**, 31 ms de SQL. Après : **5 requêtes**, 43 ms de SQL, et la même réponse (29 412 octets). `--verifier` passe sur la route, puis sur les 48 routes du banc.
- Plages ouvertes (sans `du` ni `au`, `du` seul) : SQL valide sur MySQL, et les mêmes séances (391).
- `lecturesEnseignantPublication.test.js` 4 sur 4 ; `lecturesEnseignant.test.js` 24 sur 24.
- La piste à 4 requêtes (lectures 3 et 4 fusionnées) est écartée par Codex : on ne peut chercher par identifiant les séances trouvées dans la plage qu'une fois celles-ci chargées.
