# Session du 1er janvier 2027 · COU-21 · `feat/cou-21-serveur`

| | |
|---|---|
| Agent | Codex |
| Chantier | COU |
| Dossier | `..\travaux-planner\cou-21-serveur` |
| Dernier commit | celui de cette fiche |

## Plan

Le chef a validé le lot serveur et le contrat multipart au § 4 le 1er janvier. [Plan COU-21](../conception/espace-de-cours/cou-21-depot-support-simple.md)

## Fait

- Les dépôts de classe et de section contrôlent la cible, puis `visible`, puis le formulaire. Les chemins Bibliothèque interne et StudyLib passent la visibilité à la création du support. Le formulaire reste `file` et `title`.
- Les liens acceptent un booléen JSON `visible`. Une valeur invalide donne 400 avant de créer une section ou un lien. Un champ absent laisse le lien visible.
- Le contrat API décrit les deux modes et le refus des valeurs répétées. Les tests vérifient la visibilité à l'insertion, l'accès étudiant, les droits hors classe et hors école, les anciennes requêtes et l'absence d'écriture en cas de refus.

## Skills appliqués

- `unslop` guide les messages de refus, la documentation d'API et les commentaires.
- `securite-droits` guide le contrôle de la cible avant le réglage et le contrôle étudiant sur les listes et les deux routes d'ouverture. Les fichiers passent par les mécanismes de lecture et de stockage du chemin choisi.
- `equipe` délimite les fichiers du lot. La mise à jour de la ligne du module revient au coordinateur.
- `relecture-branche` guide la comparaison des fichiers et du contrat avec le départ validé.
- `fin-de-session` fixe les résultats et le prompt de reprise dans cette fiche.

## Vérifié

- Jest avec le filtre « Validation de la visibilité sans base ». 3 tests réussis. En forçant le dépôt à rendre `true`, 1 test échoue et 2 passent. La règle rétablie, les 3 tests passent.
- ESLint et `node --check` passent sur les 6 fichiers JavaScript touchés. `git diff --check`, `verifier-neutre` et `verifier-sensible` sur les fichiers suivis passent.
- MySQL 8.4, lancé par la coordination : 6 suites de l'espace de cours, 63 tests verts. Sans la visibilité dans le chemin natif, 2 tests échouent.
- Premier passage de la CI (#775) : 3 tests de `tests/utils/poidsSupport.test.js` en échec. Ils appellent le dépôt StudyLib sans passer par la route, donc sans `depotCours`. Corrigé : sans réglage, le support est visible, comme avant ce lot. 43 tests du fichier verts. La suite avec base reste à la CI.

## Écart, tranché par la coordination

Un corps JSON ou URL-encodé envoyé à une route de dépôt est lu par `backend/app.js` avant le routeur, comme avant ce lot. Il finit en 400. Le lot reste borné au formulaire du contrat.

## État laissé et reprise

COU-21, lot serveur relu et testé par la coordination, commité en local. Le lot Téléphone peut partir.

```powershell
# Dans backend, sur la base de test réservée à l'intégration.
npm run test:integration -- --runInBand --runTestsByPath tests/integration/espaceCoursVisibilite.test.js tests/integration/espaceCoursNatifDeuxEcoles.test.js tests/integration/espaceCoursContrat.test.js tests/integration/espaceCoursNatif.test.js tests/integration/espaceCoursHistorique.test.js
```

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\cou-21-serveur" push -u origin feat/cou-21-serveur
gh pr create --draft --base main --head feat/cou-21-serveur --title "COU-21 : un support de cours peut naître en brouillon, serveur" --fill
```

## Prompt de reprise

```text
Reprends COU-21, lot Serveur, dans ..\travaux-planner\cou-21-serveur sur feat/cou-21-serveur.
Lis AGENTS.md, le plan docs/conception/espace-de-cours/cou-21-depot-support-simple.md,
la fiche de mission d'équipe dans le dossier de coordination et cette fiche de session.
Le serveur est écrit, relu et testé. Restent l'envoi, la CI, la fusion, puis les lots Téléphone et Site.
Le chef garde les commandes de publication et de fusion. N'écris que dans le périmètre du lot.
```
