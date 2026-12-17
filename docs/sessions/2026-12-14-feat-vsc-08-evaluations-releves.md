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

## Reprise du 15 décembre · étape 3a, contrat du jury

Mission lue sur feat/vsc-08-evaluations-releves au départ ec61991d. Le contrôle de Q1 a montré que la route de délibération renvoie des moyennes arrondies sans indicateur de proximité. La question sur la marge et sur le contrat du jury est déposée dans la boîte de sortie. Aucun code ni essai pour 3a à ce stade.

### Prompt de reprise de l’étape 3a

Reprends VSC-08 dans le dossier de travail vsc-08-code. Lis la boîte Codex, la mission du 15 décembre à 10 h 02, la réponse sur Q1, la conception et docs/api/evaluations.md. Après arbitrage, livre les écrans web et les essais demandés, puis dépose le rapport 3a. Attends la relecture du coordinateur pour le relevé DOC-01.


## Livraison du 15 décembre · étape 3a à relire

Le coordinateur a répondu à Q1 à 10 h 10. La lecture du jury donne une alerte basée sur les fractions exactes selon une marge inclusive de 0,25 sur 20, ajustée à l’échelle. Les écrans Maquette, Gestion, Saisie, Jury et Mes résultats sont dans le dossier de travail au départ de ec61991d. Le nouveau parcours et les suites d’essais sont joints au lot. Les 165 clés arabes sont listées dans le rapport de la boîte de sortie.

ESLint ciblé donne zéro erreur et un avertissement de longueur pour App.jsx. Onze assertions du calcul exact réussissent et huit fichiers passent le contrôle de syntaxe. Les suites complètes attendent une machine disposant du minimum de 1,5 Go libres, ainsi que la recette MySQL et Playwright du coordinateur.

### Prompt de reprise après 3a

Reprends feat/vsc-08-evaluations-releves dans le dossier vsc-08-code. Lis la boîte Codex, le rapport 3a, l’arbitrage Q1 du 15 décembre et docs/api/evaluations.md. Relis les cinq écrans, l’alerte du jury, les données fictives et le parcours jusqu’à la lecture étudiante. Lance les suites et la recette MySQL et Playwright selon les conditions de la mission. Attends le retour du coordinateur sur 3a avant de commencer le relevé DOC-01. Pour 3b, relis Q12 du plan et contacte le coordinateur si le schéma ou la configuration du sceau doit changer. Les commandes de publication restent celles de cette fiche.

## Relecture du 15 décembre · recherche nominative à viser

Le coordinateur rapporte 72 tests serveur et matrice réussis, 340 tests du site réussis et un lint ciblé sans erreur. Il demande de sélectionner les correcteurs et les membres du jury par leur nom. La nouvelle route donnerait accès aux noms de candidats qui ne figurent pas encore dans les mandats ou le jury. Une demande de visa du chef est déposée dans la boîte de sortie en application de la règle de sécurité d’AGENTS.md, précisée dans le § 10 d’organisation.md. Aucun code de la retouche écrit.

### Prompt de reprise de la retouche 3a

Lis la boîte Codex, la consigne de 10 h 45, le visa du chef et le rapport 3a dans le dossier vsc-08-code. Reprends la sélection des correcteurs et des membres du jury par nom après le visa. Applique le guide securite-droits et les références de code moderne prévues par le dépôt. Documente la route dans le contrat des évaluations et l’annexe ADM-01, ajoute les cas de droits et d’isolation, puis adapte le parcours Playwright. Dépose le rapport et attends la relecture avant le raccordement du relevé DOC-01.

## Retouche nominative de 3a · livrée après le visa de 10 h 48

Le chef a visé la recherche de candidats et les libellés dans la délibération, les mandats du correcteur et les anomalies d’effectif (`830b8bb0`). Les 28 fichiers sont appliqués. La recherche s’appuie sur les droits ADM-01 du contexte, filtre l’école et la portée avant pagination et masque le texte des journaux. Les formulaires choisissent les personnes par leur nom. La vérification des deux modes de journalisation, ESLint ciblé, 20 contrôles de syntaxe et la comparaison des dictionnaires ont réussi. La recette MySQL et Playwright attend le coordinateur. Les 169 clés arabes comprennent 8 nouvelles clés provisoires détaillées dans le rapport de retouche.

### Prompt de reprise après la retouche nominative

Reprends `feat/vsc-08-evaluations-releves` dans `vsc-08-code`. Lis le rapport de la retouche, le visa du chef du 15 décembre à 10 h 48, le contrat des évaluations et l’annexe ADM-01. Lance la recette MySQL, dont `evaluationsSaisie`, `evaluationsPublication` et `evaluationsDeuxEcoles`, et le parcours Playwright `evaluations.spec.cjs`. Vérifie le masquage de la recherche, les rôles et portées des candidats et la lecture étudiante. Relis et commite la retouche avec le lot 3a. Attends le feu vert du coordinateur avant le relevé DOC-01.

## Correctifs de recette du 15 décembre · étape 3a

Le choix du groupe d’un mandat lit les rattachements des enseignements du contexte depuis la liste des mandats, sous `notes.mandats.gerer`. Le site filtre les épreuves par groupe. Les décimaux sont localisés sans zéros superflus et les moyennes conservent deux décimales. Le parcours contrôle chaque sélection et borne les actions à 10 s sur un total de 120 s.

ESLint ciblé sans erreur ni avertissement, onze vérifications de syntaxe réussies et contrôle en mémoire des groupes mutualisés réussi. Les trois routes de référentiel n’exigent pas l’ancien rôle `admin` d’après leurs gardes et contrôleurs. Les essais intégrés couvrent cette lecture, la sous-section mutualisée et le filtrage de portée. Les deux tests de décimaux et la recette MySQL et Playwright restent à exécuter.

### Prompt de reprise après les correctifs de recette 3a

Reprends `feat/vsc-08-evaluations-releves` dans `vsc-08-code`. Lis la boîte, la relecture de 11 h 23 et le rapport des correctifs. Relance `evaluationsSaisie` dans la recette MySQL, les deux essais de `frontend/src/components/evaluations/nombres.test.js` et le parcours `evaluations.spec.cjs`. Vérifie l’affectation des deux mandats et la lecture de « 10,00 » en français. Après recette, le coordinateur relit et commite le lot 3a. L’étape 3b attend sa consigne.

## Recette du coordinateur, étape 3a (15 déc., vers 11 h 50) : acceptée

- Deux retouches demandées à Codex : choix du correcteur et du membre du jury par leur nom (route `candidats`, visa du chef de 10 h 48) ; groupes mandatables tirés du contexte (`groupes_mandatables`) et nombres affichés selon la langue.
- Unitaires du serveur, matrice et journal : **74 sur 74**. `test:unit` du site : **342 sur 342**. ESLint : aucune erreur.
- MySQL : `evaluations*`, `accessControl` et `habilitations` **62 sur 62** sur la première retouche, puis `evaluations*` **15 sur 15** sur la seconde.
- Parcours Playwright `evaluations.spec.cjs` (scolarité, correcteur, jury, étudiant, axe-core, 200 %) : **vert en 1,7 min**, sur base jetable et sans solveur (`PARCOURS_SOLVEUR_URL`). Correctif du coordinateur dans le seul parcours : `getByLabel('Groupe')` et `getByLabel('Épreuve')` sans `exact`, car un champ obligatoire de MUI porte « Groupe * ».
- Reste : 3b, le relevé raccordé à DOC-01 ; 169 libellés arabes à fournir par le chef.

## Livraison du 15 décembre · étape 3b à recetter

VSC-08 3a a été acceptée par le coordinateur au commit 16dd3fed, avec 74 tests serveur, 342 tests du site, la recette MySQL et le parcours Playwright verts. L’étape 3b reprend le JSON scellé de DOC-01, la liaison idempotente RelevesEvaluation de 0119 et les champs de révocation de DOC-02. La délivrance privée et la republication utilisent le même verrou de contexte. Le dossier contient les 28 fichiers du lot après autorisation directe de la copie.

ESLint ciblé et les contrôles de syntaxe passent. Huit assertions vérifient le papier et le filtre public. Un contrôle avec des modèles simulés vérifie les droits, le rejeu, la révocation et le rejet de l’ancienne publication. Le test Jest, la recette MySQL des documents et des évaluations ainsi que Playwright avec axe-core restent à lancer.

### Prompt de reprise après la livraison 3b

Reprends la branche feat/vsc-08-evaluations-releves dans vsc-08-code au départ de 16dd3fed. Lis la boîte Codex, le rapport 3b, les contrats DOC et VSC et le plan VSC-08 § 4.3 et Q12. Lance la recette MySQL des documents et des évaluations, dont evaluationsPublication et evaluationsDeuxEcoles, puis evaluations.spec.cjs. Vérifie la délivrance par la scolarité, la confidentialité de la vérification, le rejeu et la révocation atomique lors de la republication. Relis et commite le lot selon la mission. La publication reste au chef.

### Recette du coordinateur (15 déc., 23 h 14)

- Relecture contre le plan visé (`bd2b59e9`) : le droit `notes.releve.delivrer` (scolarité) figure au § 7 ; le raccordement suit le § 4.3 et Q12 (verrou du contexte partagé avec la republication, rejeu par résultat et modèle, révocation dans la transaction, vérification publique sans lignes, notes ni décision). Pas de migration ni de changement du sceau.
- Unitaires : `relevesAcademiquesRendu` 2/2, suites des évaluations et matrice 74/74, `tests/utils/documents` 16/16.
- MySQL 8.4.13 (conteneur jetable, port 3318) : `evaluationsPublication`, `evaluationsDeuxEcoles`, `documentsDeuxEcoles` **33/33** ; `documentsDemandes`, `evaluationsSaisie` **25/25**.
- Parcours Playwright `evaluations.spec.cjs` jusqu'à la délivrance du relevé : **vert en 1,6 min**, premier essai (archive non configurée sur la base jetable, comme prévu).
- Étape 3b acceptée. Reste : étape 4 (application), 181 libellés arabes provisoires (169 + 12), visa de 0119 à la fusion.
