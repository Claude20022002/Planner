# COU-05 · « Vu » des supports de cours — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · chantier ouvert le 2026-12-05 |
| Branche | `feat/cou-05-vu` |
| Rédigé par | Codex, le 2026-12-05 |
| **Validé** | **par le chef, le 5 déc. 2026 au soir** (« viser tel quel », outil de questions, sur le résumé du coordinateur), avec les 11 propositions du § 3 ; migration **0102** réservée par le coordinateur |
| Sources du dépôt | `origin/main` à `0d06663a`. Pour COU-12, `origin/feat/cou-12-annonces-enseignants` à `36c70d3b`, PR #380. |

## 1. Objet et critère de « terminé »

L'enseignant sait qui a ouvert un support dans son espace de cours (EC-8). Le module exige que le « vu » soit réservé à l'enseignant de la classe. La recette le vérifie sur le site et par l'API, pour le bon enseignant, un enseignant hors classe, un étudiant de la classe et un étudiant extérieur. Un identifiant de support connu ne suffit jamais à obtenir la liste.

COU-12, question 7, attribue les supports à COU-05 et confirme que les annonces ont déjà leur accusé. Pour les supports, « ouverture enregistrée » désigne l'action définie à la question 1. Cette indication sert à repérer un éventuel besoin d'accompagnement. Elle ne fonde ni une note ni un constat d'absence.

## 2. Ce qui existe

| Élément | Fichiers et lignes dans la base de travail | Constat |
|---|---|---|
| Classe, section, support | [SectionCours.js](../../../backend/models/SectionCours.js#L4-L20), [SupportCours.js](../../../backend/models/SupportCours.js#L4-L29), [supports.js](../../../backend/services/cours/supports.js#L27-L84) | Une classe est le couple cours–groupe. Une section range des supports, de type document StudyLib déposé ou épinglé, ou lien externe. Plusieurs supports peuvent référencer le même document. Les pièces restent dans StudyLib. |
| Visibilité et dates | [0056-dates-ouverture-cours.js](../../../backend/migrations/0056-dates-ouverture-cours.js#L1-L23), [ouverture.js](../../../backend/services/cours/ouverture.js#L6-L26), [sections.js](../../../backend/services/cours/sections.js#L40-L56), [supports.js](../../../backend/services/cours/supports.js#L130-L137) | `visible_du` et `visible_jusqu_au` sont facultatives et inclusives. L'étudiant voit et ouvre le support lorsque la section et le support sont visibles et dans leur fenêtre. L'enseignant qui gère la classe peut prévisualiser un support fermé. |
| Droits actuels | [droits.js](../../../backend/services/cours/droits.js#L7-L51), [mesClasses.js](../../../backend/services/planning/mesClasses.js#L152-L169), [supports.js](../../../backend/services/cours/supports.js#L87-L109) | La gestion actuelle couvre l'administration, les enseignants de la classe et de ses groupes parents et les responsables de filière. La modification est plus stricte (auteur ou admin). L'étudiant d'un sous-groupe voit les supports des groupes parents. `groupesVisiblesPar` filtre l'année courante dans « Mes cours » alors que `peutVoirClasse` vérifie directement les appartenances. Pour le « vu », il faut un contrôle propre, plus étroit que `gere`. |
| Effectifs | [historique.js](../../../backend/services/presences/historique.js#L43-L47), [annees.js](../../../backend/services/annees/annees.js#L47-L68) | L'appel sait énumérer les comptes étudiants actifs du groupe et de ses descendants. Le résolveur des groupes par année définit le périmètre de « Mes cours ». Réutiliser ces règles ou en extraire la partie commune utile au « vu », sans passer par le calcul des présences. |
| Web | [MesCours.jsx](../../../frontend/src/pages/MesCours.jsx#L15-L49), [EspaceClasse.jsx](../../../frontend/src/pages/EspaceClasse.jsx#L50-L92), [LigneSupport.jsx](../../../frontend/src/components/espaceCours/LigneSupport.jsx#L18-L45), [useEspaceCours.js](../../../frontend/src/hooks/useEspaceCours.js#L49-L63), [espaceCoursRoutes.js](../../../backend/routes/espaceCoursRoutes.js#L88-L106) | La ligne ouvre un onglet, puis demande l'adresse à Planner. La route GET `/api/supports-cours/:id/ouvrir` renvoie avec `no-store` un lien externe ou une URL signée. Planner ne reçoit pas la confirmation que le navigateur a affiché le contenu. Le poids est affiché lorsque connu. |
| Mobile | [cours/[classe].jsx](../../../mobile/src/app/cours/%5Bclasse%5D.jsx#L49-L97), [document/[id].jsx](../../../mobile/src/app/document/%5Bid%5D.jsx#L26-L105), [donnees.js](../../../mobile/src/api/donnees.js#L86), [fichiers.js](../../../mobile/src/documents/fichiers.js#L66-L92) | Un lien demande l'adresse à Planner puis ouvre le navigateur. Un document ouvre d'abord une fiche avec son poids si connu. L'action de téléchargement demande l'URL. La lecture d'une copie locale est possible sans appel serveur. Une interruption efface aujourd'hui le fichier partiel. |
| Annonces | [AnnonceDestinataire.js](../../../backend/models/AnnonceDestinataire.js#L4-L15), [annonces.js](../../../backend/services/annonces/annonces.js#L318-L325) et [droits sur les lecteurs](../../../backend/services/annonces/annonces.js#L363-L376), [annonceRoutes.js](../../../backend/routes/annonceRoutes.js#L65-L73), [Annonces.jsx](../../../frontend/src/pages/Annonces.jsx#L290-L304), [annonce/[id].jsx](../../../mobile/src/app/annonce/%5Bid%5D.jsx#L26-L36) | L'accusé `lu_le` se pose à la première ouverture chez un destinataire figé à l'envoi. La liste s'ouvre à la demande dans un dialogue. L'administration et l'auteur ont accès à cette liste. Ce droit est propre aux annonces. |
| Stockage par école | [acces.js](../../../backend/models/acces.js#L1-L18), [studylib.js](../../../backend/services/cours/studylib.js#L99-L108) | Les requêtes et transactions nouvelles doivent prendre la connexion de l'école courante. StudyLib fournit l'adresse du document. L'accusé proposé réside dans la base Planner de l'école. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelle action compte sur le web et le mobile ? | Comptabiliser l'action volontaire qui obtient l'adresse du support auprès de Planner. Sur le web, cliquer sur le support pour l'ouvrir ou demander un aperçu en ligne compte si l'adresse est délivrée. Sur mobile, l'ouverture du lien ou la demande de téléchargement après confirmation compte. Même règle pour un document déposé, un document épinglé et un lien. La fiche, la liste, un préchargement, un refus et un lien impossible à générer ne comptent pas. Un téléchargement annulé après délivrance peut déjà avoir compté. Le libellé explique cette limite. | Oui, proposition retenue (5 déc.) | Oui |
| 2 | Première ou dernière ouverture ? Que faire après une coupure ? | Garder la première ouverture de la période de conservation, sans compteur ni mise à jour à chaque clic. Après expiration, la prochaine ouverture en ligne peut commencer une nouvelle période. Une copie déjà téléchargée reste lisible hors ligne. Aucune file de suivi, aucun rattrapage de la première ouverture hors ligne et aucun suivi des documents obtenus par un autre canal. | Oui, proposition retenue (5 déc.) | Oui |
| 3 | Qui consulte la liste, y compris parmi les enseignants ? | Les enseignants réellement affectés à la classe, coenseignants compris. Une affectation au groupe parent couvre ses sous-groupes dans le même cours. Une affectation au sous-groupe ne donne pas accès à la liste du groupe parent. Le statut de responsable, d'administrateur ou d'auteur seul ne suffit pas. Vérifier le droit à chaque lecture et renvoyer 404 hors périmètre. | Oui, proposition retenue (5 déc.) | Oui |
| 4 | Qui figure dans la liste et que faire si l'étudiant change de groupe ? | Afficher les comptes étudiants actifs qui peuvent accéder à cette classe pour l'année courante, descendants compris, dédupliqués. Un étudiant sorti du périmètre disparaît de la liste, même si une trace expire plus tard. Un nouvel inscrit figure sans ouverture enregistrée. Le registre ne reconstitue pas l'effectif historique et ne s'étend pas aux anciens groupes à la clôture. Vérifier à l'écriture et à la lecture avec la même règle sur l'année. | Oui, proposition retenue (5 déc.) | Oui |
| 5 | Quelles données garder, pour quelle finalité ? | Pour le suivi pédagogique de la diffusion d'un support, garder l'identifiant du support, celui du compte étudiant et l'instant de la première délivrance. Montrer le statut et éventuellement le jour local, sans heure précise à l'écran. Écarter compteur, durée de lecture, adresse IP, appareil, navigateur, URL, historique global par élève et export de classe dédié. Aucun partage avec les familles, d'autres étudiants, les outils analytiques ou les tiers. | Oui, proposition retenue (5 déc.) | Oui |
| 6 | Combien de temps garder le « vu » et comment l'effacer ? | Proposer 90 jours à compter de l'ouverture enregistrée, sans prolongation à chaque clic. Une ouverture expirée sort immédiatement de la lecture puis est supprimée par la purge de l'école. Suppression immédiate avec le support ou le compte et traitement des demandes validées de la personne concernée. Définir avec l'école le sort des sauvegardes et réappliquer les effacements nécessaires avant la remise en ligne d'une restauration. | Oui, proposition retenue (5 déc.) | Oui |
| 7 | Que sait l'étudiant avant la collecte ? | Si l'école a activé la fonction, afficher avant l'action, sur le site et dans l'application, une mention courte sur la finalité, les enseignants destinataires et la durée approuvée. Lier vers l'information de l'école qui précise l'identité du responsable, les modalités d'exercice des droits et son contact. Expliquer que le papier, la projection et les lectures locales n'alimentent pas ce relevé. | Oui, proposition retenue (5 déc.) | Oui |
| 8 | Loi marocaine 09-08 : sur quelle base activer ce traitement et avec quelles formalités ? | Faire confirmer avant activation la finalité, la base applicable, l'information, la durée et les formalités CNDP du traitement par l'école et son conseil, avec les responsabilités contractuelles de l'école et de Planner. Prévoir un bouton d'activation par école éteint par défaut. Passer par l'école pour l'accès aux données individuelles, la rectification, l'opposition et l'effacement lorsqu'ils s'appliquent. Pour les autres pays, faire valider le cadre local avant d'activer. | Oui, proposition retenue (5 déc.) | Oui |
| 9 | Quand ouvrir le « vu » aux classes où il peut y avoir des mineurs ? | Premier lot dans le supérieur. Garder la collecte éteinte pour un établissement ou une classe dont l'éligibilité est incertaine, y compris dans le supérieur si des mineurs sont concernés. Pour ouvrir le scolaire, demander un visa distinct du chef après avis juridique sur l'information adaptée à l'âge, l'implication éventuelle des représentants et les formalités applicables. Aucun âge ni date de naissance ajouté pour le « vu ». | Oui, proposition retenue (5 déc.) | Oui |
| 10 | L'écran doit-il reprendre celui des annonces ? | Oui pour le dialogue ouvert depuis le support et les statuts faciles à parcourir. Employer « Ouvertures enregistrées » et « Aucune ouverture enregistrée », dans l'espace de la classe. Afficher la liste à la demande sur le web enseignant. Garder le mobile dans son usage de consultation des supports en V1. Écarter le tableau transversal, les relances et les pourcentages par élève. | Oui, proposition retenue (5 déc.) | Oui |
| 11 | Que faire de la reprise des téléchargements exigée par N3 ? | Vérifier avant le lot la disponibilité du poids et la reprise sur les fichiers de classe, y compris après expiration de l'URL signée. Le poids visible existe pour les fichiers avec taille, la reprise mobile reste à démontrer et le code supprime les partiels en cas d'échec. Si un correctif est nécessaire, le livrer comme prérequis ciblé avec BIB/MOB ou dans un lot S séparé avant l'activation de COU-05. | Oui, proposition retenue (5 déc.) | Oui pour la livraison |

## 4. Solution proposée

La liste est chargée seulement lorsque l'enseignant choisit « Voir les ouvertures ». Le serveur retrouve classe et école depuis le support et la requête authentifiée. Il lit l'effectif éligible et y joint les traces encore valides de ce seul support. La liste des supports conserve sa réponse habituelle, sans liste nominative ni compteur. La permission d'en demander une peut être signalée par classe aux enseignants éligibles.

Sur le site et l'application, les actions définies en Q1 utilisent une variante POST de `/api/supports-cours/:id/ouvrir`. Elle reprend la résolution de l'adresse et les droits de lecture du GET existant. Le GET reste compatible avec les clients déjà distribués et ne déclenche pas de collecte. Le POST utilise l'authentification et la protection CSRF existantes sur le web, et l'identité de session sur le mobile. Il ne prend ni compte cible ni événement daté du client. Seuls les clients qui affichent la mention prévue en Q7 utilisent le POST. Une fois l'adresse obtenue, le serveur contrôle le réglage d'école, le rôle et l'éligibilité du compte avant d'enregistrer l'ouverture. En cas d'échec de l'écriture, l'adresse reste délivrée. Le diagnostic technique ne contient ni identifiant étudiant ni adresse signée.

`GET /api/supports-cours/:id/lecteurs`, authentifié et en `no-store`, renvoie les noms et statuts de l'effectif actuel après le contrôle spécifique Q3. L'absence de droit répond comme un identifiant inconnu. Le service traite les éventuels doublons d'inscription avant la jointure. Un étudiant d'une autre classe reste sans accès au support et à la liste.

```mermaid
sequenceDiagram
    participant E as Étudiant web ou mobile
    participant P as API Planner
    participant F as Fournisseur du fichier
    participant B as Base de l'école
    participant T as Enseignant de la classe
    E->>P: Action explicite, POST ouvrir
    P->>B: Vérifier le support, le droit et l'ouverture
    opt Document, après autorisation
        P->>F: Obtenir l'URL signée par le chemin existant
        F-->>P: URL
    end
    opt Adresse obtenue, collecte active et compte éligible
        P->>B: Conserver la première ouverture de la période
    end
    P-->>E: Adresse du support
    T->>P: GET lecteurs à la demande
    P->>B: Vérifier l'affectation et lire l'effectif avec les traces valides
    P-->>T: Statuts de la classe ou 404
```

### Esquisse des écrans

- **Enseignant, web** · Mes classes → classe → Supports → ligne « Chapitre 1 » → action distincte « Voir les ouvertures », même si le support est celui d'un coenseignant. Dialogue « Ouvertures enregistrées · Chapitre 1 ». Exemple fictif « Lina A. · Ouvert le 5 décembre » et « Sami B. · Aucune ouverture enregistrée ». Aide courte « Une ouverture indique que le support a été demandé dans Planner. » États de chargement, classe vide, erreur réessayable et retour au bouton à la fermeture.
- **Étudiant, web et mobile** · Mes cours → classe → Supports. Quand le suivi s'applique, la mention Q7 est lisible avant le clic web, avant l'ouverture d'un lien mobile ou avant la confirmation d'un téléchargement mobile. La fiche affiche le poids avant le téléchargement. Les écrans étudiants n'appellent jamais la route des lecteurs.
- grille de relecture d'un écran : à appliquer quand elle sera validée

## 5. Fichiers créés ou modifiés

Périmètre prévisionnel après visa. Les points de raccord exacts pour le réglage d'école et le retour au téléchargement relèvent des questions 8 et 11.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0102-lectures-support-cours.js`, `backend/models/LectureSupportCours.js`, registre des modèles | Créés / modifié | Table, clés et intégration dans le contexte d'école | < 100 lignes par nouveau fichier |
| `backend/services/cours/lecturesSupports.js`, `droits.js`, `supports.js`, `sections.js` et `backend/routes/espaceCoursRoutes.js` | Créé / modifiés | Règle de suivi, effectif, écriture, permission de l'action et routes | < 200 lignes par service de suivi ou route |
| Réglages de l'école et `backend/services/taches/periodiques.js` | Modifiés | Activation locale, purge par école et reprise après indisponibilité | Ajouts ciblés |
| `frontend/src/pages/EspaceClasse.jsx`, `hooks/useEspaceCours.js`, `services/espaceCours.js`, `components/espaceCours/{SectionCours,LigneSupport,OuverturesSupportDialog}.jsx` et traductions | Modifiés / dialogue créé | Appel à la demande, lien vers l'information, branchement du POST | Dialogue < 150 lignes |
| `mobile/src/api/donnees.js`, `mobile/src/app/cours/[classe].jsx`, `mobile/src/app/document/[id].jsx` et traductions | Modifiés | Mention et POST sur les actions retenues | Ajouts ciblés |
| `backend/tests/integration/espaceCours.test.js` ou suite dédiée, `frontend/tests/parcours/espaceCours.spec.cjs` et recette mobile | Modifiés / suite dédiée si nécessaire | Règles d'accès et parcours | Suite dédiée < 300 lignes |
| Fichier du module COU et fiche de session | Modifiés / créée | Critères et état après réalisation | Ajouts ciblés |

## 6. Données et migration

- **0102, réservée par le coordinateur le 5 déc.**, après le visa. Migration additive dans chaque base d'école, sous la responsabilité de COU. Proposition de table `LecturesSupportsCours` avec `id_support` vers `SupportsCours`, `id_user_etudiant` vers `Users`, et `ouvert_le` en temps serveur UTC. Aucun champ implicite de dernière modification. Clé unique sur (support, étudiant), index de purge par date et index de recherche par étudiant. Suppressions physiques en cascade avec le support ou le compte.
- La requête d'écriture protège la première date en cas de double clic ou de concurrence web/mobile. Quand la date est expirée selon Q6, la première nouvelle ouverture valide peut prendre le relais atomiquement. La purge par école efface uniquement les lignes toujours expirées. Le déplacement entre sections de la même classe conserve l'identifiant, tandis qu'un réépinglage crée son propre support et son propre suivi.
- Une base peuplée commence avec une table vide. Aucun ancien accès n'est déduit des journaux, des téléchargements locaux ou de StudyLib. L'ancien code peut tourner avec la table présente. Déployer table et serveur avant les clients et l'activation. La suppression ultérieure de la table exige une décision du chef et ne fait pas partie du retour arrière courant.

## 7. Sécurité, isolation et exigences produit

- **I-1 et EP-12.** Tables, autorisations et jointures résolues dans le contexte de l'établissement. Essai avec mêmes identifiants numériques, deux bases et requêtes alternées. L'accès aux données individuelles et l'export réglementaire éventuel passent par l'école, sans export nominatif dans l'écran de classe.
- **I-4 et I-5.** Les liens signés et les vérifications StudyLib restent sur leur chemin d'ouverture actuel. Aucun état de « vu » ni identifiant supplémentaire n'est envoyé au fournisseur ou à un site externe. Ouvrir un document depuis la Bibliothèque seule ne crédite aucune classe.
- **I-7, I-11, I-14 et I-16.** Réglage et purge dans le contexte de l'école. Exclure les données de « vu » des journaux applicatifs et de la télémétrie. Vérifier la rotation, l'accès aux sauvegardes et la remise en service après restauration selon Q6. Le client conserve la liste uniquement le temps d'afficher le dialogue et la vide au changement de compte ou de classe.
- **I-12.** Le mobile utilise le serveur du compte connecté et n'ajoute aucun cache nominatif ni file d'envoi. **EP-6 et EP-7.** Aucun relevé manuel, aucune notification ou relance issue du « vu ». **EP-13.** Aucun envoi sortant ajouté par COU-05.
- **Vie privée.** La loi marocaine 09-08 encadre notamment la finalité, la minimisation et la conservation (art. 3), les conditions du traitement (art. 4), l'information préalable (art. 5) et les droits de la personne (art. 7 à 9). Les formalités et l'information applicables à ce cas sont à faire valider en Q8–Q9. [Texte de la loi publié par la CNDP](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf), [formalités CNDP](https://www.cndp.ma/notifier-un-traitement/).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| EC-8 · Achèvement et progression, rapports de consultation | [Parité Moodle et Google Classroom](../../archives/plans/planner-multi-etablissements/14-parite-moodle-classroom.md#L24-L39) | Appliquée pour le « vu » par support, écartée en V1 pour le taux individuel proposé | L'enseignant voit le statut d'un support donné. Les journaux détaillés façon Moodle et le suivi transversal demandent une finalité supplémentaire. |
| EC-1 · Supports programmés | [Même étude](../../archives/plans/planner-multi-etablissements/14-parite-moodle-classroom.md#L24-L29) | Appliquée | Les dates et le masquage existants conditionnent l'enregistrement pour l'étudiant. |
| R10 / N3 · Poids et reprise | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L53-L55) | Appliquée | Le poids affiché avant téléchargement et la reprise après coupure sont des critères de livraison pour les chemins concernés (Q11). Reprendre un transfert ne crée pas de nouvelle ouverture pendant la période. |
| R12 · Communication officielle et accusé | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L54-L57) | Écartée du lot COU-05 | Le canal officiel relève de COM-02 et l'accusé existant des annonces de COU-12. La ressemblance proposée porte sur la consultation à la demande. |
| R9 / N2 · Appel hors ligne | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L104-L112), [étude EP-18](../qualite/etude-ep18-faible-equipement.md) | Écartée du relevé COU-05 | Le rattrapage hors ligne d'une présence a sa propre finalité. Ici l'étudiant peut lire sa copie locale et cette lecture n'est pas suivie. |
| M12 / N1 · Sobriété mesurée | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md#L78-L83) | Appliquée | Charger la liste d'un seul support au clic et mesurer l'effet sur l'application web. |

Le premier public est le supérieur, étape 3. La hiérarchie des groupes, les libellés traduits et les réglages d'école restent neutres par rapport au pays. L'ouverture à des mineurs est une décision séparée (Q9).

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | Un poste partagé de l'école permet l'ouverture dans le compte de l'étudiant. Le papier offre aussi l'accès au contenu, sans « vu ». La liste présente une absence d'enregistrement, sans en tirer de conclusion de présence ou de travail. | Ouvrir sur le web avec le compte étudiant. La distribution papier laisse la liste sans ouverture pour cet étudiant. Vérifier la séparation des comptes sur un même poste. |
| **B. Connexion lente ou coupée** | Tester en Slow 3G (400 kbit/s, 400 ms). Le téléchargement présente le poids avant l'action et reprend après coupure selon Q11. Une copie locale se lit hors ligne sans suivi ni synchronisation. Si l'enseignant est hors ligne, le dialogue indique qu'il faut réessayer après reconnexion. | Mesurer les octets transférés pour l'espace de cours et pour l'ouverture du dialogue, mesurer le premier chargement web s'il est modifié, inscrire les chiffres dans la PR (EP-19). Interrompre un transfert, le reprendre et vérifier l'unicité de l'accusé. |
| **C1. Salle avec écran et projecteur** | L'enseignant projette le support directement. La projection ne renseigne aucun « vu » individuel. La liste est réservée à sa consultation privée. | Ouvrir le support en compte enseignant et vérifier que cela ne modifie aucun statut étudiant. |
| **C2. Salle sans écran** | Distribuer le support imprimé. Aucune saisie de remplacement pour le « vu ». L'étudiant pourra ouvrir le support depuis son compte lorsqu'un poste sera disponible. | Consulter la même liste avant et après une distribution papier, puis après une ouverture authentifiée. |

## 8. Tests prévus

| Règle | Preuve attendue |
|---|---|
| Q1 · Activation explicite | La liste, le préchargement, le GET historique, la fiche mobile seule et la consultation Bibliothèque n'écrivent rien. Le clic web sur un lien et un document, y compris épinglé, ainsi que le lien et le téléchargement mobile déclenchent chacun le cas prévu. Vérifier zéro écriture si la signature échoue ou si l'accès est refusé, puis au plus une trace si le transfert s'interrompt après délivrance. |
| Q2 · Fréquence et hors ligne | Deux POST simultanés web/mobile sur le même couple donnent une ligne et une date stable. La lecture locale en mode avion fonctionne, sans appel ni rejeu au retour du réseau. |
| Q3 · Droits | Attendre 200 pour l'enseignant et le coenseignant du cours et groupe, y compris du groupe parent vers un sous-groupe. Attendre le même 404 que pour un support inconnu dans le sens inverse, pour un autre cours ou une autre classe, pour un simple responsable, un admin ou un étudiant de la classe ou extérieur. |
| Q4 · Effectif | Hiérarchie CM/TD/TP, inscriptions multiples, nouvel inscrit, changement de groupe, compte désactivé et ancien groupe. Seuls les comptes actifs et actuellement éligibles sont rendus une fois. Tester aussi l'étudiant muni d'un ancien lien. |
| Q5 · Minimisation | Réponse dédiée et modèle conformes à la liste de champs. Aucune donnée « vu » dans la liste des supports ou dans les réponses étudiantes. Vérifier l'absence d'export, de cache persistant et de journaux nominatifs du « vu ». |
| Q6 · Cycle de vie | Simuler l'horloge pour vérifier la limite de conservation, l'exclusion instantanée des traces expirées, la purge, la nouvelle ouverture après expiration, les cascades de suppression et la répétition de la purge. Tester une reprise après erreur, ainsi que l'effacement après restauration du jeu fictif. |
| Q7 · Information | La mention de suivi et le lien d'information de l'école sont lisibles au clavier et présents avant l'action sur web et mobile. Quand la collecte est désactivée, l'ouverture du support fonctionne et aucune trace n'est écrite. |
| Q8–Q9 · Activation et isolation | Deux écoles avec les mêmes identifiants, configurations opposées et requêtes mêlées. La lecture, l'écriture et la purge restent locales. Une classe dont l'éligibilité est incertaine ne collecte rien. Revue d'activation par l'école et son conseil avant ouverture, puis visa spécifique avant mineurs. |
| Dates et refus | Tester les dates de début et de fin incluses, puis le refus si la section est fermée, le document masqué ou le compte hors classe. Un enseignant peut encore prévisualiser un support fermé et une panne d'écriture du « vu » laisse l'accès autorisé possible. |
| Q10 · Dialogue | Action lisible au clavier, état vide, chargement, erreur et retour du focus. Aucun bouton de consultation côté étudiant ni sur le mobile prévu en V1. |
| Q11 · N3 | Poids affiché avant transfert sur un document déposé et un épinglé, coupure suivie d'une reprise avec un lien renouvelé si nécessaire, sans deuxième trace. Mesure en connexion lente. |

**Parcours de bout en bout.** Une enseignante publie un support dans une section. Un étudiant ouvre le document sur le web, un second confirme le téléchargement dans l'application et un troisième reçoit le support sur papier. L'enseignante ouvre le dialogue et voit deux ouvertures enregistrées et une absence d'enregistrement. Un étudiant et un enseignant d'une autre classe rejouent la lecture HTTP et obtiennent 404. Réutiliser le [parcours espace de cours](../../../frontend/tests/parcours/espaceCours.spec.cjs) et les [intégrations existantes](../../../backend/tests/integration/espaceCours.test.js) pour les entrées web et API. La partie mobile se prouve par une recette sur l'application avec deux comptes fictifs si le parcours web ne pilote pas l'application.

## 9. Étapes de livraison

1. **S · Conception.** Relecture par le coordinateur, arbitrages et visa du chef sur le plan, puis réservation de la migration par le coordinateur.
2. **S · Vérification N3.** Prouver le poids et la reprise sur les chemins concernés. Si besoin, livrer le correctif préalable convenu en Q11 et le vérifier sur web et mobile.
3. **M · Serveur.** Migration additive, réglage éteint, API, purge et tests d'intégration. Vérifier une installation neuve et une base contenant déjà des supports.
4. **M · Web et mobile.** Afficher l'information, relier les actions existantes, livrer le dialogue web, faire les parcours et les mesures. Activation par l'école éligible après le contrôle prévu en Q8–Q9.

## 10. Risques et retour arrière

| Risque | Mesure proposée |
|---|---|
| Assimilation de l'ouverture à une preuve de lecture | Libellé sur la délivrance de l'adresse et mention des accès papier, locaux et hors Planner. Pas d'effet sur l'assiduité ou la notation. |
| Usage de `gere` ou `modifiable` comme autorisation nominative | Règle distincte Q3, revue de chaque rôle et contrôle à chaque requête. |
| Trace prolongée par les reprises, les exports techniques ou une restauration | Première ouverture stable, vérification de l'expiration dès la lecture, purge par école, revue des sauvegardes. |
| Défaillance de suivi ou application ancienne | L'ouverture des supports reste possible par les deux chemins. Le relevé couvre les clients qui ont le parcours avec information et POST. |

En cas de problème, désactiver COU-05 dans l'école coupe la collecte et l'accès à la liste. L'ancienne version peut rouvrir les supports avec la table additive en place. Maintenir la purge par école pendant le retrait ou faire réaliser l'effacement approuvé avant la remise en service. Un retrait de la table est une migration distincte à faire viser.

## 11. Hors périmètre

Annonces COU-12, questions de la classe COU-04, achèvement COU-10, présence et évaluation, mesure du temps de lecture, suivi depuis la Bibliothèque, tableau transversal par étudiant, relances et notifications.
