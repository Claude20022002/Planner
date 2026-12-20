# QJE-14b · L’éditeur du Studio sur une page — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · exception de la sortie de ClassQuiz (QJE-14, réponse 18) |
| Branche | `doc/qje-14b-plan-court` pour la conception, puis `feat/qje-14b-editeur` pour le code |
| Rédigé par | Codex, le 19 décembre 2026 |
| **Validé** | **Visé par le chef (Claude20022002) le 20 déc. 2026, 16 h 49** : plan, maquette et les neuf réponses proposées au § 3, tels quels (« je valide tes propositions », sur le résumé du coordinateur) |

Références de décision : [plan QJE-14, § 3 à 6 et 9](qje-14-studio-forms.md), [plan court QJE-14a](qje-14a-modele.md) et [décisions du projet](../../plan/decisions.md) des 21 nov., 9 et 12 déc. État du code lu à `a59e5beb` (#555).

## 1. Objet et critère de « terminé »

Un enseignant auteur crée depuis sa banque un questionnaire non noté « Avis sur un atelier », compose trois sections et retrouve leur ordre, les questions et le saut après rechargement. Il fait le même déplacement au pointeur sans glisser, en glissant ou au clavier. Dans l’aperçu, deux réponses à une même question montrent deux chemins différents, sans création de session ni de copie. Le parcours se fait à 1440 et 390 px, en français, anglais et arabe RTL. Un quiz noté ancien s’édite dans les mêmes cartes et peut toujours être imprimé, ouvert, passé et corrigé. Quand les questionnaires de l’établissement sont fermés, le quiz noté se crée et s’utilise normalement. Le § 8 vérifie ces critères.

## 2. Ce qui existe

| Point | État livré |
|---|---|
| Banque et création | La banque appelle `studioAPI.lister`, présente des quiz et peut ouvrir une passation depuis une carte. Le dialogue propose création manuelle, IA et import. Le POST accepte désormais `nature` et `anonyme`. [MesQuiz.jsx](../../../frontend/src/pages/studio/MesQuiz.jsx), [NouveauQuizDialog.jsx](../../../frontend/src/components/studio/editeur/NouveauQuizDialog.jsx), [questionnaires.js](../../../backend/services/studio/questionnaires.js) |
| Édition | Onglets Questions, Réglages, Passations. Sur grand écran, la liste et la question sélectionnée occupent deux volets. Sur téléphone, l’un remplace l’autre. Flèches d’ordre, édition enregistrée par carte, médias et IA existent. L’ancien aperçu ouvre une session d’essai puis commence une tentative. [EditeurQuiz.jsx](../../../frontend/src/pages/studio/EditeurQuiz.jsx), [ListeQuestions.jsx](../../../frontend/src/components/studio/editeur/ListeQuestions.jsx), [EditeurQuestion.jsx](../../../frontend/src/components/studio/editeur/EditeurQuestion.jsx) |
| Contrat de 14a | Le détail fournit `nature`, `anonyme`, `sections`, `questions`. Les routes de sections existent côté serveur et restent à brancher dans le client. L’ajout d’une question l’insère en fin d’ordre global. L’ordre des questions et celui des sections attendent chacun la liste complète des identifiants. Le changement de section d’une question passe par sa modification. [studioApi.js](../../../frontend/src/services/studioApi.js), [studioQuizRoutes.js](../../../backend/routes/studioQuizRoutes.js), [sections.js du serveur](../../../backend/services/studio/sections.js) |
| Règles et aperçu | `validerSelonNature`, `verifierSauts`, `verifierSuite` et `calculerChemin` sont partagés. Le chemin s’arrête au premier saut rencontré dans une section, ou suit la suite de cette section. Le joueur noté a déjà des composants de réponse. `commencer` refuse une tentative de nature `questionnaire`, même si la création d’une session d’essai est permise. [typesQuestionnaire.js](../../../shared/quiz/studio/typesQuestionnaire.js), [sections.js partagé](../../../shared/quiz/studio/sections.js), [ReponseQuestion.jsx](../../../frontend/src/components/studio/reponses/ReponseQuestion.jsx), [tentatives.js](../../../backend/services/studio/tentatives.js) |
| Interrupteur | La liste filtre les questionnaires fermés et les écritures concernées renvoient 403 `QUESTIONNAIRES_FERMES`. Le détail auteur lit encore le document. La banque reçoit un tableau sans information de capacité, y compris quand il est vide. Le client expose le statut et le code dans `erreur.response.data.code`. [questionnaires.js](../../../backend/services/studio/questionnaires.js), [natureQuestionnaire.js](../../../backend/services/studio/natureQuestionnaire.js), [api.js](../../../frontend/src/services/api.js) |

## 3. Questions et réponses

Les propositions ci-dessous servent à lire la maquette. Les quatre réponses de 14a et les décisions du plan parent restent la base.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel écran sert de départ aux deux natures ? | Une seule banque. Quand l’école a accès aux questionnaires, « Créer » ouvre le choix entre « Quiz noté » et « Questionnaire non noté ». Pour le quiz, garder les départs manuel, IA et import. Pour le questionnaire vierge, demander le titre et montrer le rappel avant « Créer ». Adapter le libellé du choix et des cartes à leur nature. | Visée le 20 déc. | Banque |
| 2 | Comment masquer le choix non noté dès l’entrée et fermer un lien direct après désactivation ? | Autoriser deux ajustements ciblés de l’API du Studio, sans schéma. Lire la capacité de l’école sur un point de lecture authentifié du Studio en gardant la forme de la liste. Appliquer au détail non noté la même garde que pour les écritures. Tant que la capacité est inconnue, la création notée est utilisable. | Visée le 20 déc. | Interrupteur |
| 3 | Comment ajouter la première section sur une feuille déjà remplie ? | « Ajouter une section » demande son titre. La première section nomme le bloc existant, reprend ses questions et garde leur ordre conformément à 14a. L’action suivante ajoute un bloc vide à la fin. Afficher la conséquence avant la première création et permettre de renommer ensuite. | Visée le 20 déc. | Sections |
| 4 | Où placer une question ajoutée depuis le « + » sous une carte ? | Ouvrir une carte à cet endroit, avec le dernier type compatible de l’éditeur courant, ou « Choix unique » au premier ajout. Le placement est conservé au rechargement. Autoriser un champ de position facultatif dans le POST existant pour créer et ordonner dans une même transaction, en gardant l’ajout en fin d’ordre quand le champ est omis. | Visée le 20 déc. | Ajout sous une carte |
| 5 | Le déplacement couvre-t-il aussi le passage d’une section à l’autre ? | Oui, avec la même commande pour le glisser, le menu « Déplacer » et `Alt + ↑/↓` à la limite d’une section. Autoriser une écriture atomique de la section et de la position dans la route d’ordre existante. Si un saut deviendrait invalide, refuser le geste et montrer la règle et la cible à corriger. | Visée le 20 déc. | Déplacement entre sections |
| 6 | Que montre l’aperçu et quand se met-il à jour ? | Simuler la page vue par l’élève à partir des données enregistrées, avec un bouton « Recommencer ». Actualiser après enregistrement et signaler les modifications en attente. Pour le non noté, tester les deux chemins, les questions obligatoires du chemin et la fin simulée. Pour le noté, prévisualiser les questions et les sections séquentielles. Si l’essai noté complet avec correction doit rester accessible, le proposer sous un libellé distinct dans Passations. | Visée le 20 déc. | Aperçu |
| 7 | Où choisir l’anonymat et que faire si du texte libre existe déjà ? | Proposer « Nominatif » par défaut, avec le choix dans les réglages du questionnaire. Refuser en édition le passage en anonyme tant que des questions rédigées existent, les identifier et demander à l’auteur de les modifier. Autoriser le même contrôle sur le serveur, car 14a contrôle le type à l’écriture de chaque question mais pas au changement d’anonymat. Afficher l’explication validée au § 7.3 du plan parent. | Visée le 20 déc. | Anonymat |
| 8 | Quand une carte se ferme, que devient la saisie en cours ? | Ouvrir une carte à la fois, garder les brouillons en mémoire par carte quand on change de carte ou ouvre l’aperçu, et conserver « Enregistrer » et `Ctrl/Cmd+S` pour la carte active. Demander quoi faire des modifications lorsqu’on quitte l’éditeur. Utiliser le mouvement inverse comme action « Annuler » quand l’ordre courant le permet. | Visée le 20 déc. | Saisie, réorganisation |
| 9 | Quelles commandes garder visibles pour un questionnaire durant l’étape 14b ? | Garder Questions, Réglages et Aperçu. Dans les réglages, proposer les champs communs et l’anonymat. Réserver l’ouverture aux élèves et l’onglet Passations à 14c pour le non noté. Garder les médias déjà déposés en édition, réserver l’IA et l’impression au quiz noté et conserver le dialogue d’import de la banque. | Visée le 20 déc. | Barre et réglages |

## 4. Solution et maquette à montrer au chef

| Tâche de l’enseignant | Parcours proposé |
|---|---|
| Créer un questionnaire | Dans la banque, choisir le non noté, saisir le titre, lire le rappel (ni santé, ni religion, ni opinions politiques, ni origine, ni vie familiale) et ouvrir l’éditeur. La nature est fixée à la création. Les cartes du non noté donnent accès à « Obligatoire », au choix unique ou multiple, à la liste, à l’échelle, à la grille et au nombre. Le court et le long sont disponibles en nominatif. Réutiliser les bornes de 14a, dont l’échelle par défaut de 1 à 5 et une coche par ligne de grille. |
| Ajouter une section | Donner un titre et, si besoin, une description. Les entêtes restent visibles avec leurs cartes. Sur un questionnaire, régler la suite de la section sur « Section suivante », une section plus loin ou « Envoi ». Si une section est visée, expliquer le refus de la supprimer et indiquer de modifier le saut ou la suite. Sinon, annoncer où ses questions seront rattachées avant de la supprimer. |
| Poser un saut | Dans « Selon la réponse », pour un choix unique ou une liste, régler chaque option par son identifiant stable. Valeurs proposées : « Suite de la section », une section ultérieure ou « Envoi ». Un saut prend la main à la question où la réponse le déclenche. La suppression d’une option retire son saut du brouillon lors de la même sauvegarde. Un quiz noté garde ses dix types, son barème et ses sections séquentielles. |
| Réordonner au clavier | Focaliser la commande « Déplacer » d’une carte ou d’une section et utiliser `Alt + ↑/↓`, ou ouvrir la commande et choisir la destination. Le glisser natif depuis la poignée appelle le même déplacement. Après confirmation, le focus suit l’élément par identifiant et la position est annoncée. En cas de refus, conserver l’ordre confirmé, annoncer le motif et permettre de corriger la destination. |
| Prévisualiser | Sur grand écran, ouvrir l’aperçu au côté de la liste de cartes. À 390 px, le bouton l’ouvre au-dessus de l’éditeur, avec retour au bouton d’origine. Garder les réponses simulées en mémoire, retirer celles sorties du chemin quand un choix change et tester l’envoi local. Charger les médias à la demande. L’aperçu réutilise les composants de réponse réutilisables et le calcul de chemin partagé. |

**1440 px · édition et aperçu ouverts**

```text
+----------------------------------------------------------------------------------------+
| Retour à la banque    Avis sur un atelier · Questionnaire       [Aperçu : fermer]        |
| Questions | Réglages                                              Modifications gardées  |
+------------------------------------------------------+---------------------------------+
| [Ajouter une section]                                | Aperçu élève      [Recommencer] |
| Section 1 · Participation        [Déplacer] [Éditer] | Avis sur un atelier             |
| +--------------------------------------------------+ | Participation                   |
| | As-tu participé ?  [Choix unique v]   [Déplacer] | | As-tu participé ? (obligatoire) |
| | [x] Obligatoire                                 | | ( ) Oui                         |
| | Selon la réponse                                | | (x) Non                         |
| | Oui [Suite de la section v]  Non [3. Suite v]    | |                     [Suivant]   |
| |                                    [Enregistrer]| |                                 |
| +--------------------------------------------------+ |                                 |
| [Ajouter une question]                               |                                 |
| Fin de section [Section suivante v]                  |                                 |
| Section 2 · Retour                   [Déplacer]      |                                 |
| [Comment évalues-tu l’atelier ? · Échelle 1–5]        |                                 |
| [Ajouter une question]                               |                                 |
| Section 3 · Suite                    [Déplacer]      |                                 |
| [Quel format préfères-tu ? · Liste déroulante]        |                                 |
| [Ajouter une question]                               |                                 |
+------------------------------------------------------+---------------------------------+
```

**390 px · édition et aperçu au-dessus de l’éditeur, deux états successifs**

```text
+--------------------------------+   +--------------------------------+
| Retour à la banque             |   | Aperçu élève       [Fermer]    |
| Avis sur un atelier            |   | Avis sur un atelier            |
| Questionnaire        [Aperçu]  |   | Participation                  |
| Questions | Réglages           |   | As-tu participé ?              |
| [Ajouter une section]          |   | ( ) Oui   (x) Non              |
| Participation      [Déplacer]  |   | [Recommencer]       [Suivant]  |
| As-tu participé ?              |   +--------------------------------+
| Choix unique       [Déplacer]  |
| [x] Obligatoire                |
| Selon la réponse               |
| Oui [Suite de la section v]    |
| Non [3. Suite v]               |
| [Enregistrer]                  |
| [Ajouter une question]         |
| Fin [Section suivante v]       |
| Retour · Échelle 1–5           |
| Suite · Liste déroulante       |
+--------------------------------+
```

Sur « Suivant » dans l’aperçu, « Non » affiche directement la section « Suite ». « Oui » affiche d’abord « Retour ». La barre du **quiz noté** affiche également « Imprimer », « Ouvrir une passation » et l’accès à Passations.

Appliquer la charte Planner avec l’encre ardoise, le bleu nuit de la marque, le focus visible, des transitions conformes à la préférence de mouvement et une action principale par contexte. Nommer les commandes et les poignées, assurer des cibles de 44 px au toucher et pour l’action principale, suivre l’ordre de lecture dans le DOM et la tabulation, et annoncer les statuts sans déplacer le focus. En RTL, employer des propriétés logiques et isoler les titres de sens mixte avec `dir="auto"`. Les flèches verticales gardent le sens de l’ordre et les flèches de navigation horizontale suivent la langue. Tous les textes de l’éditeur, dont les annonces et les refus, passent par les catalogues FR/EN/AR. [Règles d’interface](../../plan/regles-interface.md)

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant U as Éditeur
    participant S as API du Studio
    E->>U: Réordonner une carte ou une section
    U->>S: Enregistrer l’ordre proposé
    alt Mouvement accepté
        S-->>U: Ordre confirmé
        U-->>E: Focus sur l’élément déplacé et annonce de la position
    else Saut devenu impossible
        S-->>U: Refus de la règle
        U-->>E: Ordre conservé et correction indiquée
    end
    E->>U: Choisir une réponse dans l’aperçu
    U->>U: Calculer le chemin et afficher sa suite
```

## 5. Lots de fichiers du futur code

Chaque ligne donne un seul lot propriétaire des fichiers cités. Le coordinateur désigne les personnes après visa. Chemins de l’éditeur abrégés sous `frontend/src/components/studio/editeur/`. Fichiers sous 300 lignes, contrôleurs et routes sous 200.

| Lot | Fichiers à créer ou modifier et responsabilité |
|---|---|
| A · Banque et entrée | `frontend/src/pages/studio/MesQuiz.jsx`, `NouveauQuizDialog.jsx` : choix de nature, rappel, actions de banque selon la nature et disponibilité. |
| B · Page et réglages | `frontend/src/pages/studio/EditeurQuiz.jsx`, `OngletsQuiz.jsx` : composition, barre, navigation, réglages et conservation des autres entrées du quiz. |
| C · Cartes et types | `ListeQuestions.jsx`, `EditeurQuestion.jsx`, `ChampsChoix.jsx`, `ChampsSaisie.jsx`, `ChampsQuestionnaire.jsx` (nouveau), `frontend/src/components/studio/{outils.js,typesQuestion.jsx}` : rendu, brouillons, valeurs initiales et saisie par nature, caractère obligatoire et sauts par option. |
| D · Sections et ordre | `SectionEditeur.jsx`, `CommandeDeplacement.jsx`, `ordreEditeur.js` et `ordreEditeur.test.js` (nouveaux) : sections, destinations, ordre et focus de la carte ou de la section. |
| E · Aperçu local | `ApercuEditeur.jsx`, `apercuEditeur.js` et `apercuEditeur.test.js` (nouveaux) : rendu local, réponses simulées et réutilisation de `frontend/src/components/studio/reponses/ReponseQuestion.jsx` et des champs qu’il expose. Les champs propres au non noté vivent dans l’aperçu tant qu’aucun parcours élève ne les réutilise. |
| F · Contrat Studio | `frontend/src/services/studioApi.js` : brancher les routes de sections. Selon les réponses 2, 4, 5, 7, propriétaire unique aussi de `backend/routes/studioQuizRoutes.js`, `backend/services/studio/{questionnaires.js,natureQuestionnaire.js}` et `backend/tests/integration/questionnairesNature.test.js` pour les seuls compléments approuvés. |
| G · Traductions et parcours | `frontend/src/i18n/{studio.fr.js,studio.en.js,studio.ar.js,index.js,studioEditeur.test.js}`, `frontend/tests/parcours/{questionnaireEditeur.spec.cjs,studioQuiz.spec.cjs}` : libellés et refus FR/EN/AR, vérification de leur parité et recette de l’enseignant. |

## 6. Données et migration

Le lot s’appuie sur 0084 et le contrat de QUI. Aucune migration 14b. Les quiz anciens ont une section implicite avec `id_section` vide, visualisée sans créer de ligne lors de la lecture. La première section explicite reprend ce contenu. Pour les questions, viser l’identifiant de section voulu plutôt que compter sur le défaut de l’API, qui choisit la dernière section explicite. Garder l’import v1 et le critère v2 visé par 14a. Les ajouts et déplacements composés dépendent du visa sur les questions 4 et 5.

## 7. Droits, refus et connexion

- **I-1, EP-12 et rôle.** L’auteur enseignant édite dans le Studio de son école. Le contrôle 404 hors auteur et l’isolation côté serveur s’appliquent aux sections et aux écritures. La prévisualisation locale n’envoie que les lectures de médias demandées au Studio. L’administration est prévue en 14e.
- **EP-4 et interrupteur.** Masquer les questionnaires dans la liste et le choix de création quand l’école les ferme. Pour un lien non noté ou une fermeture après ouverture de la page, traiter le 403 `QUESTIONNAIRES_FERMES` sur le code métier. Expliquer que les questionnaires sont désactivés pour l’établissement, bloquer de nouvelles écritures, garder la saisie dans la page ouverte et offrir le retour à la banque. S’appuyer sur la lecture et la garde proposées en question 2. Les autres 403 gardent leur sens. Tester la création notée, l’édition, l’import v1, l’essai visuel et l’ouverture notée quand l’interrupteur est éteint.
- **Écritures.** Sérialiser les écritures qui changent l’ordre dans une même vue. Mettre à jour depuis l’ordre confirmé par le serveur. Après un résultat réseau incertain, relire l’état avant une reprise pour éviter un doublon. Préserver le brouillon et le focus quand la tentative échoue. Tout complément de route conserve les contrôles d’auteur, de nature et de saut en avant.
- **EP-13, EP-16, EP-19.** Aperçu sans service tiers, sans session et sans copie. Vérifier les trois langues et le RTL, dont l’arabe via le mode de recette existant `hp.lang`. Mesurer dans la PR les octets transférés et les requêtes au premier chargement de l’éditeur, puis à l’ouverture de l’aperçu, avec les médias comptés à part. Réutiliser les composants et jetons existants.

## 7 bis. Ce que disent les études

Le supérieur sert de premier terrain de recette, avec un atelier fictif. Les intitulés de sections, la langue et les formats restent utilisables quel que soit le pays ou le profil d’école. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).

| Ligne | Application ici |
|---|---|
| M5, M13 | Vérifier le 404 hors auteur et les requêtes de l’aperçu. Aucun service extérieur. |
| M12, N1 | Mesurer le chargement web et différer les médias. |
| M17, M18 | Cas d’usage du supérieur, sans format national ni pays codé. |
| R9, N2, R10, N3 | La synchronisation hors ligne de l’appel et la reprise des téléchargements de supports relèvent d’autres parcours. Ici, préserver la saisie locale en cas de coupure et vérifier la reprise d’une écriture. |

## 7 ter. EP-18, tous les contextes

| Contexte | Réponse et preuve |
|---|---|
| A · Élève sans appareil | L’enseignant peut imprimer le quiz noté et utiliser le parcours existant de copie saisie. Questionnaire non noté : préparation par l’auteur seulement en 14b, aucune passation élève. Vérifier l’impression notée et la copie saisie existante. |
| B · Slow 3G (400 kbit/s, 400 ms) ou coupure | Mesurer le chargement. Sur une page déjà ouverte, les données chargées et le brouillon restent consultables. L’aperçu sans média réseau fonctionne sur la version chargée. Enregistrer exige une connexion et une reprise explicite après vérification de l’état sur le serveur. Simuler la coupure pendant un déplacement et un ajout. |
| C · Projecteur (C1) ou salle sans équipement (C2) | Le direct noté reste utilisable avec projecteur, la feuille notée sur papier sans équipement. L’aperçu de 14b sert à la préparation de l’enseignant. Rejouer direct et impression. |

## 8. Tests de livraison

| Niveau | Cas à couvrir |
|---|---|
| `node:test` du frontend, `npm run test:unit` | `ordreEditeur.test.js` : ordre global complet, regroupement par section, section implicite, déplacement équivalent quel que soit le geste, blocage de cible et conservation de l’ordre en cas de refus. `apercuEditeur.test.js` : suite par défaut, saut de choix unique et de liste, envoi, modification d’une réponse et retrait des réponses hors chemin, obligatoire du chemin uniquement, projection du quiz en ordre séquentiel. Vérifier la parité des clés FR/EN/AR de l’éditeur. |
| Playwright, `questionnaireEditeur.spec.cjs` | « Créer trois sections et essayer deux chemins sans créer de passation » à 1440 et 390 px. « Déplacer une question et une section au clavier, au toucher sans glisser et par glisser natif à la souris », vérifier le focus, l’annonce et l’ordre après rechargement. « Conserver les saisies sur coupure et expliquer un saut refusé », « Masquer le non noté à l’arrêt, garder le quiz noté utilisable ». Compter les requêtes à l’ouverture d’aperçu et s’assurer qu’il n’appelle aucune route d’écriture. Rejouer la recette en anglais et en arabe RTL, tester axe-core et vérifier les annonces avec un lecteur d’écran. |
| Régression, `studioQuiz.spec.cjs`, `quizDirect.spec.cjs`, `sondage.spec.cjs` | Quiz noté déjà en banque, aperçu local, import v1, impression sans correction, passation mobile et ordinateur, résultats et direct notés. Le sondage de classe garde son parcours. Si l’API change, ajouter les preuves de compatibilité des anciens appels, de refus hors auteur et d’absence d’écriture partielle aux tests d’intégration de 14a. |

## 9. Étapes de livraison

1. Montrer les deux maquettes et obtenir le visa du chef sur le plan et les questions du § 3. Commiter la conception validée avant tout code.
2. Sur `feat/qje-14b-editeur`, brancher le contrat et la banque, puis les cartes et sections, puis les déplacements et l’aperçu. Terminer par les recettes FR/EN/AR et remplir la grille RI § 9 dans la PR.
3. Livrer 14b avant 14c.

## 10. Risques et retour arrière

L’ordre global des questions peut différer de l’ordre des cartes groupées. Tester réouverture, impression et passation notée sur un document à sections, puis vérifier qu’une suppression ou un déplacement refusé ne laisse aucune carte au mauvais endroit après rechargement. La fermeture de l’interrupteur retire l’accès aux questionnaires. Face à une régression du quiz noté, rétablir l’interface précédente par retour du changement applicatif et conserver 0084. Vérifier le rendu des quiz comportant déjà des sections, car l’ancienne page les présente à plat.

## 11. Hors périmètre

Ouverture, diffusion et réponse des élèves au questionnaire, sections en pages dans le joueur réel noté, conservation et modification des réponses (14c). Synthèse, résultats et exports de réponses (14d). Droits de l’administration et ciblage de plusieurs classes (14e). Évaluation des enseignements (14f). Interface d’activation de l’interrupteur, dépôts de fichiers par les répondants et reprise du sondage COU-01.
