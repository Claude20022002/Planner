# Session du 24 décembre 2026 · EDT-09 E3a S-2 et S-3

| | |
|---|---|
| Agent | Codex |
| Chantier | EDT, studio de planification |
| Branche | `feat/edt-09-e3a-lots` |
| Dossier | `..\travaux-planner\edt-09-e3a` |
| Dernier commit | `6e8827b6` (point de départ) |

## Objectif et plan

Appliquer la décision du chef du 24 décembre à 9 h 35 sur la lecture du studio (S-2), puis corriger le calcul des indicateurs pour un rôle sans portée attribuée (S-3). Le [plan E3](../conception/emploi-du-temps/edt-09-e3-plan-travail.md) définit le contrat des routes au § 4 bis.

## Fait

- S-2. Les deux lectures du studio écartent les rôles intervenant et vie scolaire avant de vérifier `planning.lire` et la portée. En cas de cumul, les rôles restants déterminent l'accès et la portée. La matrice partagée continue de s'appliquer aux autres routes.
- S-3. Un groupe existant entre dans le calcul des indicateurs quand le lecteur porte le droit sans limite de portée. La direction accède aux heures prévues du groupe et de l'enseignant.

## Vérifié

Essais MySQL sur `planner_edt09_s2_s3_test`, port 3313, un fichier à la fois, avec `--testTimeout=400000`.

- Avant S-2, 4 cas échouent et 3 passent dans `studioDroitsLecture.test.js`. Après les correctifs, les 7 cas passent.
- Avant S-3, le cas ciblé de `studioLots.test.js` échoue. La direction reçoit 404 en vue groupe et 0 h en vue enseignant. Après le correctif, les 10 cas passent. La direction reçoit 200 et lit 50 h en vue groupe sur la période complète, puis 25 h en vue enseignant sur la moitié de la période.
- Les 8 tests unitaires de `lotsIndicateurs.test.js` passent. ESLint et `git diff --check` passent.

## État laissé

EDT-09 E3a attend les commits et la relecture du coordinateur. Le rapport de boîte donne les fichiers à inclure dans chaque commit. La branche distante est passée à `1b490200`, 22 commits devant `6e8827b6`. Le diff entre ces deux commits ne touche aucun fichier de la mission. Le coordinateur reprend les correctifs sur cette tête avant publication. Aucune question ouverte pour ces deux points.

## Commande pour le chef de projet

Depuis le dossier EDT-09 E3a, après la reprise sur la tête distante, les commits et la relecture du coordinateur, pousser la branche puis mettre à jour la PR sur GitHub.

```powershell
git push -u origin feat/edt-09-e3a-lots
```

## Prompt de reprise

```text
Reprends EDT-09 E3a S-2 et S-3 sur feat/edt-09-e3a-lots dans travaux-planner\edt-09-e3a.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan E3 (§ 4 bis),
cette fiche et le rapport de la boîte Codex sur S-2 et S-3.
Reprends les correctifs sur la tête distante 1b490200. Relis le filtre des rôles et de la portée
sur les deux lectures du studio, ainsi que les indicateurs de la direction. Commite les fichiers
indiqués dans le rapport et reporte les résultats dans le suivi. Le chef publie la branche.
```
