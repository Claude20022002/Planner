# Session du 2026-12-23 · MOB-22 · `feat/mob-22-fiche-enseignant`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, lot serveur |
| Dossier de travail | `..\travaux-planner\mob-22-serveur` |
| Dernier commit | `e026ae6a`, refus serveur des adresses de contact piégées. |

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

### Livraison serveur de l'avenant

- `df6eca4b` contient le plan d'avenant validé. `d195f294` contient la fiche de reprise avant le code. Le coordinateur a accepté la clé stable par compte et le comportement de reprise après l'échec SQL d'un remplacement.
- 0128 et `FicheEnseignant` ajoutent `cv_cle` et `cv_depose_le`. Le dépôt, le remplacement, le retrait et l'anonymisation prennent le verrou du compte. Un premier dépôt suivi d'une annulation SQL efface l'objet sous un nouveau verrou si aucun autre dépôt n'a enregistré la clé. Après un échec SQL au remplacement, le nouveau PDF reste à la même clé et un nouvel essai met à jour la date. La date répond à la seconde, comme dans 0128.
- Les enseignants déposent et retirent leur CV via `/api/moi/fiche-enseignant/cv`. Les étudiants autorisés le téléchargent en pièce jointe via `/api/etudiant/cours/:idCours/enseignants/:idUser/cv`. Le stockage ne signe aucun lien vers ce domaine. La fiche étudiante expose `cv: true` si le CV existe, et `avatar_url` si la photo est autorisée et valide, dans la limite de 40 Ko décodés.
- Le registre T-25 couvre la fiche et le CV. Les fiches des modules MOB et PLA décrivent le lot en recette.

### Vérification de l'avenant

- 19 tests unitaires ciblés réussis, dont 12 nouveaux. Les 12 échouent au moins une fois quand on neutralise la partie qu'ils testent. Retirer la photo fait échouer les deux cas valides. Renvoyer l'avatar brut fait échouer les quatre cas qui doivent l'omettre. Changer la clé à chaque dépôt fait échouer deux cas. Sauter la validation du PDF fait échouer trois cas. Sauter le nettoyage du premier dépôt fait échouer un cas. Le code a été rétabli après chaque essai.
- La suite serveur hors MySQL passe avec 123 suites et 1 578 tests (176,86 s). ESLint passe sur les 11 fichiers JavaScript du lot. `git diff --check` et `verifier-sensible` passent sur les fichiers suivis. Les mêmes règles d'espacement et de sensibilité passent sur les trois nouveaux fichiers.
- Les suites MySQL `ficheEnseignant` et `desactivation` sont à rejouer par le coordinateur. Elles couvrent le parcours de dépôt, de remplacement, de retrait, les droits de lecture dans deux écoles et la reprise de l'anonymisation après une panne de stockage. Il rejoue aussi `down`, `up`, puis un second `up` de 0128 sur une base jetable.
- État pour le suivi du coordinateur. Lot serveur de l'avenant livré pour relecture et recette MySQL. Le coordinateur commite et transmet le contrat à Cursor. Le chef décide de la publication après la recette.

### Prompt de reprise de l'avenant

```text
Reprends le lot serveur MOB-22 sur feat/mob-22-fiche-enseignant dans
..\travaux-planner\mob-22-serveur. Lis AGENTS.md, le plan MOB-22 et cette fiche.
L'avenant CV, photo, anonymisation et T-25 est livré dans le dossier de travail.
Consulte le rapport Codex dans boites/codex/sortie pour le contrat de Cursor.
Relis et commite le lot, puis rejoue les suites MySQL ficheEnseignant et
desactivation et la recette down, up, double up de 0128 sur une base jetable.
Avant un down sur une base contenant des CV, retire leurs objets privés avec
les clés de la table. Transmets le contrat à Cursor et la recette au chef.
Le chef seul pousse, ouvre la PR et fusionne. Le coordinateur tient suivi.md.
```

## Correctif du 23 décembre, 7 h 12

`e026ae6a` : le serveur refuse les adresses de contact piégées pour un `mailto:` (même règle que le téléphone) ; le test unitaire échoue sur l'ancienne ligne 54.

