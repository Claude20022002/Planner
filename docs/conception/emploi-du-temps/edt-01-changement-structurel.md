# EDT-01 · Refus d'un changement structurel

| | |
|---|---|
| Module | [Planification](../../plan/modules/EDT-emploi-du-temps.md), chantier ouvert le 5 décembre 2026 d'après la mission |
| Branche | `feat/edt-01-changement-structurel` |
| Rédigé par | Codex, le 5 décembre 2026 |
| Validé | **par le chef, le 5 déc. 2026 à 18 h 45** (outil de questions), avec les cinq propositions du § 4 ; code après la fusion de #375 |

## 1. Critère de fin

Après une génération qui a écrit une séance pour un groupe, modifier la structure de ce groupe renvoie un refus qui explique la règle et indique quoi faire. Un test d'intégration lance la génération, tente le changement et vérifie que les données sont intactes. La proposition ci-dessous étend la même règle aux volumes et aux écritures qui modifient les liens utilisés par les séances.

## 2. Écritures existantes

| Route ou service | Ce qu'il écrit |
|---|---|
| [`/api/groupes`](../../../backend/routes/groupeRoutes.js) | `POST` crée un groupe, y compris à l'import du site. `PUT /:id` modifie le nom, le type, le parent, l'effectif, le niveau, la filière ou l'année. `DELETE /:id` vérifie les sous-groupes, les étudiants et les séances dont le groupe est la référence directe. [Contrôleur](../../../backend/controllers/groupeController.js#L65) |
| [`/api/enseignements`](../../../backend/routes/enseignementRoutes.js) | `PUT /:id` écrit `heures_prevues`, `id_periode`, `libelle` ou remplace les liens `EnseignementGroupe`. `DELETE /:id` compte les séances. `POST /generer` ajoute les enseignements manquants depuis la maquette. `POST /fusionner` et `POST /:id/scinder` changent les groupes et peuvent réattribuer des séances existantes. [Contrôleur](../../../backend/controllers/enseignementController.js#L124), [service](../../../backend/services/planning/enseignements.js#L153) |
| [`/api/cours`](../../../backend/routes/coursRoutes.js) et [`/api/composantes`](../../../backend/routes/composanteRoutes.js) | Le `POST` du cours crée une composante initiale avec `volume_horaire`. Le `PUT` du cours ne propage pas ce champ à la composante. Le `PUT` de la composante modifie `volume_heures` et les paramètres lus par le solveur. Son volume initialise `heures_prevues`. Le `DELETE` de la composante vérifie les séances liées à ses enseignements. Supprimer un cours peut effacer les composantes et enseignements en cascade. [Cours](../../../backend/controllers/coursController.js#L86), [composantes](../../../backend/controllers/composanteController.js#L73), [associations](../../../backend/models/definitions.js#L410) |

Une affectation générée porte le premier groupe direct de l'enseignement. Le calcul et la publication utilisent aussi les groupes mutualisés et les sous-groupes. Un contrôle limité à `Affectation.id_groupe` manquerait donc certains groupes. [Construction du problème](../../../backend/services/generation/timefold/probleme.js#L116), [publication](../../../backend/services/calendrier/versionPubliee.js#L65)

## 3. Ce que prouve la base

- `GenerationSession` suit le calcul. La configuration porte la période et les filières sélectionnées. Une session `completed` ou un `PlanningSnapshot` peut exister avec zéro séance créée. Une session échouée ne suffit pas à conclure que zéro séance existe. Le déploiement écrit les séances avant la dernière mise à jour de la session. [Calcul](../../../backend/services/generation/timefold/generation.js#L106), [déploiement](../../../backend/services/generation/timefold/deploiement.js#L140)
- La preuve proposée est une ligne `Affectation` avec `is_generated = true`. Le déploiement écrit `statut = planifie`, `id_snapshot` et, s'il a reçu une session, `id_generation_session`. `EnvoiEdt.seances` conserve les lignes diffusées par classe et par mois. La publication est indépendante du statut de l'affectation et de `PlanningSnapshot.is_active`. [Modèle](../../../backend/models/Affectation.js#L70), [publication mensuelle](../../../backend/services/calendrier/versionPubliee.js#L5)
- « Arrêter le calcul » déploie la meilleure solution connue. « Versions » réactive un résultat et peut remettre des séances annulées à `planifie`. Une relance peut remplacer des séances du même enseignement. Ces commandes gardent la structure des enseignements. L'administration dispose d'une suppression par séance, avec des effets sur les conflits et les notifications. Il n'existe pas de retrait global d'une génération dans ces routes. [Routes](../../../backend/routes/generationAutomatiqueRoutes.js#L22), [versions](../../../backend/services/generation/SnapshotService.js#L21), [suppression](../../../backend/controllers/affectationController.js#L176)

## 4. Questions à trancher avant le code

| N° | Question | Proposition à valider |
|---|---|---|
| 1 | Quels champs et opérations bloquer ? | Appliquer le tableau du § 5. Limiter le lot aux groupes, aux enseignements et aux dépendances directes de la maquette. Laisser les calendriers, grilles et règles du moteur à leurs fonctions et aux paramètres datés d'EDT-05. |
| 2 | Quelles séances comptent et à quelle échelle ? | Compter les affectations générées liées aux ressources touchées, y compris les séances passées, annulées ou à reprogrammer. Une version annulée peut être réactivée. Une génération vide, une séance saisie à la main seule ou une génération d'une filière sans lien ne déclenche pas EDT-01. Garder les refus existants qui protègent ces séances manuelles. |
| 3 | Que faire d'un changement demandé après génération ? | Préparer la nouvelle structure pour une période à venir dans des groupes, enseignements ou composantes distincts selon le cas. Pour un changement ponctuel, faire corriger les séances concernées dans Affectations par l'administration. Si une correction structurelle doit s'appliquer à la période en cours, ouvrir un lot distinct pour un retrait sûr du brouillon ou pour les versions datées. |
| 4 | Peut-on suspendre brièvement ces écritures pendant le calcul ? | Sérialiser les écritures visées et la génération dans la même école. Pendant le calcul, répondre avec une invitation à réessayer après la fin, y compris pour une autre filière de l'école. Les autres écoles continuent à écrire. |
| 5 | Quel contrat d'erreur afficher ? | Renvoyer HTTP 409 avec les deux codes et les textes du § 5. Traduire dans les formulaires existants. Utiliser la forme d'EDT-03 si elle est disponible à l'intégration. Garder une réponse française lisible pour les clients qui utilisent encore `message` ou `error`. |

## 5. Solution proposée

| Objet | Changements à vérifier |
|---|---|
| Groupe | Changement de type, parent, effectif, niveau, année d'études, filière ou année scolaire. Contrôler l'ancien et le nouveau rattachement, les groupes mutualisés et les liens d'ascendance affectés. Contrôler aussi la création d'un enfant sous un parent concerné et la suppression d'un groupe lié. Le nom seul reste modifiable. |
| Enseignement | Changement de volume, de période ou de groupes, fusion, découpage et suppression. Vérifier tous les enseignements participants et les groupes d'origine et de destination. Laisser le libellé seul et la génération d'enseignements manquants qui ajoute de nouvelles lignes sans modifier une ligne protégée. |
| Maquette | Vérifier les changements de volume et de paramètres de planification d'une composante liée, ainsi que sa suppression et celle de son cours. Pour les mutualisations, inclure `EnseignementGroupe.id_composante_origine`. Les cours et composantes nouveaux et le champ historique `Cours.volume_horaire` seul restent modifiables. |

Comparer les valeurs validées aux valeurs enregistrées avant d'écrire. Un renvoi à l'identique des identifiants de groupe conserve les liens existants et leurs composantes d'origine. Chercher les affectations dans la base de l'école, par `id_enseignement` ou `id_groupe`, avec les associations ci-dessus. Faire le contrôle et les écritures dans la même transaction. Garder les vérifications de rôle et de filière en amont, sans divulguer une séance d'une filière que l'auteur ne peut pas consulter.

Pour la course avec la génération, reprendre le principe du [verrou MySQL nommé par base](../../../backend/services/premierAdmin.js#L53). La génération l'acquiert avant de créer la session et de lire la structure. Elle le libère après le déploiement ou l'échec. Chaque écriture visée l'acquiert avant sa transaction et le libère après validation ou annulation de la transaction. Utiliser une connexion porteuse pour le verrou et libérer celle-ci même en cas d'erreur. La transaction métier d'écriture ne reste pas ouverte pendant le calcul.

```mermaid
flowchart TD
    A[Écriture autorisée] --> B{Verrou de l'école disponible}
    B -->|Non| C[409 planning_en_cours]
    B -->|Oui| D{Séance générée liée au changement}
    D -->|Oui| E[409 structure_deja_planifiee]
    D -->|Non| F[Écriture dans la transaction]
```

| Code | Règle FR / EN | Cible | Solution FR / EN |
|---|---|---|---|
| `structure_deja_planifiee` | Des séances ont déjà été générées pour cette structure. / Lessons have already been generated for this structure. | Groupe, enseignement ou composante de la demande | Préparez le changement pour une période à venir. Pour corriger une séance, demandez à l'administration d'ouvrir Affectations. / Prepare the change for a future term. To adjust an individual lesson, ask an administrator to open Scheduled Lessons. |
| `planning_en_cours` | Le planning est en cours de mise à jour. / The timetable is being updated. | Établissement de la demande | Attendez la fin de la mise à jour, puis réessayez. / Wait for the update to finish, then try again. |

Le corps conserve le format commun `{ message, code }`. Les écrans traduisent le code en français et en anglais, avec la clé arabe selon la couverture du catalogue existant. L'administration consulte les séances depuis l'écran existant. Un responsable de filière reçoit la solution, sans lien vers un écran réservé à l'administration. [Format API](../../../backend/utils/erreurs.js)

## 6. Données, études et contextes

Aucune migration prévue. Le lot lit les lignes et les liens déjà en base, conserve les séances et leur publication, et ne modifie aucun droit. Il ne reconstitue pas une affectation historiquement supprimée. L'administration garde la publication mensuelle et ses ajustements ponctuels. Les paramètres datés d'EDT-05, les services enseignants, les créneaux, les imports de séances, la saisie manuelle et le rattachement administratif d'anciennes années restent dans leurs fonctions.

Le [registre des études](../../etude-marche/14-reprendre-et-depasser.md) relie M2 à EP-4, repris ici pour le refus et son action, et M18 aux groupes emboîtés de l'enseignement supérieur. La règle s'appuie sur les relations entre groupes et enseignements, quel que soit leur nom. N1 (EP-19) s'applique si les écrans existants changent de poids. D-07 reste la référence pour une modification à date d'effet. [Décisions](../../plan/decisions.md)

| Contexte EP-18 | Usage |
|---|---|
| A. Élève sans appareil | L'administration reçoit le refus sur son poste. L'élève conserve l'emploi du temps déjà publié. |
| B. Connexion lente ou coupée | La réponse utilise la requête d'enregistrement existante. En cas de coupure, l'administration conserve le formulaire ouvert et réessaie après reconnexion. Mesurer le poids transféré avant et après si le formulaire change. |
| C1 et C2. Salle équipée ou sans matériel | L'établissement continue d'utiliser son emploi du temps affiché ou imprimé. L'administration saisit les corrections depuis un poste connecté. |

## 7. Vérification et livraison

- Étendre les [tests de génération](../../../backend/tests/integration/generation.test.js) avec le faux solveur existant. Générer au moins une séance, tenter de changer l'effectif, vérifier le 409, le code, l'action proposée et l'effectif inchangé. Couvrir ensuite le groupe mutualisé non référencé directement, l'ancien et le nouveau parent, le changement de volume et une fusion ou scission refusée sans écriture partielle.
- Vérifier les cas sans affectation générée, une autre filière sans lien, un nom ou libellé modifié seul, une génération partielle, une séance publiée et une séance annulée réactivable. Vérifier qu'un changement concurrent attend ou reçoit le refus prévu, puis peut être réessayé après un échec du calcul. Tester les droits existants d'un responsable de filière.
- Après visa, écrire le contrôle dans `backend/services/planning/`, le brancher aux contrôleurs des routes retenues, à `enseignements.js` et à la génération. Adapter les formulaires et traductions du référentiel. Ajouter les tests dans les suites de génération et de maquette. Faire relire la branche avant code si le moteur de référence a changé. Documenter le comportement livré dans le fichier du module.
- Le retour arrière de l'application retire le refus sans conversion de données.
