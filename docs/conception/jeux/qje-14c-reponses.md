# QJE-14c · Répondre à un questionnaire — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · exception de la sortie de ClassQuiz (QJE-14, réponse 18) ; aucun chantier de plus |
| Branche | `doc/qje-14c-plan-court` (ce plan) ; le code, ensuite, sur `feat/qje-14c-reponses` |
| Accord | le chef, 26 déc. 2026 (MOB-25, question 7) : lancer QJE-14c, son plan court lui étant soumis avant tout code |
| Migration | 0085, réservée le 22 nov. ; son contenu se valide avec ce plan |
| Rédigé par | Claude Code, le 2026-12-26 |
| **Validé** | par le chef (Claude20022002), le 2026-12-26 : « Je valide tes propositions », les neuf propositions du § 3 et la migration 0085 avec `id_cours` |

Plan parent : [QJE-14](qje-14-studio-forms.md) (21 nov., 24 réponses). Livrés : [14a](qje-14a-modele.md) (modèle, 0084) et [14b](qje-14b-editeur.md) (éditeur). Code lu sur `main` à `a613c75af`. **Aucun code dans ce lot de plan.**

## 1. Objet et critère de « terminé »

Aujourd'hui, un enseignant écrit un questionnaire et personne ne peut y répondre : le serveur refuse avec `REPONSE_NON_OUVERTE`. 14c ouvre les réponses.

**Terminé** quand, sur une école dont l'interrupteur est allumé :

- un enseignant ouvre un questionnaire à une de ses classes, avec une date de fin ;
- l'étudiant le trouve dans « À remplir » (page Quiz et page du cours), y répond une fois depuis le site ou depuis le téléphone, et le serveur refait lui-même le chemin des sections et des sauts ;
- en anonyme, aucune table, aucun écran et aucune route de l'école ne relie une réponse à un étudiant ;
- en nominatif, l'étudiant peut corriger sa réponse tant que c'est ouvert, si l'auteur l'a permis ;
- l'auteur lit une synthèse par question ; un collègue reçoit 404 ;
- 12 mois après la fermeture, les réponses ont disparu, dans chaque école, même si l'interrupteur a été éteint entre-temps ;
- les quiz notés ne changent pas.

## 2. Ce qui existe, et les écarts avec le plan d'ensemble

**Repris tel quel** : `calculerChemin`, `ecarterHorsChemin` et `obligatoiresManquants` ([sections.js](../../../shared/quiz/studio/sections.js)) ; la copie figée des questions, des sections, de la nature et de l'anonymat sur la passation ([sessions.js](../../../backend/services/studio/sessions.js)) ; l'interrupteur ([natureQuestionnaire.js](../../../backend/services/studio/natureQuestionnaire.js)) ; la double écriture du sondage COU-01 ([sondages.js](../../../backend/services/cours/sondages.js)) ; l'ouverture d'une page du site par le téléphone, déjà connectée ([ouvrir.js](../../../mobile/src/espaces/ouvrir.js)).

**Écarts trouvés en comparant le plan d'ensemble au code livré.** Chacun a sa réponse dans ce plan.

| N° | Le plan d'ensemble dit | Le code fait | Ce que fait 14c |
|---|---|---|---|
| E1 | l'effacement passe par « la tâche quotidienne qui purge déjà le Studio » | `purgerStudio` est lancée sans contexte d'école ([server.js](../../../backend/server.js)) : elle ne parcourt pas les écoles servies | une purge à part, école par école, comme `purgerRemisesStageDesEcoles` |
| E2 | effacement 12 mois après la fermeture | fermer à la main change `statut` sans écrire de date ; `close_le` garde la date prévue | `fermeture`, déjà en base, reçoit l'instant réel de la fermeture ; la purge ne lit qu'elle |
| E3 | l'anonymat est figé dès la première réponse | `refuserAnonymeFige`, `supprimerSession` et `supprimerQuestionnaire` ne comptent que `TentativesQuiz` | les trois comptent aussi `ParticipationsAnonymes` ; sans cela, un questionnaire anonyme déjà rempli se supprimerait avec ses réponses |
| E4 | le serveur exige les questions obligatoires du chemin | une grille vide (`{}`) ou un texte fait d'espaces compte comme une réponse | la règle partagée exige toutes les lignes d'une grille et un texte non vide ; l'aperçu de l'éditeur en profite |
| E5 | trois types nouveaux | `verifierForme` (tentatives) ignore `liste_deroulante`, `echelle_lineaire` et `grille_choix`, et ne vérifie pas qu'une option existe ; `vueEtudiant` ne rend pas leurs choix | une vérification et une vue propres aux questionnaires ; celles des quiz notés ne changent pas |
| E6 | le plafond de 3 notifications par jour est dans 14e | les notifications commencent en 14c | le plafond arrive avec elles, dans 14c |
| E7 | les élèves de la classe répondent et sont prévenus | le droit de répondre suit l'année en cours (`groupesDeLAnnee`) ; `etudiantsDeLaPassation` ne filtre pas l'année | une seule règle, celle de l'année, pour prévenir, compter et répondre |
| E8 | le questionnaire paraît dans l'espace de la classe | une passation connaît son groupe, pas son module ; un espace de classe est un couple (module, groupe) | `id_cours` sur la passation (question 3) |
| E9 | les médias des questions s'affichent | la route des médias exige une tentative ; un anonyme n'en a pas | une route de média propre au questionnaire, avec le même contrôle d'accès |
| E10 | les résultats du Studio sont à l'auteur | `resultatsSession`, le CSV des scores, la note à la main et la copie saisie calculeraient 0 % sur un questionnaire ; « Mes quiz passés » le listerait avec un score | ces fonctions refusent ou ignorent un questionnaire |
| E11 | les journaux binaires relient réponse et participation pendant 30 jours | deux sauvegardes quotidiennes comparées le permettent aussi, et MySQL garde sur chaque ligne le numéro interne de sa transaction | question 7 |

**Une précision de 14b à garder** : un saut agit à la question qui le déclenche, et non à la fin de la section. Les questions suivantes de la même section sortent du chemin. Le chef a visé ce comportement le 20 déc.

## 3. Questions et réponses

Les 24 réponses du 21 nov., celles de 14a et de 14b, et l'accord du 26 déc. ne sont pas reposés. En particulier : sur le téléphone, l'étudiant répond par la page du site (réponse 19) ; l'écran natif reste à QJE-03.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | La synthèse par question vient-elle de 14c ou de 14d ? Le plan d'ensemble la range en 14d. | **De 14c**, en chiffres : le serveur la calcule avec sa règle d'anonymat, le site l'affiche en liste simple, et le lot E de MOB-25 la lit sans attendre 14d. 14d garde les graphiques, le tableau par répondant, le CSV et l'Excel. | oui, comme proposé (26 déc.) | API, lot E |
| 2 | En anonyme, quand l'auteur voit-il la synthèse ? S'il la regarde avant et après l'envoi d'un étudiant, il en déduit sa réponse. | **Après la fermeture seulement.** Avant, il voit le nombre de réponses. Un questionnaire anonyme fermé ne se rouvre pas, sinon la comparaison redevient possible. En nominatif, la synthèse se lit à tout moment. | oui, comme proposé (26 déc.) | Synthèse, fermeture |
| 3 | Ajouter le module (`id_cours`) à la passation, dans la 0085 ? | **Oui**, facultatif. Le questionnaire paraît alors dans le bon espace de classe, et la notification ouvre cet espace, sur le site comme dans l'application déjà installée. Sans lui, il paraîtrait dans tous les modules du groupe. | oui, comme proposé (26 déc.) | 0085 |
| 4 | Le seuil de 3 vaut-il aussi pour chaque question ? Après un saut, une section peut n'avoir qu'un seul répondant, même si dix étudiants ont envoyé. | **Oui, en anonyme** : une question qui a 1 ou 2 réponses affiche « Pas assez de réponses », sans chiffre. | oui, comme proposé (26 déc.) | Synthèse |
| 5 | Que fait un étudiant sans téléphone ni ordinateur ? | Il répond sur un **poste de l'école**, avec son compte : rien ne reste sur le poste après l'envoi ou la déconnexion. La saisie d'une feuille par l'enseignant n'est pas dans 14c ; en anonyme, elle dirait à l'enseignant qui a répondu quoi. | oui, comme proposé (26 déc.) | EP-18 |
| 6 | Que devient une réponse nominative quand le compte de l'étudiant est anonymisé (loi 09-08) ? | **Effacée aussitôt**, sans attendre les 12 mois : un texte libre peut contenir son nom. Une réponse anonyme reste, puisqu'on ne sait pas à qui elle est. | oui, comme proposé (26 déc.) | Données |
| 7 | L'exploitant peut relier réponse et participation par d'autres voies que les journaux binaires (écart E11). Le chef a accepté 30 jours ; le numéro de transaction, lui, dure autant que la réponse, soit 18 mois au plus. | **L'accepter et l'écrire.** Il faut les droits d'administration du serveur ou la clé des sauvegardes. L'école, l'enseignant et l'export n'y ont pas accès. La phrase de l'éditeur devient : « Anonyme pour l'école, l'enseignant et l'export. Seul l'exploitant du serveur, avec un accès technique, pourrait faire un rapprochement. » | oui, comme proposé (26 déc.) | Texte affiché |
| 8 | Livrer les sections en pages dans les quiz notés, prévues dans 14c, en même temps ? | **Non, dans une seconde PR** (14c-2). Elles touchent l'épreuve notée et ne servent pas aux réponses ; les séparer évite de faire attendre le lot E. | oui, comme proposé (26 déc.) | Ordre |
| 9 | Après 12 mois, que reste-t-il ? | **Rien de la passation** : réponses, participations et passation sont supprimées. Le questionnaire reste dans la banque de l'auteur. La date d'effacement s'affiche dès l'ouverture. | oui, comme proposé (26 déc.) | Purge |

Décidé dans ce plan, réversible et interne au module (au coordinateur) : les noms de fichiers et de routes ; l'ouverture immédiate seulement, sans ouverture programmée ; le verrou de la passation à l'envoi ; le brouillon gardé dans l'onglet.

## 4. Solution

### 4.1 Ouvrir

L'enseignant choisit une de ses classes (obligatoire, réponse 4), une date de fin (obligatoire, proposée à 2 semaines, au plus 6 mois après l'ouverture) et, en nominatif, « L'étudiant peut modifier sa réponse ». « Prévenir la classe » est coché.

Le serveur rejoue les règles des sections et des sauts, refuse une question rédigée en anonyme, fige la copie, écrit `ouverture` (maintenant), `close_le` (le jour choisi) et `fermeture` (la fin de ce jour, dans le fuseau de l'école).

La date de fin se repousse tant que le questionnaire est ouvert, dans la limite des 6 mois. Fermer plus tôt écrit l'heure réelle dans `fermeture`.

### 4.2 Répondre

```mermaid
sequenceDiagram
    participant E as Étudiant (site, ou page du site ouverte par l'application)
    participant S as Serveur
    participant B as Base de l'école
    E->>S: ouvrir depuis « À remplir », le code ou le QR
    S->>S: interrupteur, année et classe, ouvert, déjà répondu ?
    S-->>E: sections, questions, « Anonyme » ou « Nominatif »
    Note over E: une section par page ; brouillon dans l'onglet
    E->>S: envoyer toutes les réponses
    S->>S: vérifie chaque réponse, refait le chemin,<br/>écarte le reste, exige les obligatoires du chemin
    S->>B: verrouille la passation, relit l'heure et le statut
    alt anonyme
        S->>B: ParticipationsAnonymes (étudiant), puis ReponsesAnonymes (réponse)
    else nominatif
        S->>B: TentativesQuiz, rendue, sans correction ni points
    end
    S-->>E: « Réponse envoyée »
```

- **Le client n'est jamais cru.** Il calcule le chemin pour l'affichage ; le serveur le recalcule sur la copie figée. Une option inconnue, une note hors de l'échelle ou une ligne de grille inconnue est refusée (400). Une réponse hors du chemin est écartée sans erreur.
- **Contrôle strict des entrées** (règle du chef, 28 déc. 2026 : tout ce qui vient d'un client se contrôle, sans confiance). Chaque route de 14c a une liste fermée de champs : un champ en trop, un mauvais type, un identifiant ou un filtre mal écrit est refusé (400), sans rien écrire. Une réponse à une question absente de la passation est refusée aussi ; elle était ignorée jusque-là. Un nombre s'écrit en décimal ordinaire, virgule ou point.
- **Une seule réponse.** En anonyme, la clé (passation, étudiant) refuse la seconde, et la transaction n'écrit alors rien. En nominatif, la table n'a pas de clé unique : la passation est verrouillée pendant l'envoi.
- **Fermeture.** L'heure est relue après le verrou : un envoi arrive avant la fermeture ou reçoit `QUESTIONNAIRE_FERME`.
- **Coupure pendant l'envoi.** Le brouillon reste. Si l'étudiant renvoie et que la première réponse était arrivée, le serveur dit `DEJA_REPONDU` et l'écran affiche « Votre réponse est déjà enregistrée ».
- **Brouillon.** Il est gardé dans l'onglet (`sessionStorage`), sous le compte et la passation, et effacé à l'envoi et à la déconnexion. Sur un poste partagé, le suivant ne le lit pas.
- **Avant la première question**, l'étudiant lit l'une des deux phrases du plan d'ensemble (§ 7.2), le nom de l'auteur et la date de fin.
- **Modifier** (nominatif, si permis) : la même ligne est remplacée, sans historique.

### 4.3 Depuis le téléphone

« À remplir » paraît dans l'écran du cours, **sous la prochaine séance, à côté des sondages ouverts**. Cette partie se code après la fusion de MOB-24 lot A (#702), qui refait cet écran sans onglets. Toucher une ligne ouvre la page du site dans le navigateur intégré, déjà connectée. Le scanner ouvre déjà `/quiz/code/<code>`. La notification porte `/mes-cours/<cours>/<groupe>`, un lien que les versions installées de l'application savent ouvrir. Un lien nouveau les mènerait à la liste des alertes.

### 4.4 Synthèse par question : le contrat du lot E

`GET /api/studio-quiz/sessions/:id/synthese`, pour l'auteur seul ; 404 pour tout autre compte.

```json
{
  "session": { "id_session": 12, "titre": "Avis sur un atelier", "anonyme": true, "ouverte": false, "close_le": "2027-01-15", "efface_le": "2028-01-16" },
  "reponses": 18,
  "effectif": 24,
  "etat": "visible",
  "questions": [
    { "id_question": 1, "type": "choix_unique", "enonce": "…", "reponses": 18, "etat": "visible",
      "options": [{ "id": "o1", "texte": "Oui", "nombre": 11 }] },
    { "id_question": 4, "type": "echelle_lineaire", "enonce": "…", "etat": "pas_assez" },
    { "id_question": 5, "type": "grille_choix", "enonce": "…", "reponses": 18, "etat": "visible",
      "lignes": [
        { "id": "l1", "texte": "Salle", "etat": "visible", "colonnes": [{ "id": "c1", "texte": "Bien", "nombre": 12 }, { "id": "c2", "texte": "Mal", "nombre": 6 }] },
        { "id": "l2", "texte": "Matériel", "etat": "pas_assez" }
      ] }
  ]
}
```

- `etat` de la passation : `visible`, `apres_fermeture` (anonyme encore ouvert) ou `pas_assez` (moins de 3 réponses anonymes). Hors `visible`, `questions` est absent : le client n'a rien à cacher.
- `etat` d'une question, et d'une ligne de grille : `visible` ou `pas_assez`. En anonyme, une question ou une ligne qui a 1 ou 2 réponses est `pas_assez` et ne porte **aucun nombre**, pas même `reponses` (question 4 du § 3).
- Par type : un nombre par option (choix, liste), par note (échelle) ou par ligne et colonne (grille) ; minimum, médiane, maximum et répartition (nombre) ; les textes, sans nom, en nominatif.
- La synthèse ne lit jamais les participations avec les réponses. `effectif` compte la classe ; aucune route ne donne la liste de ceux qui ont répondu ou non en anonyme.

### 4.5 Routes

| Route | Pour | Rôle |
|---|---|---|
| `POST /api/studio-quiz/questionnaires/:id/sessions` | auteur | ouvrir ; `REPONSE_NON_OUVERTE` disparaît |
| `PUT /api/studio-quiz/sessions/:id` | auteur | repousser la fin, fermer, rouvrir (nominatif, dans les 6 mois) |
| `GET /api/studio-quiz/sessions/:id/synthese` | auteur | § 4.4 |
| `POST /api/passations/rejoindre` | étudiant | rend `nature` et l'identifiant ; la page Quiz ouvre alors le questionnaire |
| `GET /api/questionnaires/a-remplir` | étudiant | ouverts dans ses classes, avec « déjà répondu » ; filtre facultatif par module et groupe |
| `GET /api/questionnaires/:idSession` | étudiant | sections, questions, et sa réponse s'il peut la modifier |
| `POST` et `PUT /api/questionnaires/:idSession/reponses` | étudiant | envoyer ; modifier |
| `GET /api/questionnaires/:idSession/medias/:idMedia` | étudiant | image ou son d'une question de cette passation |

Refus codés (EP-4) : `QUESTIONNAIRES_FERMES`, `QUIZ_AUTRE_CLASSE` (403), `QUESTIONNAIRE_FERME`, `DEJA_REPONDU`, `MODIFICATION_INTERDITE`, `REOUVERTURE_INTERDITE` (409), `OBLIGATOIRE_MANQUANT` (avec les questions), `REPONSE_INVALIDE`, `DATE_DE_FIN`, `CLASSE_REQUISE` (400).

### 4.6 Notifications

« Nouveau questionnaire » part après la transaction, aux étudiants actifs de la classe pour l'année en cours, si la case est cochée. Au plus 3 par jour civil et par étudiant, tous auteurs confondus. Au-delà, le questionnaire paraît dans « À remplir » sans notification, et l'auteur lit « 5 étudiants n'ont pas été prévenus : ils ont déjà reçu 3 questionnaires aujourd'hui ». Aucun courriel, aucune relance.

### 4.7 Interrupteur et effacement

- **Éteint** : « À remplir » est vide, et ouvrir, répondre, modifier ou lire la synthèse rend 403 `QUESTIONNAIRES_FERMES`. Rien n'est effacé pour autant. Aucun écran ne l'allume.
- **Purge quotidienne**, école par école, sous verrou, **même interrupteur éteint** : elle supprime les passations de nature `questionnaire` dont `fermeture` date de plus de 12 mois. Les clés en cascade emportent réponses, participations et copies. Un quiz noté n'est jamais visé.
- Les sauvegardes gardent ensuite les données effacées jusqu'à leur propre fin (30 jours au plus). Une base restaurée passe la purge avant de rouvrir.

## 5. Fichiers créés ou modifiés

`questionnaires.js` compte déjà 374 lignes et `natureQuestionnaire.js` 292 : 14c n'y ajoute que des appels, ses règles vont dans des fichiers neufs.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0085-reponses-questionnaires.js` | créé | § 6, `up` et `down` | 60 lignes |
| `backend/models/studio.js`, `definitions.js`, `index.js` | modifiés | deux modèles, `id_cours` | ajouts courts |
| `shared/quiz/studio/reponsesQuestionnaire.js` | créé | vérifier une réponse par type, vue de l'étudiant | 160 lignes |
| `shared/quiz/studio/sections.js` | modifié | réponse présente : grille complète, texte non vide (E4) | + 10 |
| `shared/quiz/studio/datesQuestionnaire.js` | créé | date proposée, limite de 6 mois, date d'effacement | 50 lignes |
| `backend/services/studio/classeQuestionnaire.js` | créé | étudiants et groupes de l'année en cours (E7) | 25 lignes |
| `backend/tests/habilitations/routesDeclarees/adaptateurs.js` | modifié | la route de la synthèse | + 1 |
| `backend/services/studio/passationQuestionnaire.js` | créé | ouvrir, dates, fermer, rouvrir | 180 lignes |
| `backend/services/studio/entreesQuestionnaire.js` | créé | champs acceptés et types, par route (ajouté le 28 déc.) | 80 lignes |
| `backend/services/studio/reponsesQuestionnaire.js` | créé | accès, « À remplir », envoi, modification, médias | 250 lignes |
| `backend/services/studio/syntheseQuestionnaire.js` | créé | synthèse et seuils | 150 lignes |
| `backend/services/studio/notificationsQuestionnaire.js` | créé | destinataires et plafond | 90 lignes |
| `backend/services/studio/conservation.js` | créé | purge à 12 mois | 50 lignes |
| `backend/routes/questionnaireRoutes.js` | créé | routes de l'étudiant, limite de débit par compte | 70 lignes |
| `backend/app.js`, `server.js`, `services/taches/periodiques.js`, `routes/studioQuizRoutes.js` | modifiés | montage, purge par école, synthèse | ajouts courts |
| `sessions.js`, `tentatives.js`, `copieSaisie.js`, `natureQuestionnaire.js`, `questionnaires.js` (Studio) | modifiés | E3, E10, aiguillage | ajouts courts |
| `backend/services/desactivation/anonymisation.js` | modifié | question 6 | + 5 |
| `frontend/src/pages/studio/RepondreQuestionnaire.jsx` | créé | une section par page, envoi, confirmation | 220 lignes |
| `frontend/src/components/studio/reponses/ReponsesQuestionnaire.jsx` | créé | liste, échelle et grille, sorties de l'aperçu, qui les réutilise | 100 lignes |
| `frontend/src/components/studio/ARemplir.jsx` | créé | page Quiz | 65 lignes |
| `frontend/src/components/coursEtudiant/{OngletFlux,lignesTravail}.jsx`, `lectures.js`, `hooks/useCoursEtudiant.js`, `pages/CoursEtudiant.jsx`, `services/coursEtudiant.js` | modifiés | « À remplir » dans le Flux du cours, sous la prochaine séance. Depuis COU-16 (#725), l'étudiant n'ouvre plus l'espace de la classe | ajouts courts |
| `frontend/src/components/studio/editeur/OuvrirQuestionnaireDialog.jsx`, `resultats/SyntheseQuestionnaire.jsx` | créés | ouvrir ; lire la synthèse en liste | 150 et 140 lignes |
| `frontend/src/components/studio/editeur/PassationsQuestionnaire.jsx` | créé | onglet « Réponses » de l'auteur : date de fin, fermeture, synthèse (à la place d'un ajout à `OngletsQuiz.jsx`) | 190 lignes |
| `frontend/src/components/studio/joueur/repondreQuestionnaire.js`, `brouillonQuestionnaire.js` | créés | pages du chemin et contrôles ; brouillon de l'onglet | 60 et 50 lignes |
| `frontend/src/i18n/questionnaires.{fr,en,ar}.js` | créés | textes de 14c (`studio.fr.js` a déjà 478 lignes) | 90 lignes |
| `EditeurQuiz.jsx`, `ApercuEditeur.jsx`, `Quiz.jsx`, `AuthContext.jsx`, `routes/etudiant.jsx`, `droitsPages.js`, `studioApi.js`, `i18n/index.js`, `i18n/studio.{fr,en,ar}.js` | modifiés | branchements, oubli des brouillons à la déconnexion, phrase d'anonymat | ajouts courts |
| `mobile/src/cours/QuestionnairesOuverts.jsx`, l'écran du cours, `api/donnees.js`, les textes | créé, modifiés | « À remplir », page du site | 80 lignes |

L'écran du cours passe après MOB-24 lot A (#702 ; ordre fixé par la coordination le 26 déc.). `mobile/src/enseignant/formulaires/**` reste au lot E.

## 6. Données et migration

**0085**, module QUI, base de l'école, additive.

| Table | Colonne | Type | Remarque |
|---|---|---|---|
| `ReponsesAnonymes` | `id_reponse` | `CHAR(36)`, clé | tirée au hasard par le serveur (`crypto.randomUUID`) ; jamais `UUID()` de MySQL, qui contient l'heure |
| | `id_session` | entier, clé vers `SessionsQuiz`, cascade | index |
| | `reponses` | JSON | seulement les réponses du chemin |
| `ParticipationsAnonymes` | `id_session`, `id_user` | clé double, cascades | la clé refuse la seconde réponse |
| `SessionsQuiz` | `id_cours` | entier, nul permis, `SET NULL` | question 3 ; vide sur tout l'existant |

- Les deux tables n'ont **ni `createdAt`, ni `updatedAt`, ni numéro croissant** (`timestamps: false`). L'envoi ne touche pas la ligne de la passation, dont `updatedAt` trahirait l'heure.
- Le nombre de réponses se compte ; il n'est écrit nulle part.
- Une réponse nominative utilise `TentativesQuiz` telle quelle : `statut = rendue`, points et corrections vides. « Peut modifier » va dans les réglages de la passation.
- Base déjà remplie : aucune ligne ne change. `down` retire les deux tables et la colonne ; les réponses anonymes déjà reçues sont alors perdues (§ 10).
- 14f réutilisera les deux tables (0123) ; 14e ajoutera les groupes visés (0086).

## 7. Sécurité, isolation et exigences produit

- **I-1.** Tout se lit et s'écrit dans la base de l'école courante. Aucune route ne prend d'identifiant d'école. La purge ouvre le contexte de chaque école.
- **Droits.** L'étudiant répond avec `jeux.jouer`, le droit des passations, puis le serveur contrôle son rôle et sa classe. L'auteur ne répond pas : son aperçu local suffit. L'administration attend 14e et reçoit 403 sur le Studio, comme aujourd'hui.
- **Ce qui est figé** : questions, sections, sauts, nature et anonymat, à l'ouverture. Modifier la banque ensuite ne change pas une passation ouverte.
- **Journaux.** Aucun contenu de réponse dans les journaux du serveur ni dans les erreurs. Le journal d'accès note l'adresse et l'heure d'un envoi, jamais son contenu.
- **EP-13, EP-15.** Aucun envoi sortant ; aucune valeur du client crue.
- **Mineurs.** L'avis d'un juriste reste nécessaire avant d'allumer l'interrupteur dans une école de mineurs (réponse 8).
- Relecture de sécurité avant la fusion : 14c crée des données personnelles.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur. Rien ne dépend d'un pays, d'une langue ou d'un barème. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M5 | Fuite entre comptes | Appliquée | tests étudiant contre étudiant, autre classe, collègue, autre école |
| M12, N1 | Poids des pages | Appliquée | poids mesuré et écrit dans la PR ; médias à la demande |
| M13 | Traceurs | Appliquée | aucun service extérieur |
| M17 | Un pays écrit dans le produit | Appliquée | fin de journée dans le fuseau de l'école, sans défaut de pays |
| M18 | Le supérieur oublié | Appliquée | groupes et sous-groupes de l'année ; un TP répond à ce qui vise sa promotion |
| R9, N2 | Travail sans réseau | Écartée en partie | le brouillon survit à une coupure ; l'envoi demande le réseau, sinon l'heure de fin ne serait pas sûre |
| R10, N3 | Poids avant téléchargement | Écartée | 14c ne fait rien télécharger ; les exports sont en 14d |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | il répond sur un poste de l'école avec son compte (question 5) ; le brouillon ne reste pas sur le poste | parcours : deux étudiants l'un après l'autre sur le même navigateur |
| **B. Connexion lente (Slow 3G) ou coupée** | un seul envoi, à la fin ; la page ouverte se remplit sans réseau ; après une coupure, « Réessayer » ne crée pas de doublon | parcours réseau coupé à l'envoi ; poids dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : le QR et le code se projettent, comme pour un quiz ; C2 : « À remplir » suffit, chacun répond hors de la salle avant la date de fin | parcours par code et par liste |

## 8. Tests

| Niveau | Fichier | Ce qu'il prouve |
|---|---|---|
| Unitaire | `backend/tests/utils/reponsesQuestionnaire.test.js` | chaque type : bonne forme acceptée ; option, note, ligne inconnues refusées ; grille incomplète et texte d'espaces absents (E4) |
| Unitaire et intégration | `backend/tests/utils/entreesQuestionnaire.test.js`, `backend/tests/integration/questionnairesEntrees.test.js` | un refus par cas : champ en trop, mauvais type, trop long, identifiant ou filtre mal écrit, question inconnue ; rien n'est écrit |
| Unitaire | `backend/tests/utils/syntheseQuestionnaire.test.js` | calcul par type ; seuil par passation et par question ; rien d'autre que le nombre hors `visible` |
| Intégration | `backend/tests/integration/questionnairesReponses.test.js` | chemin refait et réponses hors chemin écartées ; obligatoire manquant ; autre classe, autre année, interrupteur éteint : 403 ; deux envois simultanés : une seule réponse, dans les deux modes ; envoi après fermeture refusé ; modification permise, interdite, refusée en anonyme |
| Intégration | `backend/tests/integration/questionnairesAnonymat.test.js` | colonnes exactes des deux tables ; panne entre les deux écritures : aucune ne reste ; `updatedAt` de la passation inchangé ; pas de synthèse avant la fermeture ; pas de réouverture ; E3 ; aucune route ne rend un étudiant |
| Intégration | `backend/tests/integration/questionnairesConservation.test.js` | gardé la veille, effacé le lendemain des 12 mois ; fermeture anticipée ; deux écoles ; interrupteur éteint ; quiz noté du même âge intact ; compte anonymisé |
| Intégration | `backend/tests/integration/questionnairesNotifications.test.js` | la classe de l'année seulement ; quatrième du jour non envoyée et annoncée ; case décochée |
| Migration | même suite que 14a | vide, 0085 descend puis remonte, et 0084 aussi, après elle ; avec une réponse ou une participation, 0085 refuse de descendre et rien ne bouge ; une montée arrêtée au milieu se rejoue |
| Régression | `questionnairesNature`, `studioQuiz`, `quizDirect`, `sondages`, copie saisie | rien ne change pour un quiz noté ; l'attente de `REPONSE_NON_OUVERTE` est remplacée |
| Parcours | `frontend/tests/parcours/questionnaire.spec.cjs` | ouvrir, répondre par deux chemins, lire la synthèse ; 390 et 1440 px ; français, anglais, arabe ; clavier et axe-core ; coupure à l'envoi ; poste partagé |
| Jest | `mobile/__tests__/questionnaires-ouverts.test.js` | « À remplir », ouverture de la page du site, lien de la notification, les sept suites de règles d'interface |

Chaque test de garde (seuil, chemin, classe, double envoi, purge) est vérifié en retirant la garde : il doit alors échouer.

## 9. Étapes de livraison

1. Ce plan, visé par le chef, avec les réponses du § 3.
2. `feat/qje-14c-reponses` : migration et modèles ; règles partagées ; ouverture, réponse, synthèse ; notifications et purge ; puis le site ; puis « À remplir » sur le téléphone.
3. Relecture de sécurité, PR, fusion par le chef. L'interrupteur reste éteint partout.
4. Lot E de MOB-25 : il peut commencer dès que le contrat du § 4.4 est sur `main`.
5. 14c-2 (sections en pages dans un quiz noté), puis 14d et 14e, puis 14f.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Une réponse anonyme se devine dans une petite classe | seuil de 3 par passation et par question, synthèse après la fermeture ; si tous répondent la même chose, la réponse de chacun se sait quand même : aucun seuil ne l'évite |
| La purge efface trop | elle exige `nature = questionnaire` et une `fermeture` passée de 12 mois ; test avec un quiz noté du même âge |
| Le brouillon est perdu si l'onglet se ferme | accepté : le garder plus longtemps exposerait les réponses sur un poste partagé |
| Le site et le serveur calculent deux chemins différents | une seule fonction partagée, et la copie figée des deux côtés |

**Retour arrière.** Éteindre `questionnaires_actifs` suffit : les écrans et les envois s'arrêtent, les quiz notés continuent, la purge aussi. Si le code est retiré après de vraies réponses, **garder la tâche de purge et la 0085** : `down` refuse dès qu'une réponse ou une participation anonyme existe.

## 11. Hors périmètre

- Graphiques, tableau par répondant, CSV et Excel (14d) ; administration et plusieurs classes (14e, 0086) ; évaluation des enseignements (14f, 0123).
- Écrans de l'enseignant sur le téléphone (MOB-25, lot E) ; réponse dans un écran natif (QJE-03).
- Saisie d'une feuille par l'enseignant, ouverture programmée, relance, lien public.
- Allumer l'interrupteur ; le sondage COU-01.
- `purgerStudio` qui ne parcourt pas les écoles (E1) : 14c ne corrige que sa propre purge ; le reste est signalé à la coordination.
