# Session du 14 décembre 2026 · VSC-08 · `feat/vsc-08-evaluations-releves`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC · étapes serveur 2a et 2b |
| Dossier de travail | `..\travaux-planner\vsc-08-code` |
| Dernier commit | `cd091e76`, étape 2a acceptée. Commit du lot 2b par le coordinateur après relecture. |

## Objectif de la session

Livrer la migration 0119, les modèles résolus par école et le moteur de calcul pur du supérieur.

## Plan

[Conception VSC-08](../conception/vie-scolaire/vsc-08-evaluations-releves.md), visée par le chef le 14 décembre à 8 h 08. Les douze propositions du § 3 sont retenues et la migration 0119 est réservée. La lecture étudiante publiée porte sur les moyennes, les crédits et la décision du jury.

## Fait

- Migration 0119 avec les 13 tables du § 6, leurs index, les clés composites de concordance et les contrôles de cohérence des notes. La montée reprend les éléments manquants d'une exécution interrompue. La descente vérifie que les 13 tables sont vides avant de retirer une contrainte ou une table.
- Modèles et liens Sequelize dans `backend/models/evaluations/`, raccordés à `definitions.js` et au résolveur d'établissement dans `index.js`. Le fichier historique `definitions.js` reste à 766 lignes.
- Moteur dans `backend/services/evaluations/`. Les calculs conservent des fractions exactes à partir des décimaux saisis, appliquent les seuils avant arrondi et renvoient les moyennes affichables à deux décimales. Les crédits sont additionnés une fois par module avec le motif de validation.
- Relecture de 8 h 27 traitée. `backend/models/evaluations/attributs.js` porte les attributs des 13 modèles. Les colonnes de 0119 restent privées à la migration. Un test unitaire compare les tables, les colonnes et les types SQL. La suite d'intégration couvre la montée sur base neuve, sa réexécution, la descente vide, le refus avec une ligne et les deux valeurs invalides du `CHECK` sur les notes.
- 0 commit créé par Codex. Le coordinateur dispose des fichiers dans le dossier de travail indiqué.

## Vérifié

- Avant relecture, 40 tests du moteur réussis sur 40 en 0,719 s, avec deux workers au maximum et 2,94 Go de mémoire libre au lancement.
- Après relecture, syntaxe des 5 fichiers JavaScript de la correction vérifiée avec `node --check`, maximum de 266 lignes. `git diff --check` et contrôle des espaces de fin de ligne de ces fichiers réussis. Les deux suites unitaires restent à lancer. La dernière mesure a donné 0,81 Go libres pour un seuil de 1,5 Go.
- Les 6 cas de `tests/integration/evaluationsMigration.test.js` attendent l'essai du coordinateur. La recette sur deux bases doit aussi vérifier la montée sur une base existante, la reprise après interruption et la concordance des liens entre contexte, inscription, module, épreuve et publication.

## Écarts et points à confirmer

Le suivi de la branche de travail précède le visa du 14 décembre. Le coordinateur reporte l'état du lot sur sa branche après relecture.

| N° | Question | Proposition appliquée au moteur | État |
|---|---|---|---|
| 1 | Quels modules contribuent à la compensation et au contrôle du plancher ? | Calculer la moyenne de compensation sur les modules admissibles. Un module sous le plancher bloque la compensation sur ce périmètre. La moyenne affichée porte sur tous les modules. | Jeu d'exemples à faire confirmer pour la recette métier. |
| 2 | Comment appliquer le plafond du rattrapage ? | Plafonner la seconde note normalisée, puis l'utiliser comme note retenue. Une seconde tentative notée peut résoudre une première tentative absente. | Jeu d'exemples à faire confirmer pour la recette métier. |

Une épreuve facultative sans tentative de rattrapage ouverte peut être écartée si elle reste à saisir ou absente. Après ouverture d'une tentative, une absence non résolue donne un module incomplet. Un semestre incomplet conserve les crédits acquis par seuil individuel et suspend la compensation.

## État laissé

- VSC-08 → corrections de la relecture 2a livrées dans le dossier de travail. Les essais et le commit du lot attendent le coordinateur. Les étapes suivantes portent sur la maquette, l'effectif, les mandats, la saisie et le jury.

## Reste à faire, dans l'ordre

1. Le coordinateur lance les deux suites unitaires si la mémoire libre atteint 1,5 Go, puis la recette MySQL. Depuis `backend`, utiliser `npm test -- tests/unit/evaluationsCalcul.test.js tests/unit/evaluationsModeles.test.js -w 2` et `npm run test:integration -- tests/integration/evaluationsMigration.test.js`. Après relecture, il commite le lot et reporte son état dans le suivi.
2. Confirmer les exemples métier de compensation et de plafond avant le raccordement du moteur. Le lot suivant contrôle la cohérence du semestre avec l'année et la période, la borne du barème et les périmètres.
3. Poursuivre l'étape serveur selon le § 9 du plan. La recette de publication devra relire les instantanés tandis que le jury prépare une révision corrigée.

## Commandes réservées au chef de projet

Quand le chef décide de publier la branche, depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\vsc-08-code" push -u origin feat/vsc-08-evaluations-releves
gh pr create --base main --head feat/vsc-08-evaluations-releves --title "VSC-08 · Évaluations et relevés du supérieur" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-08, étape 2a, branche feat/vsc-08-evaluations-releves,
dans ..\travaux-planner\vsc-08-code. Lis AGENTS.md, le suivi, cette fiche et
docs/conception/vie-scolaire/vsc-08-evaluations-releves.md (visa bd2b59e9).
Les 13 modèles ont leurs propres attributs et la migration 0119 garde ses colonnes.
Avant correction, la suite du moteur a passé 40 tests. Comme coordinateur,
exécute les deux suites unitaires si la mémoire le permet et les 6 cas MySQL
selon les commandes de la fiche. Relis la compensation et le plafond sur les
exemples de la fiche, puis commite le lot et reporte son état dans le suivi.
Le lot suivant couvrira la maquette, l'effectif et la saisie. Publication par le chef.
```

## Essais du coordinateur (14 déc., 20 h 15)

- Unitaires : `evaluationsCalcul` et `evaluationsModeles`, 2 suites, 41 tests verts.
- MySQL 8.4.13 (conteneur de test, port 3317) : `evaluationsMigration`, 6 tests verts (montée, reprise, descente vide, descente refusée, deux contrôles CHECK).
- Non-régression du registre des modèles : `projetsFiliere`, `documentsDeuxEcoles`, `justificatifsMigration`, 4 suites, 40 tests verts.
- Étape 2a relue et prête ; étape 2b à confier.

## Reprise du 14 décembre · étape 2b

Le coordinateur a accepté l'étape 2a sur `cd091e76` et demandé le serveur 2b. La lecture de `calcul.js`, `epreuves.js` et des cas de `evaluationsCalcul.test.js` confirme la compensation sur les modules admissibles et le remplacement par la note de rattrapage plafonnée. Les modules exclus restent dans la moyenne du semestre et une seconde tentative notée peut résoudre une absence. Aucun changement du moteur.

L'étape 2b attendait le visa du chef sur la gestion des mandats, la désignation du jury et l'autorité qui ouvre ou remet la révision entière. Le § 7 et Q5 définissent les acteurs de la saisie et du jury. Les actions ci-dessus demandent une confirmation de leur portée. La question et les propositions sont dans la boîte de sortie Codex (`2026-12-14-2156-vsc-08-etape-2b-droits-question.md`). À ce stade, aucun code ni commit pour 2b. Jest a été différé avec 0,64 Gio libres. Les essais MySQL relèvent du coordinateur.

### Prompt de reprise de l'étape 2b

```text
Lis la boîte Codex, cette fiche, le plan VSC-08 visé et les décisions du 14 décembre.
Reprends feat/vsc-08-evaluations-releves dans ..\travaux-planner\vsc-08-code,
au commit cd091e76. Attends le visa des droits demandé dans la boîte de sortie.
Après visa, livre d'abord maquette, effectif, mandats, saisie et remise, avec leurs
gardes ADM-01 et un rapport. Ensuite livre jury, publication, API étudiante et
contrat API, puis le rapport final. Écris les tests prévus. Limite tes exécutions à
ESLint et, à partir de 1,5 Go libres, à Jest unitaire avec deux workers au plus.
Le coordinateur relit, lance MySQL et commite.
```

## Livraison de l'étape 2b · 15 décembre 2026

Le chef a visé les trois arbitrages le 14 décembre à 22 h 15. Le responsable pédagogique, dans sa portée, gère les mandats, ouvre et verrouille le semestre. L'enseignant ou l'intervenant remet son seul mandat. La direction désigne le jury et ses capacités de délibération et de publication.

Le serveur couvre les contextes, les maquettes, l'effectif issu des groupes et des enseignements, les mandats, les notes et les remises. Il enregistre les décisions du jury, publie les résultats dans la transaction qui bascule la publication active, et crée une nouvelle révision pour les corrections. L'étudiant lit ses seuls instantanés actifs. Le routeur utilise les droits ADM-01, l'authentification, la protection CSRF et des réponses privées. Le [contrat API](../api/evaluations.md) et l'annexe ADM-01 donnent droit et portée de chaque route.

La maquette est envoyée complète avec les cours à exclure de la compensation. Le rattrapage s'ouvre par l'écriture de la tentative 2. Les remises et décisions s'appuient sur les actes d'historique de la révision. Une correction copie les notes de travail, puis exige une nouvelle remise et une nouvelle délibération. Les choix de contrat à relire sont aussi consignés dans les deux rapports de boîte. Le relevé DOC est prévu à l'étape 3.

ESLint et la syntaxe de 25 fichiers JavaScript sont vérifiés. `git diff --check` passe. Les 7 nouveaux cas unitaires et les 5 scénarios MySQL sont écrits. La dernière mesure avant Jest a donné 0,64 Gio libres pour le seuil de 1,5 Go. Aucun de ces nouveaux tests n'a été exécuté. Le coordinateur lance aussi le test de la matrice ADM-01. Le dossier reste sur `cd091e76` avec les fichiers du lot à relire et à commiter par le coordinateur.

### Reprise par le coordinateur

```text
Relis les deux rapports VSC-08 2b dans boites/codex/sortie, puis cette fiche,
la conception visée et docs/api/evaluations.md. Dossier vsc-08-code,
branche feat/vsc-08-evaluations-releves, commit de départ cd091e76.
Vérifie la maquette et les inscriptions, les mandats et remises, les droits
visés le 14 décembre à 22 h 15, puis le jury et les instantanés publiés.
Lance les unitaires VSC-08 et la matrice avec deux workers au plus quand
1,5 Go est libre. Exécute les trois nouvelles suites MySQL et relis leurs
assertions de périmètre et d'atomicité avant de commiter et de reporter le suivi.
Le chef publie la branche et ouvre la PR après relecture et recette.
```

Depuis `backend` pour la recette du coordinateur.

```powershell
$env:NODE_OPTIONS = "--experimental-vm-modules"
npx --no-install jest tests/unit/evaluationsCalcul.test.js tests/unit/evaluationsModeles.test.js tests/unit/evaluationsSaisie.test.js tests/unit/evaluationsPublication.test.js tests/habilitations/matrice.test.js -w 2
npm run test:integration -- tests/integration/evaluationsSaisie.test.js tests/integration/evaluationsPublication.test.js tests/integration/evaluationsDeuxEcoles.test.js
```

## Essais du coordinateur (15 déc., matin) : étape 2b acceptée

- Unitaires VSC-08 et matrice ADM-01 : **64 sur 64** (`--runInBand`, mémoire juste).
- MySQL (`evaluations*`, base jetable 8.4.13) : **11 sur 11** après un correctif de l'aide aux essais. Au premier passage, 4 cas échouaient : `preparerSaisie` créait ses comptes en parallèle, et `createUser` relit son compteur après un `await`, si bien que deux étudiants recevaient le même `numero_etudiant` (unique). Les comptes sont maintenant créés l'un après l'autre (`tests/integration/helpers/evaluations.js`) ; le code du serveur n'a pas changé.
- Non-régression des droits (`accessControl`, `habilitations`) : **49 sur 49**, avec un délai de 180 s par crochet (la remise à zéro de la base dépassait 30 s faute de mémoire sur le poste, sans échec d'assertion).
- Relecture : droits conformes au visa du 14 déc., 22 h 15 ; l'étudiant ne lit que ses instantanés publiés (moyennes par module, moyenne du semestre, crédits, décision ; ni note d'épreuve ni rang) ; réponses `private, no-store` et journal masqué pour `/api/evaluations`.
- Reste : l'étape 3 (relevé DOC, écrans), à confier après la PR de 2a et 2b.
