# Session du 2026-12-22 · MOB-21 B3 · `feat/mob-21-b3-encadrant`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB-21, lot B3 |
| Dossier de travail | `..\travaux-planner\mob-21-b3` |
| Dernier commit | `af200920`, plan validé par le chef |

## Objectif et plan

Donner à l'étudiant le nom et l'e-mail de son référent de stage. Le chef a validé le 22 décembre l'utilisation du référent déjà affecté à la convention, sans migration. [Conception MOB-21, lot B3](../conception/application/mob-21-retours-demo-hestim.md#4-solution)

## Fait

- La liste et le détail des conventions ajoutent `referent: { nom: string, email: string } | null` à la vue complète. Cette vue est accessible à l'étudiant pour ses conventions, à l'administration et au responsable de la filière concernée. L'association Sequelize existante filtre les comptes désactivés ou anonymisés et laisse la convention visible. La vue limitée de l'enseignant référent hors filière conserve ses champs.
- Le téléphone peut lire le champ dans `GET /api/conventions-stage` (dans chaque élément de `data`) et dans `GET /api/conventions-stage/:id` via ses méthodes de lecture existantes. Il masque le contact quand la valeur est `null`. Le nom reprend le format de l'étudiant et l'e-mail vient du compte de l'école.
- Sur le site, l'onglet Déclaration de « Mon stage » affiche le contact à l'étudiant. L'adresse est un lien `mailto:`. Le libellé est disponible en français, en anglais et en arabe. Le lien natif et la vérification du focus suivent Modern Web Guidance.
- Le coordinateur prend en charge les commits selon la mission. La mise à jour du module et le suivi restent à reporter après relecture.

## Vérifié

- Le test serveur ciblé échoue avant le changement avec `Received: undefined` au lieu du nom et de l'e-mail attendus. Il passe après le changement, 1 sur 1.
- La suite serveur hors MySQL passe, 120 suites et 1 560 tests.
- La requête produite par Sequelize utilise une jointure externe avec les filtres d'activité et d'anonymisation dans la jointure et la restriction à l'étudiant dans le filtre principal.
- Les tests du site liés à Mon stage passent, 22 sur 22. La suite complète passe 394 tests sur 395. Le test Bibliothèque échoue sous le bac à sable, avec `Access is denied` et une erreur de résolution de `navigation.jsx` par esbuild, déjà observée sur B2.
- Le build de production, le lint ciblé, `git diff --check`, le contrôle de neutralité et le contrôle des données sensibles sur les fichiers suivis passent.
- Dans Chromium, le composant Déclaration a été testé avec des données fictives à 320 px et à 200 % dans les trois langues. Le lien est visible et focalisable au clavier, sa cible dépasse 44 × 44 px et le défilement horizontal reste absent. Axe-core relève zéro violation dans le composant. Le lien est masqué sans référent et dans la vue du personnel.
- Les six cas d'intégration API et le parcours Playwright restent à exécuter avec MySQL. L'accès à Docker est refusé dans cette session.

## Registre

T-16 couvre les conventions et le suivi de stage, avec le référent déjà mentionné. T-01 décrit les données du compte dont proviennent le nom et l'e-mail. Cette lecture relève de la finalité de T-16. La description de T-16 ne précise pas ces coordonnées ni leur présentation à l'étudiant concerné. T-23 couvre les remises, les reçus et le fil. Le registre reste à soumettre au coordinateur pour cette précision. [Registre des traitements](../conformite/registre-traitements.md)

## État laissé

MOB-21 B3 serveur et site prêts pour la recette et la relecture. Livraison locale sur `feat/mob-21-b3-encadrant`. Le téléphone reste à faire par Cursor.

## Reste à faire

1. Le coordinateur rejoue les suites d'intégration depuis `backend` et le parcours `frontend/tests/parcours/monStage.spec.cjs`.

   ```powershell
   node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.integration.config.js --runInBand --testTimeout=180000 conventionsStage monStage
   ```

2. Le coordinateur relit et commite le lot et cette fiche, complète la grille d'interface de la PR, puis transmet le contrat à Cursor. Il reporte l'état du lot et décide de la mise à jour du module. Le chef décide de la précision à apporter au registre si elle est soumise.
3. Le chef publie la branche et ouvre la PR après la recette.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\mob-21-b3" push -u origin feat/mob-21-b3-encadrant
gh pr create --base main --head feat/mob-21-b3-encadrant --title "MOB-21 B3 · Référent de l'école dans Mon stage" --fill
```

## Prompt de reprise

```text
Reprends MOB-21 B3 sur feat/mob-21-b3-encadrant dans travaux-planner/mob-21-b3.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception MOB-21
et la fiche docs/sessions/2026-12-22-feat-mob-21-b3-encadrant.md.
La convention et le site affichent le référent existant sans migration.
Rejoue les suites MySQL conventionsStage et monStage, puis le parcours Mon stage.
Relis et commite le lot, transmets le contrat à Cursor et reporte l'état du lot.
Fais arbitrer la précision du registre T-16 par le chef. Le chef pousse la branche et ouvre la PR.
```
