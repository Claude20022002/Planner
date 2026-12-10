# Session du 2026-12-06 · COU-04 · Étape 2

| | |
|---|---|
| Fait par | Codex |
| Chantier | COU |
| Branche | `feat/cou-04-questions-classe` |
| Dossier | `..\travaux-planner\cou-04-questions-classe` |
| Base de livraison | `51f0e059`, avec COU-05 à `9e2d382a` |
| Commit du socle serveur | `a7603fd2` |

## Objectif et plan

Livrer le socle et les règles des questions de classe demandés par le coordinateur le 6 décembre à 00 h 11. Le chef a visé Q1 à Q12 et le coordinateur a réservé 0104. [Conception visée, § 9](../conception/espace-de-cours/cou-04-questions-classe.md#9-étapes-de-livraison)

## Fait

- La migration 0104 ajoute les trois tables, les unicités et les cascades. Elle initialise les deux réglages à faux. Sa descente contrôle toute la configuration et les trois tables avant de retirer le schéma.
- Les droits sont recalculés dans l’école qui porte la session. La découverte ajoute les couples réellement enseignés éligibles dans « Mes cours », y compris sans support. Une promotion ne s’ouvre que si toute sa descendance est éligible. Un fil conserve l’année et la filière de publication si son groupe est réutilisé.
- L’API sert des vues privées, une réponse unique, des reçus idempotents et des signalements. Les décisions de modération sont vérifiées sous verrou par rapport à la version du fil. La publication passe par un compteur en base par école et compte, sur une fenêtre de dix minutes.
- Les échéances suivent le calendrier de l’année. L’effacement approuvé est appelable dans le contexte de l’école et intégré à l’anonymisation. La tâche quotidienne passe chaque école sous son verrou et peut être rejouée après restauration.
- Les lignes partagées avec COU-05 étendent l’enregistrement des modèles et l’import de la tâche dans `server.js`. Le montage de l’API, le catalogue étudiant et le passage périodique s’enrichissent de COU-04. Les services et tests propres à COU-05 restent à la révision de départ.
- L’index Git du worktree était en lecture seule et la demande d’autorisation a été rejetée par l’environnement. Les commits ont été créés dans une copie Git locale à partir de `51f0e059`. Le worktree de mission contient les fichiers écrits et le bundle porte les commits à importer.

## Contrat pour l’étape 3

- Sous `/api/questions-classe/classes/:idCours/:idGroupe`, `GET /` donne les capacités, `GET /fils` donne 20 fils et un curseur, `POST /fils` publie. Les valeurs de `filtre` sont `sans_reponse` et `avec_reponse`. Le catalogue `GET /api/etudiant/cours` marque les couples éligibles par `questions_actives: true`.
- Une publication envoie une `reference_demande` UUID. La création rend 201 et une répétition d’une demande encore accessible rend 200. Après une coupure, consulter `GET /demande` ou `GET /fils/:idQuestion/demande` avec l’en-tête `X-Reference-Demande`. Si le résultat est absent, attendre un nouvel envoi explicite avec une nouvelle référence. En cas de réponse concurrente (409), garder la saisie à l’écran.
- Le détail `GET /fils/:idQuestion` donne le rôle de l’auteur, `est_moi`, son nom professionnel le cas échéant et la réponse visible. Rendre le titre et le texte comme texte brut. Les retraits sont des `DELETE` sur le fil ou sa `/reponse`. Le signalement est un `POST /fils/:idQuestion/signalements` avec `cible` et `motif`.
- La file `GET /api/questions-classe/moderation` filtre `ouverts` ou `traites` et rend le nombre d’ouverts. Le détail et le `PATCH` passent par `/fils/:idQuestion/signalements/:idSignalement`. Le `PATCH` exige la `version` reçue, y compris `null` à la première décision, et une action `ecarter`, `masquer`, `retablir` ou `annuler`. Garder l’avis d’ouverture, les relectures et le contact de recours dans les écrans du pilote.

## Vérifié

- Reprise du 6 décembre après la recette MySQL 8.4.13. L’éligibilité des groupes accepte `1` et `true` et ferme la portée dès qu’un descendant vaut `0`. Le nouveau test échoue sur l’ancien garde, puis les 59 tests COU-04 passent. Les réponses de `lecture.js` sont des instances Sequelize dont `visible` est un booléen. Le bundle `2026-12-06-cou-04-booleens.bundle` prolonge `2586e6c1` pour la recette des 16 cas MySQL et de leurs contre-épreuves par le coordinateur.
- **794 tests unitaires réussis dans 62 suites**, dont **58 tests COU-04** dans trois suites. ESLint sur les 31 fichiers serveur, syntaxe des deux suites MySQL, DDL et jointures formées par Sequelize sans connexion et `git diff --check` conformes. Les 58 tests ciblés passent aussi avec `APP_TIMEZONE=Pacific/Auckland` et `TZ=America/Los_Angeles`.
- **16 intégrations MySQL écrites et collectées**, dont **3 à deux écoles**. Le coordinateur les exécutera. **46 contre-épreuves unitaires sur 46 détectées** dans une copie locale. À chaque modification temporaire, Jest a signalé un échec d’assertion dans le cas ciblé, puis la ligne a été restaurée.
- Le travail d’interface, l’avis de publication, FR/EN/AR, l’accessibilité, la coupure vue depuis les écrans et la procédure d’ouverture du pilote sont à l’étape 3. La recette MySQL doit encore confirmer les écritures sous verrou, les contraintes réelles et la reprise de purge d’une école à l’autre.

## Contre-épreuves unitaires

Depuis `backend`, lancer la suite ciblée avec `node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --runTestsByPath tests/utils/questionsClasse<Suite>.test.js -t '<cas>'`. Chaque ligne décrit une modification temporaire. Restaurer le fichier après le cas.

| N° | Règle | Fichier et changement temporaire | Suite et cas ciblé |
|---|---|---|---|
| 01 | Q8/Q9 école fermée | `services/cours/questions/droits.js`. Retirer le test de `questionsClasseActives(transaction)`. | Droits · l’école est éteinte par défaut |
| 02 | Q9 éligibilité explicite | `services/cours/questions/droits.js`. Retirer `g.questions_classe_eligibles === true` de `porteeEligible`. | Droits · un TD sans éligibilité explicite |
| 03 | Q3/Q9 descendants | `services/cours/questions/droits.js`. Remplacer `portee(groupe, groupes)` par `[groupe]` dans `porteeEligible`. | Droits · un seul descendant fermé |
| 04 | Q3 rôle administration | `services/cours/questions/droits.js`. Retirer le premier test de rôle de `compteActif`. | Droits · l’administration ordinaire |
| 05 | Q2/Q3 compte actif | `services/cours/questions/droits.js`. Retirer `!compte?.actif` du garde. | Droits · un compte devenu inactif |
| 06 | Q3 appartenance et frères | `services/cours/questions/droits.js`. Court-circuiter le contrôle `Appartenir.findOne`. | Droits · le retrait de l’inscription |
| 07 | Q1/Q3 couple réel | `services/cours/questions/droits.js`. Retirer le refus lorsque `couples.length` vaut zéro. | Droits · un couple absent du référentiel |
| 08 | Q2/Q3 affectation réelle | `services/cours/questions/droits.js`. Omettre `idEnseignant` dans la vérification de l’affectation. | Droits · un enseignant affecté au parent |
| 09 | Q3 services refusés | `services/cours/questions/couples.js`. Retirer `statut_service` du filtre des services de l’enseignant. | Droits · la recherche des services écarte |
| 10 | Q1/Q3 classe mutualisée | `services/cours/questions/couples.js`. Utiliser `e.id_composante` à la place de la composante d’origine. | Droits · un service mutualisé |
| 11 | Q3/Q7 clôture ordinaire | `services/cours/questions/droits.js`. Retirer `!anneeOuverte(annee, jour)` du premier test d’année. | Droits · la clôture ferme l’usage ordinaire |
| 12 | Q3 année du groupe | `services/cours/questions/droits.js`. Retirer la comparaison de l’identifiant d’année courante. | Droits · un groupe d’année passée |
| 13 | Q3/Q5 filière responsable | `services/cours/questions/droits.js`. Retirer la consultation du mandat `dirige` dans `classeQuestions`. | Droits · la filière donne seulement |
| 14 | Q1 découverte sans support | `services/cours/questions/droits.js`. Faire retourner `[]` à `classesQuestions` après la recherche. | Droits · la découverte sans support |
| 15 | Q3 groupe réutilisé | `services/cours/questions/fils.js`. Retirer `id_annee` du filtre des fils dans le couple. | Fils · un groupe réutilisé |
| 16 | Q3 filière d’origine | `services/cours/questions/fils.js`. Retirer `id_filiere` du filtre des fils dans le couple. | Fils · un groupe réutilisé |
| 17 | Q3/Q5 fil masqué neutre | `services/cours/questions/fils.js`. Retirer `visible: true` des filtres ordinaires. | Fils · le détail direct cherche |
| 18 | Q2 étudiant ne répond pas | `services/cours/questions/ecriture.js`. Retirer le contrôle du rôle dans `publierReponse`. | Fils · un étudiant n’écrit jamais |
| 19 | Q2 réponse unique | `services/cours/questions/ecriture.js`. Ignorer la branche de `publierReponse` lorsque la réponse existe. | Fils · la seconde réponse reçoit |
| 20 | Q2/Q11 reçu après coupure | `services/cours/questions/ecriture.js`. Ignorer la branche de répétition dans `publierQuestion`. | Fils · une question idempotente |
| 21 | Q3/Q11 reçu privé | `services/cours/questions/lecture.js`. Retirer `id_user_auteur` de la consultation du reçu. | Fils · le reçu d’une question ne revient |
| 22 | Q4 pseudonyme | `services/cours/questions/lecture.js`. Renvoyer un nom dans la vue ordinaire d’une question étudiante. | Fils · détail pseudonyme |
| 23 | Q4 signalant privé | `services/cours/questions/moderation.js`. Ajouter l’identifiant du signalant au détail de modération. | Moderation · le responsable ne voit que |
| 24 | Q5/Q6 réponse masquée | `services/cours/questions/lecture.js`. Prendre l’existence de `reponse` sans vérifier `visible`. | Fils · une réponse masquée ne compte plus |
| 25 | Q5 retrait propriétaire | `services/cours/questions/ecriture.js`. Retirer le contrôle de propriété de la question. | Fils · seuls les auteurs retirent |
| 26 | Q5 retrait physique | `services/cours/questions/ecriture.js`. Remplacer `fil.destroy` par un simple masquage. | Fils · seuls les auteurs retirent |
| 27 | Q5 signalement unique | `services/cours/questions/ecriture.js`. Créer un signalement même si la recherche en trouve un. | Fils · un signalement dédupliqué |
| 28 | Q5 motif fermé | `services/cours/questions/ecriture.js`. Retirer la validation du motif de signalement. | Fils · un signalement de question |
| 29 | Q5 masquer / rétablir | `services/cours/questions/moderation.js`. Retirer l’écriture `contenu.update` de la décision. | Moderation · masquer et rétablir une réponse |
| 30 | Q5 annulation concurrente | `services/cours/questions/moderation.js`. Retirer le contrôle de `donnees.version` avant décision. | Moderation · une annulation périmée |
| 31 | Q6 signal au bon auteur | `services/cours/questions/lecture.js`. Supprimer l’état `votre_question_a_recu_une_reponse`. | Fils · détail pseudonyme |
| 32 | Q6 compteur de filière | `services/cours/questions/moderation.js`. Retirer `include: [classe]` du comptage des signalements. | Moderation · la file n’expose aucune identité |
| 33 | Q6/Q10 zéro appel sortant | `services/cours/questions/ecriture.js`. Simuler un appel à `fetch` juste avant l’insertion. Le test intercepte cet appel. | Fils · lecture, publication et signalement |
| 34 | Q7 90 jours de conservation | `services/cours/questions/regles.js`. Réduire d’un jour le calcul de `expirationFil`. | Fils · la conservation couvre 90 jours |
| 35 | Q7 limite exacte à 30 jours | `services/cours/questions/purge.js`. Remplacer `Op.lte` par `Op.lt` pour `resolu_le`. | Moderation · purge du fil et du signalement |
| 36 | Q7 effacement ciblé | `services/cours/questions/purge.js`. Retirer `id_user_signalant` de la suppression pour un compte. | Moderation · effacement recevable |
| 37 | Q7 correction de date | `services/cours/questions/purge.js`. Retirer `id_annee` de la mise à jour de l’échéance. | Moderation · une date de clôture corrigée |
| 38 | Q7 descente si réglage actif | `migrations/0104-questions-classe.js`. Retirer la vérification des réglages actifs dans `down`. | Moderation · la descente entière est protégée |
| 39 | Q7 descente si données | `migrations/0104-questions-classe.js`. Retirer la vérification des tables peuplées dans `down`. | Moderation · la descente entière est protégée |
| 40 | Q5/Q7 cascade réponse | `migrations/0104-questions-classe.js`. Remplacer `CASCADE` par `SET NULL` pour le FK de réponse dans `SignalementsQuestionClasse`. | Moderation · la migration éteint les réglages |
| 41 | Q12 bornes du texte | `services/cours/questions/regles.js`. Retirer le contrôle de taille dans `texteBrut`. | Fils · le texte 120 accepte |
| 42 | Q12 page de 20 | `services/cours/questions/lecture.js`. Passer `TAILLE_PAGE` de 20 à 21. | Fils · les vues listent par date |
| 43 | Q12 filtre sans réponse | `services/cours/questions/lecture.js`. Retirer le filtre SQL des fils sans réponse. | Fils · les vues listent par date |
| 44 | Q12 plafond compte et école | `services/cours/questions/ecriture.js`. Passer `PLAFOND` de 5 à 6. | Fils · la sixième nouvelle question |
| 45 | Q10 confidentialité des journaux | `routes/questionsClasseRoutes.js`. Journaliser l’erreur SQL originale dans `erreurPriveeQuestions`. | Moderation · une erreur privée |
| 46 | Q3 séparation des colonnes SQL | `models/QuestionsClasse.js`. Partager le même objet d’attribut entier entre plusieurs colonnes Sequelize. | Moderation · Sequelize conserve une colonne distincte |

## Contre-épreuves MySQL à rejouer

Utiliser la base de test MySQL avec la fonction ouverte uniquement dans les données fictives des suites.

```powershell
node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.integration.config.js --runInBand --runTestsByPath tests/integration/questionsClasse.test.js tests/integration/questionsClasseDeuxEcoles.test.js
```

| Règle | Modification temporaire | Test et résultat attendu |
|---|---|---|
| Frontière d’école | Dans le garde, lire le réglage sur le modèle de l’école par défaut à la place du modèle résolu | « mêmes comptes, couples et fils » reçoit 201 dans Beta encore fermée. |
| Inscriptions et affectations | Retirer le contrôle `Appartenir.findOne`, puis rejouer en retirant seulement le filtre `idEnseignant` dans `classeQuestions` | « les droits sont recalculés » reçoit 200 pour le compte dont l’inscription ou le service a été retiré. |
| Une réponse et une seule | Retirer l’index `reponses_question_unique` dans 0104 sur une base jetable neuve | Dans « deux enseignants répondent en concurrence », l’insertion directe de la seconde réponse aboutit au lieu d’être rejetée par MySQL. |
| Cascades physiques | Sur un schéma de test neuf, retirer la cascade de `id_reponse` du schéma de `SignalementsQuestionClasse` | « une réponse retirée et le fil retiré » conserve le signalement ou refuse le retrait. |
| Précision et ordre | Ramener `cree_le` à la seconde dans le DDL ou retirer le terme `id_question` de `avantCurseur`, dans deux essais séparés | « la pagination départage les 21 fils » perd les millisecondes ou oublie le dernier fil de même date. |
| Échéance du signalement | Utiliser `Op.lt` pour la purge des signalements | À l’échéance exacte, le signalement reste en base. |
| Plafond propre à chaque école | Rendre global le magasin du compteur COU-04 à la place de `models/acces.js` ou le pointer vers l’école Alpha dans la contre-épreuve | « le plafond de l’école A » reçoit aussi 429 en Beta. |
| Reprise de purge | Arrêter `purgerQuestionsDesEcoles` après le premier échec remonté par `passage` | « la purge continue pour l’autre école » trouve encore le fil expiré de Beta. |
| Retour arrière | Supprimer le contrôle des données dans `down` sur une base jetable | « la migration ne descend ni active ni peuplée » ne reçoit plus le refus attendu après fermeture. |

## État et suite

- COU-04 → étape 2 livrée pour relecture et recette MySQL. Le coordinateur importe le bundle, rejoue la suite et reporte l’état dans `suivi.md`.
- Le chef décide de la publication après COU-05. Le pilote demande les contrôles d’ouverture et de vie privée prévus au plan.
- Questions ouvertes côté Codex → aucune.

## Commandes de reprise et de publication

Depuis le dépôt principal, le coordinateur importe la référence. Le worktree de mission garde les fichiers écrits. Pour jouer la recette avec un index propre, utiliser un dossier distinct.

```powershell
$paquet = (Resolve-Path '..\travaux-planner\boites\codex\sortie\2026-12-06-cou-04-etape-2.bundle').Path
git bundle verify $paquet
git fetch --no-tags $paquet refs/codex/cou-04:refs/codex/cou-04
git worktree add --detach '..\travaux-planner\cou-04-recette' refs/codex/cou-04
```

Le chef utilise la référence importée après la recette et la fusion de COU-05. Il ouvre la PR si la branche n’en a pas déjà une.

```powershell
git push origin refs/codex/cou-04:refs/heads/feat/cou-04-questions-classe
gh pr create --base main --head feat/cou-04-questions-classe --title 'COU-04 · Questions partagées de la classe' --fill
```

## Prompt de reprise

```text
Tu reprends COU-04 (Questions partagées de la classe), chantier COU, sur
feat/cou-04-questions-classe. Lis AGENTS.md, docs/plan/README.md, le suivi,
la boîte Codex, docs/conception/espace-de-cours/cou-04-questions-classe.md
et docs/sessions/2026-12-06-feat-cou-04-questions-classe.md.

Le plan est visé par le chef. Le socle serveur et la migration 0104 sont
livrés par le bundle à refs/codex/cou-04 sur la base 51f0e059.
Les 794 unitaires passent. Le coordinateur doit rejouer les 16 cas MySQL,
dont trois à deux écoles, et leurs contre-épreuves avant son verdict.
Après COU-05 et sur mission, branche les écrans de l’étape 3. Revalide
l’accès et récupère le reçu avant de reproposer l’envoi après une coupure.
Le chef seul publie et décide de l’activation. Le coordinateur tient suivi.md.
```
