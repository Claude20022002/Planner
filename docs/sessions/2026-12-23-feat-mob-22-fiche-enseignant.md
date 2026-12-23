# Session du 2026-12-23 · MOB-22 · `feat/mob-22-fiche-enseignant`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, lot serveur |
| Dossier de travail | `..\travaux-planner\mob-22-serveur` |
| Dernier commit | `19317962`, plan visé par le chef |

## Objectif et plan

Préparer le serveur de la fiche de contact des enseignants et de l'espace de cours étudiant. Le chef a validé le plan et la migration 0128 le 22 décembre à 22 h 17. [Conception MOB-22](../conception/application/mob-22-fiche-enseignant-et-cours.md)

## Fait

- La migration 0128 crée `FicheEnseignant`, qui contient les champs de contact choisis et le choix d'afficher la photo. Le compte connecté lit et écrit sa fiche. L'anonymisation la supprime dans la transaction d'effacement.
- L'étudiant ne reçoit que les champs remplis des enseignants liés au cours dans ses groupes. Les séances publiées de l'année et les espaces de cours visibles fondent ce droit. Les routes sont dans `backend/routes/espaceCoursRoutes.js`.
- `GET /api/etudiant/cours` ajoute les cours des séances publiées et les champs `enseignants` et `prochaine_seance`. Les couples cours et groupe sont dédupliqués.
- `GET /api/etudiant/cours/:idCours/annonces` réutilise la lecture des annonces reçues. Le filtre garde les annonces de groupe qui ont un lien de destinataire et dont l'auteur enseigne ce cours au groupe ciblé. Il s'applique avant la limite de résultats.
- Le coordinateur prend en charge les commits du lot et de cette fiche. Le rapport dans la boîte Codex contient le contrat pour Cursor.

## Vérifié

- Les deux suites ciblées passent, 7 tests sur 7. Sans l'ajout des séances publiées, le test du cours sans support attend une carte et reçoit `[]`. Le test repasse après rétablissement.
- La suite serveur hors MySQL passe, 121 suites et 1 566 tests.
- ESLint ciblé et `git diff --check` passent. Trois assertions vérifient les jointures et les filtres du SQL produit par Sequelize.
- MySQL refuse la connexion à `127.0.0.1:3307`. Les deux suites d'intégration s'arrêtent dans leur préparation, avant d'exécuter leurs 20 scénarios. Le bac à sable refuse l'accès à Docker.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quel numéro attribuer à la fiche de contact, puisque T-24 désigne déjà IAG-02 ? | Réserver T-25 à MOB-22 et corriger le plan. | Au chef via le coordinateur. Le registre attend ce visa. |
| 2 | La route du Flux et son filtre de groupe conviennent-ils au téléphone ? | Utiliser le chemin ci-dessus et accepter `id_groupe` en paramètre facultatif. | Au coordinateur. |
| 3 | Comment produire la photo à 256 px et limiter le poids de la fiche ? | Décider d'un traitement d'image côté serveur avant d'exposer l'avatar. | Au chef. Le choix est conservé, la réponse étudiante omet l'avatar. |

## État laissé

Le lot serveur est prêt pour la relecture. La revue doit couvrir le registre, la photo, la descente et la réapplication de 0128, ainsi que les suites MySQL. Le coordinateur rapprochera la lecture des annonces avec B2, qui déplace aussi cette fonction dans `lecture.js` et ajoute la signature.

## Commandes pour le chef de projet

Après les commits du coordinateur, les validations restantes et la recette MySQL, depuis ce dossier de travail.

```powershell
git push -u origin feat/mob-22-fiche-enseignant
gh pr create --base main --head feat/mob-22-fiche-enseignant --title "MOB-22 : fiche de l'enseignant et espace de cours" --fill
```

## Prompt de reprise

```text
Tu reprends le lot serveur MOB-22 sur feat/mob-22-fiche-enseignant dans
..\travaux-planner\mob-22-serveur. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, le plan mob-22-fiche-enseignant-et-cours.md et cette fiche.
La migration 0128, les routes, Mes cours, le Flux et l'effacement sont préparés.
Vérifie le numéro de registre visé par le chef, la décision sur la photo et le
rapprochement de lecture.js avec MOB-21 B2. Rejoue 0128 sur MySQL 8.4.13 dans
une base jetable et lance les suites ficheEnseignant et desactivation.
Le coordinateur prend en charge les commits. Le chef seul pousse et ouvre la PR.
```

## Avenant du 23 décembre

Le coordinateur a confirmé le contrat des routes, dont C4, et le numéro T-25. Il a aussi signalé que `espaceCoursNatifDeuxEcoles` passe trois fois sur trois avec MOB-22 sur une base MySQL 8.4.13 neuve (92 s, 101 s et 154 s).

Le [plan MOB-22](../conception/application/mob-22-fiche-enseignant-et-cours.md) intègre le CV privé et la règle de la photo décidée à 0 h 52. Le stockage MinIO des supports fournit le dépôt, la lecture côté serveur et la suppression par école. La colonne `cv_cle` reprend la longueur de 500 caractères du modèle des supports. Le plan décrit l'ordre d'effacement et la reprise si l'anonymisation échoue.

État pour le suivi du coordinateur. Avenant en cours, plan rédigé sur la tête `51f3e629`, commit du plan attendu avant le code. Aucun nouveau test applicatif exécuté à cette étape. La fiche et le plan sont à commiter séparément par le coordinateur.

### Prompt de reprise de l'avenant

```text
Reprends MOB-22 sur feat/mob-22-fiche-enseignant dans
..\travaux-planner\mob-22-serveur. Lis AGENTS.md, le plan MOB-22 et cette fiche.
Pars du commit du plan d'avenant fait par le coordinateur. Vérifie sa décision
sur la reprise après un échec SQL au remplacement d'un CV, décrite au § 10.
Implémente la migration 0128, le contrat CV et photo, l'anonymisation et T-25.
Ajoute les tests du § 8 et vérifie qu'ils échouent sans les changements.
Le coordinateur rejoue l'intégration MySQL. Fais le lint ciblé, le contrôle
du diff et verifier-sensible, puis complète la fiche et dépose le contrat
vérifié pour Cursor dans la boîte de sortie. Le coordinateur commite le travail.
```
