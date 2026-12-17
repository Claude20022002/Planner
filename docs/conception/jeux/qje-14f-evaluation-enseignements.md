# QJE-14f · Questionnaires d’évaluation des enseignements — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · avenant de [QJE-14](qje-14-studio-forms.md), rattaché à sa conception |
| Branche | `doc/qje-14-evaluation-enseignements` · base `f835a3d8` |
| Rédigé par | Codex, le 17 décembre 2026 |
| Migration | 0123, réaffectée à QJE-14f le 17 décembre (`52c42167`) |
| **Validé** | Claude20022002, le 17 décembre 2026 vers 22 h 15, **avec trois réponses qui modifient le plan** (section « Visa du chef » ci-dessous) ; les autres propositions du § 3 retenues telles quelles |

## Visa du chef (17 déc., vers 22 h 15)

**Cette section prime** sur le reste du plan partout où il la contredit.

1. **Texte libre : l’enseignant lit les commentaires mot pour mot** (remplace la proposition de la question 6 et le § 4.3, « Texte et modération »). La question libre reste facultative et bornée. Après la clôture, **la scolarité désignée relit chaque commentaire et masque** ceux qui sont injurieux, qui nomment ou qui permettent de reconnaître une personne ; un commentaire masqué n’est publié nulle part et il est purgé. Les commentaires gardés sont publiés avec la synthèse, **à partir de cinq réponses à la campagne**, à l’enseignant visé, à la scolarité et à la direction. Pour limiter la ré-identification : chaque commentaire est rangé **à part des autres réponses du même étudiant** (aucun lien entre eux, ni dans l’écran, ni dans les données), présenté **dans un ordre aléatoire, sans date ni heure**. L’export reste limité aux agrégats (question 5) : **les commentaires ne sont pas exportés**. La mention avant la première question le dit : « Vos commentaires seront lus tels quels par l’enseignant concerné, après relecture par la scolarité. » Le juriste examine ce point avant l’activation (question 7).
2. **Conservation : 12 mois après la clôture** pour la synthèse et les commentaires publiés (remplace les 90 jours du § 7), comme les autres questionnaires de QJE-14. Les réponses brutes, la cohorte et les participations sont purgées comme le prévoit le § 7, une fois la synthèse et la relecture faites.
3. **Ordre complet** : QJE-14a, 14b, 14c, puis 14d et 14e, puis 14f (§ 9, tel que proposé).
4. Questions 1 à 5 et 7 à 10 : **propositions retenues telles quelles**.

## 1. Objet et critère de « terminé »

Le 17 décembre vers 21 h 10, le chef a remplacé le retour par séance par une évaluation d’une matière ou d’un module, portant sur un enseignant ou sur l’école. La scolarité crée les questionnaires pour toute matière, tout enseignant ou l’école. L’enseignant crée les siens pour ses matières et ses classes. L’enseignant consulte les résultats qui le concernent, y compris ceux d’une campagne créée par la scolarité. La scolarité et la direction voient tous les résultats de l’école. Les résultats sont anonymes, statistiques et accessibles à partir de cinq réponses. Le formulaire accepte du texte libre dès la première version. Décision du chef dans `52c42167`, `docs/plan/decisions.md` sur `doc/coordination-2026-12-14-soir`.

La recette suit une campagne sur un enseignant, créée par la scolarité dans le Studio, de la sélection d’une matière et de ses classes jusqu’à la lecture des résultats sur le web et sur mobile. Seuls les étudiants éligibles peuvent répondre, une fois chacun. À la clôture, une campagne à quatre réponses reste sans synthèse. À cinq, des statistiques publiables apparaissent après les contrôles du § 4.3. Un collègue hors cible ne peut pas lire ces résultats. Une deuxième campagne couvre la cible école, une troisième la création par l’enseignant pour ses propres classes. Le sondage éclair COU-01 garde son usage dans la classe.

## 2. Ce qui existe

Les références de code ci-dessous correspondent à `f835a3d8`. Les migrations 0084, 0085 et 0086 sont réservées et absentes de cette base. 0122 y est livrée.

| Point | Existant et conséquence pour l’avenant |
|---|---|
| Banque et éditeur | La migration 0044 crée la banque de questionnaires du Studio. L’éditeur actuel propose la gestion des questions, des réglages et des passations. QJE-14a apporte nature, sections, sauts et copie figée (0084). QJE-14b apporte l’éditeur sur une page et l’aperçu. 14f reprend cet éditeur et rend l’anonymat obligatoire pour cette finalité. [0044](../../../backend/migrations/0044-studio-quiz.js), [EditeurQuiz.jsx:22](../../../frontend/src/pages/studio/EditeurQuiz.jsx#L22), [QJE-14, § 4 à 6](qje-14-studio-forms.md#4-solution). |
| Passations et réponses | Le Studio vérifie la classe parmi celles de l’enseignant à l’ouverture. La passation actuelle garde un seul groupe facultatif et la tentative étudiante est nominative. QJE-14c apporte l’envoi non noté en une fois, l’échéance et les deux tables 0085, `ReponsesAnonymes` (clé aléatoire, passation, contenu) et `ParticipationsAnonymes` (passation, étudiant, unicité), sans horodatage. 14f s’appuie sur ces tables et sur la règle de chemin calculée côté serveur. [sessions.js:39](../../../backend/services/studio/sessions.js#L39), [sessions.js:77](../../../backend/services/studio/sessions.js#L77), [tentatives.js:30](../../../backend/services/studio/tentatives.js#L30), [QJE-14, migration B](qje-14-studio-forms.md#6-fichiers-données-et-migrations). |
| Résultats du Studio | Les routes sont réservées au rôle enseignant et la page propose des copies et une saisie de copie. L’export actuel contient les scores nominatifs. QJE-14d prévoit des graphiques et aussi un tableau par répondant en anonyme. 14f reprend les composants de synthèse et pose un contrat serveur d’agrégats dédié. [studioQuizRoutes.js:35](../../../backend/routes/studioQuizRoutes.js#L35), [sessions.js:183](../../../backend/services/studio/sessions.js#L183), [Resultats.jsx:33](../../../frontend/src/pages/studio/Resultats.jsx#L33). |
| Diffusion et habilitations | QJE-14e prévoit la diffusion multiclasse avec `SessionsQuizGroupes` (0086) et le plafond de notifications. Les droits du Studio actuel se fondent sur l’auteur. Le dépôt a déjà des droits nommés par rôle et par portée, illustrés par VSC-08. 14f ajoute les droits de campagne et de lecture par cible. [habilitationMiddleware.js:15](../../../backend/middleware/habilitationMiddleware.js#L15), [droitsEvaluations.js:9](../../../backend/services/habilitations/droitsEvaluations.js#L9). |
| Sondage COU-01 (EC-9) | Une question à choix, compteur par choix et participation séparée, écrits dans la même transaction. Le seuil en ligne est de trois et le dépouillement papier suit sa propre règle. 14f reprend la séparation des données et l’atomicité, avec son propre seuil et un formulaire à plusieurs questions. [Plan EC-9](../espace-de-cours/conception-ec9-sondage.md), [0059:11](../../../backend/migrations/0059-sondages.js#L11), [sondages.js:70](../../../backend/services/cours/sondages.js#L70), [sondages.js:151](../../../backend/services/cours/sondages.js#L151), [0091:5](../../../backend/migrations/0091-sondage-papier.js#L5). |
| Enseignements et effectifs | Le référentiel relie composante, période, groupe et service d’enseignant. Le service des questions de classe tient compte de la composante d’origine en cas de mutualisation et sait aussi lire les affectations EDT de l’année. Pour l’effectif, les services COU filtrent les appartenances par groupes et année, puis par compte étudiant actif. VSC-08 relie chaque module de maquette à un cours et conserve les inscriptions par contexte et par module. Son rapprochement lit les groupes enseignés et traite les sous-groupes. [couples.js:6](../../../backend/services/cours/questions/couples.js#L6), [droits.js:62](../../../backend/services/cours/droits.js#L62), [0119:55](../../../backend/migrations/0119-evaluations-superieur.js#L55), [groupesEffectif.js:33](../../../backend/services/evaluations/groupesEffectif.js#L33), [effectif.js:28](../../../backend/services/evaluations/effectif.js#L28). |
| Unités et notes | 0122 crée les unités d’une maquette, relie à chacune ses modules et ajoute les épreuves publiées. Une UE sert à résoudre ses modules et leurs inscriptions. Les notes et résultats scolaires ne sont pas utilisés pour la sélection ou les statistiques. [Avenant 2 de VSC-08](../vie-scolaire/vsc-08-avenant-2-unites-epreuves.md), [0122:20](../../../backend/migrations/0122-evaluations-unites-epreuves.js#L20), [0122:58](../../../backend/migrations/0122-evaluations-unites-epreuves.js#L58). |
| Mobile | Le QR du Studio renvoie aujourd’hui au parcours web. Le mobile possède déjà l’espace Cours et les sondages ouverts. La réponse à une évaluation et la lecture enseignant demandent de nouveaux écrans mobiles. [studio.js:2](../../../mobile/src/quiz/studio.js#L2), [SondagesOuverts.jsx](../../../mobile/src/cours/SondagesOuverts.jsx). |

Le plan du retour par séance (`docs/conception/application/mob-retour-seance.md` sur `feat/mob-retour-seance-serveur`) fournit les principes repris ici. La clôture, l’envoi et la purge se synchronisent sur une même ligne métier. La synthèse ne joint jamais réponses et participations. L’expiration est vérifiée en lecture avant le passage de la purge. Le retour par séance est arrêté avant réalisation (`df15aa77`).

## 3. Questions et réponses

Les décisions du 17 décembre sont reprises au § 1. Ces questions soumettent leur mise en œuvre au chef.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Une campagne école peut-elle être générale ? Une UE est-elle une cible à part entière ? | Une cible pédagogique par campagne (matière, module de maquette ou UE). Une campagne générale école peut omettre la cible pédagogique et vise les classes choisies, jusqu’à toute l’année sélectionnée. Une seule personne évaluée par campagne, ou l’école. | Retenue telle quelle (17 déc.) | Contrat et 0123 |
| 2 | Quelles preuves d’enseignement et d’inscription autorisent la diffusion ? | Appliquer le § 4.1. Pour un enseignant visé, retenir un service accepté ou une affectation effective de la période déjà réalisée, avec son groupe et sa matière. Sur une maquette VSC-08, exiger l’effectif actif et le groupe couvert. Si une correspondance manque ou est ambiguë, expliquer le refus et faire corriger le référentiel. | Retenue telle quelle (17 déc.) | Contrat et recette |
| 3 | Que faire d’un changement de groupe ou d’une correction de cible après l’envoi ? | Figer la cohorte à l’ouverture. Exiger un compte toujours actif et révoquer l’accès au répondant sorti de la population autorisée, sans ajout tardif ou compensation par l’auteur. Annuler une campagne mal ciblée et instruire une nouvelle ouverture selon le § 4.3. | Retenue telle quelle (17 déc.) | Contrat et 0123 |
| 4 | Comment appliquer les cinq réponses sans révéler une réponse par différence ? | Une publication après clôture, au minimum cinq étudiants distincts, puis contrôle de chaque question et des catégories rares. Aucun compte exact tant que la synthèse est indisponible. Une seule synthèse par campagne, sans filtre de groupe ni comparaison de cohortes. | Retenue telle quelle (17 déc.) | Résultats |
| 5 | Que reçoit l’enseignant d’une campagne de la scolarité et qui peut exporter ? | L’enseignant ciblé voit la synthèse et le périmètre pédagogique. Scolarité et direction voient les campagnes de l’école et peuvent exporter les seuls agrégats publiés (CSV et Excel) suivant un droit dédié. Direction en lecture. | Retenue telle quelle (17 déc.) | Habilitations et export |
| 6 | Sous quelle forme traiter le texte libre et qui le modère ? | Rendre le texte facultatif. Calcul local de thèmes à partir d’un vocabulaire relu, suivi d’une validation des thèmes agrégés par la scolarité désignée. L’enseignant, la scolarité et la direction lisent les thèmes publiés selon leurs droits. Le verbatim reste inaccessible dans l’outil et les exports. Approuver la notice et les limites du § 4.3. | Remplacée : l’enseignant lit les commentaires gardés par la scolarité (visa, point 1) | Texte et activation |
| 7 | Quelle finalité, quelle durée et quelle ligne du registre faire examiner ? | Créer une fiche distincte de T-06, pour l’amélioration des enseignements. Faire confirmer les destinataires, la finalité, les notices, les formalités, les sauvegardes et les durées du § 7. Autoriser le pilote après avis juridique et décision de l’école et du chef. | Retenue telle quelle (17 déc.) | Registre et activation |
| 8 | Comment servir les étudiants sans équipement ou sans connexion ? | Rendre le formulaire web utilisable sur un poste partagé avec connexion privée et offrir un créneau de rattrapage. Valider le parcours du § 7 ter et les limites de la première version. | Retenue telle quelle (17 déc.) | Recette et activation |
| 9 | Quel ordre et quel public pour le premier déploiement ? | Adopter le § 9, pilote du supérieur sur une école. Faire vérifier l’éligibilité du public, y compris la présence possible de mineurs, avant ouverture. Maintenir l’interrupteur éteint jusqu’au visa d’activation. | Retenue telle quelle (17 déc.) | Attribution des lots et activation |
| 10 | Quel cycle d’ouverture et quels rappels ? | Reprendre la clôture obligatoire de QJE-14, les deux semaines proposées et le plafond de six mois. L’ouverture ajoute une entrée dans Planner et au plus la notification interne de QJE-14 (plafond cumulé de trois par élève et par jour). Informer l’ensemble de la cohorte pour un rappel collectif, sans liste de non-répondants. | Retenue telle quelle (17 déc.) | Diffusion |

## 4. Solution

### 4.1 Cible et destinataires

Le brouillon distingue **ce qui est évalué**, **qui est évalué** et **qui répond**. Le serveur valide le lien entre ces choix sur une année et une période explicites de l’école. Le mot « matière » désigne ici le cours du référentiel (`Cours.id_cours`). Une composante CM, TD ou TP précise le rattachement. En VSC-08, un module est une ligne de `ModulesEvaluation` associée au cours dans une version de maquette. L’UE appartient à la même version et se résout en ses modules. L’écran utilise les libellés de la maquette en service.

| Choix | Résolution proposée |
|---|---|
| Matière du référentiel | Résoudre les couples matière/groupe réellement enseignés dans la période à partir de `Enseignement`, `EnseignementGroupe` et `CoursComposante`. Conserver l’origine pour un cours mutualisé. Les affectations EDT réalisées de la période couvrent les rattachements sans service, en vérifiant le couple et l’enseignant. Parmi les groupes couverts choisis, retenir les comptes étudiants actifs d’`Appartenir` de l’année. |
| Module de maquette | Vérifier le contexte (année, filière, niveau, période) et sa maquette en service. Prendre les inscriptions au module de ce contexte (`InscriptionsModulesEvaluation` et `InscriptionsEvaluation` avec groupes actifs), les croiser avec les couples cours/groupe de la période et les groupes choisis. Signaler un effectif non rapproché à la scolarité. |
| Unité d’enseignement | Vérifier le couple contexte/maquette de l’UE. Résoudre chacun de ses modules par la règle précédente et faire l’union des étudiants éligibles. Une double inscription ne compte qu’une fois. |
| Enseignant | Croiser la sélection pédagogique avec ses propres couples cours/groupe de la période, prouvés par le service accepté ou l’affectation réalisée. Un coenseignant peut être évalué pour son service propre. Le rôle du compte et le lien à chaque couple sont vérifiés, y compris quand la scolarité crée la campagne. |
| École | Pour une campagne pédagogique, garder les étudiants des groupes couverts dans la matière, le module ou l’UE. Pour une campagne générale, retenir les comptes actifs inscrits dans les classes sélectionnées de l’année de cette école. |

Un sous-groupe hérite seulement d’un enseignement donné au parent qui le couvre. Un enseignement donné à un sous-groupe ne rend pas ses frères ou tout le groupe parent éligibles. En VSC-08 la comparabilité se fait sur le groupe de l’inscription active et le lien réel à l’enseignement. Réutiliser les règles d’arbre et de mutualisation de [groupesEffectif.js:33](../../../backend/services/evaluations/groupesEffectif.js#L33) et [couples.js:6](../../../backend/services/cours/questions/couples.js#L6). Ces services couvrent aujourd’hui des périmètres différents (année et services non refusés pour COU, contexte de période pour VSC). Le plan court précisera l’extraction commune pour satisfaire les critères de 14f, avec tests de non-régression de leurs appelants.

Avant d’ouvrir, le serveur recalcule les destinataires. L’aperçu montre les groupes et la taille de la cohorte prévue au créateur, avec un avertissement si elle ne permet pas d’atteindre cinq réponses. Une cohorte vide empêche l’ouverture. L’ouverture écrit ensemble la passation, ses groupes, ses libellés figés, l’échéance et la cohorte dédupliquée. Un envoi exige la présence dans cette cohorte et la validité du compte et du rattachement courant. La cohorte et la participation sont lisibles par le service d’envoi pour ce contrôle. Côté étudiant, seul son propre état est visible. Les responsables ne voient aucun état nominatif, même pour une relance.

### 4.2 Droits et diffusion

| Rôle | Créer, préparer, diffuser | Lire après publication | Exporter |
|---|---|---|---|
| Scolarité | Campagnes sur les enseignants et sur l’école, pour les groupes couverts. La scolarité ouvre ses campagnes autorisées. | Toutes les synthèses de son école. La validation des thèmes requiert un droit dédié. | Agrégats publiés de son école, avec le droit d’export. |
| Enseignant | Crée et ouvre une campagne sur son propre enseignement, pour ses matières et ses classes. | Synthèse et périmètre des campagnes dont il est la cible, y compris celles de la scolarité. | — |
| Direction | — | Toutes les synthèses de son école, y compris les campagnes école. | Agrégats publiés de son école, avec le droit d’export. |
| Étudiant | Répond une fois si éligible, depuis le web ou l’application. | Questionnaire autorisé et état de son propre envoi. | — |
| Autres rôles | — | — | — |

Utiliser les habilitations serveur à chaque action, y compris les listes, aperçus, liens, exports et accès directs à un identifiant. Un rôle générique ou technique ne donne aucun droit métier de consultation. Les comptes à plusieurs rôles n’étendent leur portée que par un droit explicite, dans la même école. Une campagne hors portée reçoit 404. L’enseignant ciblé d’une campagne de la scolarité a un accès de lecture à sa synthèse. La scolarité conserve l’édition du brouillon et l’ouverture. Après ouverture, le contenu, la cible et l’échéance sont figés. La notification interne part après validation de la transaction et sans détail sur la personne évaluée dans la notification.

### 4.3 Trois règles du 21 novembre modifiées pour 14f

| Décision QJE-14 du 21 novembre | Proposition pour les évaluations d’enseignement |
|---|---|
| Réponse 6, pas de texte libre en anonyme | Accepter une question libre facultative. Le serveur traite localement les textes et compte des thèmes prédéfinis, au plus une fois par répondant et par thème. Le texte d’origine, les citations et les exemples rédigés à partir d’une réponse restent absents du résultat. La modération s’exerce sur les thèmes et leurs agrégats, avec refus ou masquage de publication. |
| Réponse 5, résultats à partir de trois | À partir de cinq réponses distinctes et après clôture. Publier une synthèse figée par campagne. Par question ou ligne de grille, exiger cinq contributeurs. Masquer les catégories à faible effectif et les totaux ou autres catégories qui permettraient de les déduire. Si le graphique ne peut pas être publié sans fuite, afficher « Résultat indisponible » pour la question. Même règle pour les sauts de section, réponses facultatives et données numériques, présentées par tranches fixées avant diffusion. |
| Réponses 9 et 10, l’auteur seul consulte et exporte son tableau | La lecture dépend de l’école, du rôle et de la personne évaluée. L’auteur n’obtient aucun accès supplémentaire aux données. Les résultats, y compris le CSV et l’Excel si visés, utilisent les mêmes agrégats contrôlés. Aucun tableau par répondant, aucune copie, aucun résultat nominatif et aucun ordre de soumission ne sortent des API. |

**Texte et modération proposés.** Un commentaire peut citer l’étudiant ou un tiers, signaler une situation reconnaissable ou contenir un propos injurieux ou une accusation visant l’enseignant. La saisie est facultative et bornée. Un traitement local déterministe associe les contributions aux thèmes approuvés. Les passages contenant des identifiants ou des propos injurieux détectés sont écartés du calcul thématique. Les textes sans thème reconnu ne donnent pas lieu à un résultat textuel. Les libellés de thèmes viennent d’une liste relue avant ouverture et restent génériques. Un thème est présentable seulement s’il rassemble au moins cinq contributeurs distincts et passe le même contrôle de divulgation que les autres résultats. Une personne de la scolarité désignée valide ou masque la proposition agrégée, y compris une question entière, avant sa première publication. Aucun rôle métier ne lit le texte brut sur un enseignant. L’enseignant lit les thèmes validés qui le concernent dans la même synthèse que la scolarité et la direction. Les dossiers individuels ou les signalements passent par le canal de l’école annoncé dans la notice. Confirmer au chef la couverture du vocabulaire et au juriste le traitement des textes non publiés.

**Mention proposée avant la première question.** « Votre participation est facultative. Planner vérifie votre compte pour éviter un second envoi. Vos réponses sont rangées séparément. Les responsables autorisés consultent uniquement des résultats groupés après la clôture et à partir de cinq réponses. Les commentaires servent à dégager des thèmes. Évitez les noms, les informations personnelles et les détails qui permettraient de vous reconnaître. Pour un signalement individuel, utilisez le contact indiqué par votre école. » La notice complète renseigne les destinataires, la conservation, le contact et les limites techniques du § 7.

**Une seule publication.** Le serveur publie la version finale simultanément à tous les lecteurs autorisés, après modération. Un résultat retiré disparaît aussi des exports futurs. Aucun filtre de classe, sous-groupe, moment ou profil, aucun compteur pendant la collecte, aucune mise à jour incrémentale. Une seule campagne publiée par cible pédagogique, personne ou école et cohorte en recouvrement sur la même période, sauf décision instruite avant nouvelle ouverture. La scolarité vérifie les recouvrements et désactive la diffusion en cas de doute. Le seuil réduit les risques de déduction. Une personne qui connaît la classe peut encore reconnaître un cas à partir du contexte.

### 4.4 Envoi, clôture et purge

```mermaid
sequenceDiagram
    participant A as Scolarité ou enseignant
    participant S as Serveur de l’école
    participant E as Étudiant
    participant R as Scolarité mandatée
    A->>S: Ouvrir avec cible et échéance
    S->>S: Vérifier les droits et figer la cohorte
    E->>S: Envoyer une fois les réponses
    S->>S: Verrouiller la campagne et vérifier compte, portée et heure
    S->>S: Écrire participation et réponse séparées dans une transaction
    S-->>E: Réponse reçue
    S->>S: À la clôture, calculer les agrégats protégés
    R->>S: Valider ou masquer les thèmes agrégés
    S->>S: Publier une seule synthèse sous contrôle de droits
```

Sous transaction d’école, prendre la ligne de campagne avant la participation et la réponse. Pour soumettre, verrou partagé, lecture de l’horloge après le verrou, vérification de la fenêtre et de l’éligibilité, puis insertion de la participation unique et de la réponse à clé aléatoire. Une requête relancée après perte de la confirmation lit l’état « déjà répondu » et n’insère rien. Clôture, calcul initial et purge prennent un verrou exclusif sur la même ligne. Au moment de la clôture, le statut peut avancer une seule fois et aucune ancienne lecture de l’horloge ne rouvre la collecte. Le calcul ne joint jamais les tables anonymes avec les destinataires ou les participations. Publier et purger sont deux transitions reprenables, jamais dépendantes d’un verrou de planification ni d’un changement de l’EDT.

### 4.5 Écrans

| Écran | Parcours prévu |
|---|---|
| Web scolarité | « Évaluation des enseignements » dans le Studio. Créer, sélectionner année et période, cible, personne ou école, classes proposées et échéance. Composer les sections, prévisualiser la notice et l’audience, puis diffuser. Liste des campagnes, état de collecte sans compteur, file des thèmes à valider, synthèse et export selon les droits. |
| Web enseignant | Dans le même Studio, nouvelle évaluation limitée à ses enseignements et classes, avec aperçu. Espace « Mes évaluations » pour les synthèses qui le concernent, y compris celles créées par la scolarité. En web, la direction accède à la liste école et à ses synthèses en lecture. |
| Web et mobile étudiant | « À remplir » dans Quiz et dans la classe pour une évaluation rattachée à un cours. La liste générale couvre les campagnes école. Détail avec sujet, échéance, mention et formulaire en sections, puis confirmation. Les états distinguent collecte fermée, échec de réseau et envoi reçu. |
| Mobile enseignant | Accès « Mes évaluations » depuis son espace. Liste des campagnes le concernant et lecture des mêmes agrégats que sur le web. L’écran explique les états en cours, résultats indisponibles et résultat expiré. Tableau lisible avec lecteur d’écran en plus du graphique. |

Montrer les maquettes au chef avant le lot d’interface. Couvrir la grille du § 9 des [règles d’interface](../../plan/regles-interface.md), le clavier, l’alternative au glisser-déposer, le contraste, les états et les trois langues avec RTL.

## 5. Fichiers de la réalisation après visa

| Fichier ou zone | Création ou modification prévue | Taille visée |
|---|---|---|
| `backend/migrations/0123-evaluation-enseignements.js`, `backend/models/` | Migration et modèles propres à la campagne, résolution par école. | 300 lignes au plus par fichier |
| `backend/routes/`, `backend/app.js`, `backend/services/habilitations/`, `backend/middleware/loggerMiddleware.js` | Route authentifiée, droits dédiés, audit et masquage du contenu. | 200 lignes au plus par contrôleur |
| `backend/services/studio/`, services COU et VSC-08 si extraction de lecture utile | Réutilisation des sections, de l’envoi et des groupes. Ciblage, synthèse, modération et conservation isolés des parcours ordinaires du Studio. | 300 lignes au plus par fichier |
| `backend/services/taches/periodiques.js`, `backend/server.js` | Fermer, consolider et purger par école. Reprendre le modèle des tâches existantes. [periodiques.js:51](../../../backend/services/taches/periodiques.js#L51), [server.js:87](../../../backend/server.js#L87). | Ajouts ciblés |
| `frontend/src/pages/studio/`, `frontend/src/components/studio/`, `mobile/src/app/`, `mobile/src/cours/`, `shared/quiz/studio/` | Parcours du § 4.5 et contrat partagé de validation du formulaire. | 300 lignes au plus par fichier |
| Registre, fiche QUI et tests | Entrée du traitement, état du module et vérifications du § 8. | Périmètres fixés par lot |

## 6. Données et migration

**0123 est nécessaire dans la solution proposée.** 0084 porte le contenu du formulaire et son instantané. 0085 porte l’unicité de la participation et les réponses anonymes. 0086 porte les groupes de passation. Aucun de ces schémas ne lie une passation à la personne évaluée, au contexte pédagogique ou à une cohorte nominative fermée. L’avenant propose une migration additive dans la base de chaque école, appartenant à QUI.

| Objet de 0123 | Contenu et contraintes proposés |
|---|---|
| `EvaluationsEnseignements` | Une ligne par questionnaire créée dès le brouillon, avec clé unique sur `Questionnaires` et lien unique à sa `SessionsQuiz` une fois ouverte. Ce rattachement déclenche les habilitations de 14f dès la création et chaque campagne ne peut être ouverte qu’une fois. Année et période si la cible est pédagogique, type de cible et identifiants cohérents avec le type (cours ou triplet contexte/maquette/module ou UE), type de cible humaine (école ou enseignant) et compte évalué seulement pour un enseignant. Capturer les libellés de contexte à l’ouverture. État de publication et échéance de conservation, synthèse agrégée validée ou état indisponible. Ouvrir seulement sur une passation non notée et anonyme. Contrôler la cohérence des cibles côté serveur et par des contraintes de base sur les combinaisons stables. |
| `DestinatairesEvaluationsEnseignements` | Couple unique passation/compte étudiant, lié à la campagne, avec suppression en cascade. Aucune donnée de réponse, lien à une contribution, preuve de lecture ou date d’envoi. La provenance pédagogique est résolue à partir du référentiel et des groupes de la campagne. |
| `ConfigurationEtablissement` | Interrupteur propre à 14f, faux à la création et pour toutes les bases existantes. La campagne exige également les questionnaires de QJE-14 actifs. L’extinction masque les routes interactives et laisse tourner les tâches de conservation. |

Rejouer 0123 après interruption en vérifiant les contraintes, comme 0122. Appliquer les migrations 0084, 0085 et 0086 avant 0123. Vérifier l’ordre sur une base neuve et sur une base déjà à 0122, car les trois migrations QJE-14 sont réservées sous des numéros antérieurs. Les passations historiques gardent leur comportement et n’ont aucune ligne de campagne 14f. Le plan MOB abandonné ne fournit aucun repère ni donnée à migrer. Les structures 0013 de retours de séance restent hors de 0123.

La purge de la cohorte et des participations suit la clôture définitive. La synthèse et les délais vivent sur la campagne, hors des tables de contributions. L’état terminal interdit une nouvelle soumission même après la purge des participations. À l’expiration, retrait de la synthèse et suppression des données de campagne selon § 7. Un retrait de compte, une sauvegarde ou une suppression de référentiel ne doit ni réouvrir la collecte ni changer le périmètre visible. Le plan court définira les contraintes de suppression et les tests de restauration.

## 7. Sécurité, isolation et cadre à faire valider

- **Cloisonnement.** Transactions et modèles de l’école courante (I-1), tâches et verrous par école (I-7), restauration (I-11) et provenance du mobile (I-12). Routes authentifiées et test inter-écoles avec des identifiants qui coïncident (EP-12 et EP-15). Bloquer dans les deux sens l’accès d’une campagne 14f par les routes ordinaires d’export, de copie, de passation et de modification de QJE-14. Masquer aussi les reprises de brouillon hors compte. [Audit d’isolation](../plateforme/18-audit-isolation.md).
- **Collecte et journaux.** Validation serveur des types et du chemin, limite de débit, corps et textes exclus des journaux, des traces d’erreur et du support. Contrôler le journaliseur qui prend actuellement `req.body`. Réponses et résultats privés servis sans cache persistant. Les lectures et exports privilégiés peuvent être audités par acteur et campagne, sans contenu ni identité d’étudiant. Aucun moteur IA ou service de formulaire extérieur (EP-13). [loggerMiddleware.js:85](../../../backend/middleware/loggerMiddleware.js#L85).
- **Anonymat et exploitation.** L’anonymat s’applique aux accès métier. Les journaux binaires peuvent rapprocher les deux écritures d’une même transaction. La limite est documentée dans le plan de QJE-14 et dans le plan de retour par séance. Avant activation, confirmer accès d’exploitation, chiffrement, durées réelles des journaux et des sauvegardes, et modalités de purge en cas de restauration. Les 30 jours cités dans QJE-14 et les 14 jours de T-20 concernent des supports distincts. Mentionner cette limite dans l’information approuvée. [QJE-14, § 7.3](qje-14-studio-forms.md#73-anonymat--la-limite-écrite-réponse-21), [registre, T-20](../../conformite/registre-traitements.md#t-20--sauvegardes).
- **Conservation proposée au chef et au juriste.** Purger cohorte et participations au passage quotidien qui suit la clôture. Purger les contributions brutes après préparation durable des agrégats, y compris les textes écartés. Plafond proposé de sept jours après clôture en cas de retard du calcul, puis purge et résultat indisponible si le calcul n’a pas abouti. Masquer et purger les synthèses, les instantanés et les métadonnées nominatives de campagne 90 jours après clôture, comme durée de travail du précédent plan. Le plan général QJE-14 prévoit 12 mois pour les autres questionnaires non notés. Appliquer la règle proposée aussi aux campagnes annulées en prenant leur date de fin effective. La purge est relançable, vérifiée après restauration et continue interrupteur éteint.
- **Traitement de données du personnel.** Le rattachement de statistiques à un enseignant nommé concerne cet enseignant, même quand les réponses sont anonymes côté métier. Proposer une entrée de registre dédiée à l’évaluation des enseignements, distincte de [T-06, appel et présences](../../conformite/registre-traitements.md#t-06--appel-présences-visa-retours-de-séance). Y inscrire finalité, personnes, données, destinataires, accès d’exploitation, conservation, traces, sauvegardes et exports autorisés. Éviter d’affecter la note scolaire, l’assiduité ou la paie. Informer les enseignants avant collecte sur l’objet, qui a accès, les usages, la garde, leur contact et l’exercice de leurs droits. Informer les étudiants selon le § 4.3 et préciser le caractère facultatif et le canal de signalement. Faire examiner par l’école et son juriste le droit applicable, le rôle de chaque partie, le fondement, les formalités, les droits, la nécessité d’une analyse d’impact, les mineurs et les réutilisations éventuelles par l’employeur. Le chef soumet ces questions avant activation, y compris pour le supérieur. [CNDP, loi 09-08, art. 1 et 3 à 5](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf), [EUR-Lex, RGPD si applicable, considérant 26 et art. 4, 5, 13, 14 et 35](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra).

## 7 bis. Ce que disent les études

Public premier, étudiants et enseignants du supérieur avec CM, TD, TP et UE. Les droits, les libellés et les dates restent configurables sans valeur de pays dans le code. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).

| Ligne | Étude | Application à 14f |
|---|---|---|
| M18 | Le supérieur oublié | Appliquée. Les cohortes suivent la maquette, les composantes, les groupes emboîtés et la mutualisation. |
| M12, N1 | Poids transféré (EP-19) | Appliquée. Mesurer les écrans à réseau lent. Charger les graphiques et Excel à la demande. |
| R10, N3 | Poids et reprise d’un document téléchargé | Appliquée aux exports. Afficher le poids avant téléchargement quand le fichier est prêt. Reprendre les exports interrompus après un nouveau contrôle des droits et de leur échéance. |
| M13, M14 | Traceurs et accessibilité | Appliquées. Traitement et rendu internes, contrôles d’accessibilité du formulaire et des graphiques. |
| M16 (P-85) | Sollicitation d’avis commerciaux | Écartée. L’évaluation est interne à l’école et ne transmet rien à un comparateur. |
| R14, N7 | Systèmes de notes par classe | Écartées pour le calcul. 14f lit les rattachements de VSC-08 sans appliquer les règles de notation scolaire. |
| R9, N2 | Appel hors réseau | Écartées pour l’envoi anonyme. La vérification d’identité et d’unicité intervient au moment où le réseau est disponible. Le § 7 ter couvre la reprise de saisie. |

## 7 ter. EP-18 · Tous les contextes

| Contexte | Parcours proposé | Preuve ou test |
|---|---|---|
| **A. Sans appareil personnel** | Un poste web partagé de l’école, en accès confidentiel, avec connexion et déconnexion par étudiant. Créneau de rattrapage avant échéance si aucun poste n’est disponible ce jour-là. | Deux comptes successifs sur le même navigateur ne voient ni formulaire privé en cache ni saisie de l’autre. |
| **B. Réseau lent ou coupé** | Formulaire léger. Garder la saisie en mémoire pendant l’écran ouvert, reprendre après retour du réseau avec confirmation de l’état réel du serveur. Après fermeture de l’écran, retenter sur un poste connecté avant l’échéance. Aucun dépôt différé d’un brouillon sensible. | Slow 3G (400 kbit/s, 400 ms), poids dans la PR, coupure pendant la saisie et après validation serveur, échéance dépassée, export interrompu. |
| **C. Équipement de la salle** | C1, projeter seulement les consignes générales ou le lien vers l’écran de connexion. C2, afficher ou imprimer les consignes pour le créneau sur poste partagé. La réponse se fait en privé. La saisie par un tiers et le dépouillement papier sont écartés pour 14f car un commentaire peut identifier son auteur et le contrôle d’unicité exige une connexion personnelle. | Vérifier que le support projeté ou imprimé ne contient aucune réponse ni jeton individuel. Faire viser le parcours de rattrapage avant activation. |

## 8. Tests et recette

| Niveau | Cas à couvrir |
|---|---|
| Unitaires de ciblage | Matière du référentiel, module de maquette, UE avec double inscription, enseignant et école. Classe parente et sous-groupe, mutualisation, option non suivie, période précédente, service non accepté, affectation réalisée, élève inactif et maquette ambiguë. |
| Intégration des droits | Scolarité créatrice, cible d’une campagne de la scolarité, deux enseignants du même module avec des classes différentes, direction, étudiant, compte multirôle et refus inter-écoles. Tester lecture, export, ouverture et tentatives d’accès par les anciennes routes du Studio, direct et mobile. |
| Intégration MySQL | Base neuve et reprise à 0122, ordonnancement des migrations, relance après DDL interrompu, clés et cascades. Deux connexions envoient du même compte, puis envoi face à clôture et à purge. Un échec partiel ne crée ni contribution ni participation durable. Une confirmation perdue ne double pas le vote. |
| Confidentialité des résultats | 0, 4 et 5 réponses, même contrat web, mobile, CSV et Excel. Cinq en tout et quatre sur une question facultative, branche rare, cellule complémentaire déductible, doublon de thème, recouvrement de cohortes et synthèse figée. Aucun contenu individuel dans le corps, les journaux d’erreur, le cache ou l’export. Tester les formules injectées par les libellés d’auteur dans un tableur. |
| Texte libre | Commentaire avec nom ou élément identifiant, insulte, variantes linguistiques, thème inconnu, plusieurs mentions du même thème et moins de cinq contributeurs. Vérifier l’information avant saisie et la validation puis le retrait d’un thème par la scolarité mandatée. Vérifier qu’aucun rôle ne reçoit de verbatim. |
| Conservation et arrêt | Accès après l’échéance, clôture, retrait de compte, annulation, échec temporaire du calcul, suppression de l’audience puis des contributions, expiration de la synthèse, deuxième purge sans effet, restauration et extinction avec données présentes. |
| Parcours web et mobile | De la création multisection avec aperçu à l’envoi et à la lecture enseignant. Vérifier les refus actionnables, l’écran étroit, le clavier, l’accessibilité et RTL, les trois cas EP-18, la mesure EP-19 et la notification plafonnée. |
| Régression | Studio noté et direct, QJE-14 standard (anonyme, nominatif, seuil de trois, droits d’auteur), COU-01 y compris dépouillement papier, maquettes, notes et relevés VSC-08. |

## 9. Étapes de livraison

1. Visa de cet avenant et des réponses du § 3 par le chef. Le coordinateur inscrit la décision, l’état de 14f et la réaffectation de 0123, puis attribue les plans courts.
2. **QJE-14a → 14b → 14c.** 14a et 14c sont des dépendances strictes, avec 0084 et 0085. 14b fournit l’éditeur que 14c utilise déjà dans son ordre validé. À ce jour 14a et 14c ne sont pas commencées. Prévoir leur point d’extension avant de coder 14f.
3. **QJE-14d et 14e après 14c.** Préparer les composants de synthèse de 14d en parallèle de 14e. Pour la diffusion de 14f, livrer les groupes de 0086 et le socle multiclasse de 14e avant 0123. 14f dépend du rendu de synthèse réutilisable de 14d pour ses écrans, pas du tableau par répondant. Les droits génériques de 14e ne confèrent aucun accès aux évaluations 14f.
4. **14f serveur.** 0123 et contrat de campagne, ciblage et diffusion d’abord. Ensuite envoi, synthèse, modération, export et conservation. Tester sous MySQL, interrupteur éteint. Les routes génériques doivent déjà refuser ces campagnes au moment où elles sont introduites.
5. **14f web puis mobile.** Livrer les parcours avec des données fictives. Recette complète, mesures et grille d’interface dans la PR. Mettre à jour la fiche QUI et le registre dans les lots autorisés.
6. **Activation pilote.** Recueillir l’avis du juriste, remettre les notices à l’école, faire la recette de confidentialité et de restauration, puis soumettre l’activation à l’école et au chef.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Mauvais groupe ou mauvaise personne évaluée | Validation du couple réel côté serveur, vérification de l’aperçu avant diffusion, cible figée et annulation si erreur. |
| Déduction sur un petit groupe ou par comparaison | Seuil par campagne et question, masquage complémentaire, une publication figée, contrôle des cohortes recouvrantes. |
| Propos injurieux ou ré-identification par le texte | Consigne avant saisie, aucun verbatim métier, thèmes génériques, validation et retrait par habilitation dédiée. |
| Accès à une sauvegarde ou un export déjà diffusé | Accès d’exploitation contrôlé, durée et rotation vérifiées. Tracer la remise d’un export et encadrer sa garde par l’école dans la notice. Une révocation ne rappelle pas une copie déjà téléchargée. |
| Clôture ou purge interrompue | Transitions relançables et contrôle de l’heure après acquisition du verrou. Les lectures masquent la synthèse expirée avant purge. |

Retour applicatif par extinction de 14f et maintien des tâches de conservation. Conserver 0123 lors d’un retour à une version compatible avec ces tâches. Si un retrait de schéma devient nécessaire, le chef intervient après gel des écritures, vérification de la sauvegarde et traitement des campagnes collectées selon la durée approuvée. La descente est vérifiée en recette avec conservation du Studio et de VSC-08. Après restauration, exécuter la conservation avant toute réouverture.

## 11. Hors périmètre

Retour par séance, modifications de l’EDT ou du sondage COU-01, export individuel, campagne multi-école, sondage public, intégration des statistiques aux notes ou aux décisions de personnel, parcours mobile de création et de modération.
