# QJE-14a · Modèle et règles partagées du Studio — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · exception de la sortie de ClassQuiz (plan QJE-14, réponse 18) ; aucun chantier de plus |
| Branche | `doc/qje-14a-plan-court` (ce plan) ; le code, ensuite, sur `feat/qje-14a-modele` |
| Mission | QJE-14a, premier lot de l'ordre retenu le 17 déc. : 14a, 14b, 14c, puis 14d et 14e, puis 14f |
| Rédigé par | agent de Cursor, le 2026-12-17 |
| **Validé** | **par le chef, le 2026-12-17 vers 23 h 08**, avec les quatre propositions du § 3 retenues telles quelles (inscrit par le coordinateur) |

Plan parent visé : [QJE-14](qje-14-studio-forms.md) (chef, 21 nov., `dfefc613`, 24 réponses). Ce lot prépare le point d'extension de QJE-14f (§ 9, étape 2 du plan `docs/conception/jeux/qje-14f-evaluation-enseignements.md` sur `doc/qje-14-evaluation-enseignements` ; visa du chef le 17 déc. vers 22 h 15) sans en coder aucune partie. **Aucun code dans ce lot de plan.**

## 1. Objet et critère de « terminé »

QJE-14a pose le modèle partagé des quiz notés et des questionnaires non notés : nature, sections, sauts, « obligatoire », trois types nouveaux, chemin calculé, interrupteur, API de la banque. L'éditeur (14b), les réponses (14c), le tableau (14d), l'administration (14e) et l'évaluation des enseignements (14f) s'y branchent.

**Terminé** quand, sur une base qui a déjà la migration 0122 comme sur une base neuve :

- la migration A (0084) a ajouté les colonnes et la table du § 6, avec `questionnaires_actifs` faux partout ;
- un quiz noté déjà en base se liste, s'ouvre, se passe et se corrige comme avant cette migration ;
- un enseignant, auteur seul, crée un questionnaire (écriture refusée tant que l'interrupteur est éteint), y pose des sections et des sauts qui ne reviennent jamais en arrière, et le serveur recalcule le chemin ;
- un élève ne peut pas encore répondre à ce questionnaire (c'est 14c) ;
- les règles partagées vivent dans `shared/quiz/studio/` et leurs tests passent.

Vérifié par les tests du § 8. Le fichier du module et `suivi.md` ne sont pas modifiés sur cette branche : l'état est dans la fiche de session.

## 2. Ce qui existe

Références lues sur `main` à `f835a3d8`.

| Point | État | Fichier |
|---|---|---|
| Banque | `Questionnaires` : titre, description, étiquettes, réglages JSON, archive. Pas de nature. | [0044:15-27](../../../backend/migrations/0044-studio-quiz.js), [studio.js:12-28](../../../backend/models/studio.js) |
| Questions | Dix types notés. `choix_unique` exige une bonne réponse. Ni section, ni obligatoire, ni saut. | [types.js:31-42](../../../shared/quiz/studio/types.js), [types.js:89-93](../../../shared/quiz/studio/types.js), [0044:47-62](../../../backend/migrations/0044-studio-quiz.js) |
| Passation | `SessionsQuiz` copie les questions à l'ouverture. `fermeture` est déjà une date facultative. Un groupe facultatif. | [sessions.js:77-97](../../../backend/services/studio/sessions.js), [0044:65-80](../../../backend/migrations/0044-studio-quiz.js) |
| Répondre | Compte étudiant, ou l'auteur sur une session d'essai. Copie nominative, réponse par réponse. | [tentatives.js:29-40](../../../backend/services/studio/tentatives.js) |
| Droits | `requireRole("enseignant")`. Un autre enseignant reçoit 404. | [studioQuizRoutes.js:35](../../../backend/routes/studioQuizRoutes.js), [questionnaires.js:18-26](../../../backend/services/studio/questionnaires.js) |
| Export | Format `hestim-studio-quiz`, version 1, figé dans le code. | [questionnaires.js:15-16](../../../backend/services/studio/questionnaires.js), [questionnaires.js:213-224](../../../backend/services/studio/questionnaires.js) |
| Interrupteur voisin | `sondages_actifs`, booléen, faux par défaut, y compris les bases déjà remplies. | [0059:15](../../../backend/migrations/0059-sondages.js), [ConfigurationEtablissement.js:25](../../../backend/models/ConfigurationEtablissement.js) |
| Migrations | Dernier fichier livré : `0122-evaluations-unites-epreuves.js`. 0084, 0085 et 0086 sont réservées et absentes. | [suivi.md](../../plan/suivi.md) (ligne 0084), [decisions.md](../../plan/decisions.md) (22 nov.) |

`validerQuestion` ([types.js:170](../../../shared/quiz/studio/types.js)) reste le validateur des quiz notés. 14a ne le modifie pas : un questionnaire passe par un fichier neuf, pour qu'un oubli de bonne réponse ne casse pas les dix types notés.

Le migrateur ([migrator.js:14-32](../../../backend/migrations/migrator.js)) charge `NNNN-*.js` avec Umzug 3.8.3 (`backend/package.json`) et `SequelizeStorage`. `runMigrations` appelle `migrator.up()` sans borne `to`. Umzug 3.8.3 tient la liste des fichiers déjà appliqués dans `SequelizeMeta` (une ligne par nom de fichier). Sa liste d'attente est l'ensemble des fichiers du glob dont le nom n'est pas dans cette table. `up()` sans option les applique tous, dans l'ordre alphabétique des noms. **Une base déjà à 0122 appliquera donc 0084** au prochain démarrage ou `npm run migrate`, dès que le fichier existera et tant que son nom sera absent de `SequelizeMeta`. Le numéro n'est pas un plus-haut-fait. 0084 ne dépend que des tables de 0044 et de `ConfigurationEtablissement`, déjà là avant 0087. Le numéro réservé le 22 nov. reste le bon. Aucune renumérotation.

## 3. Questions et réponses

Les 24 réponses du 21 nov. et le visa de 14f (17 déc.) sont reprises. Ce qui suit n'est pas tranché par elles. Les noms de tables du plan parent sont gardés.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelles bornes pour l'échelle linéaire ? | Entiers seulement. Minimum et maximum entre 0 et 10, minimum strictement inférieur au maximum. Défaut proposé à l'éditeur : 1 et 5. Deux libellés facultatifs, 40 caractères, même nettoyage que les options. | **Retenue** (chef, 17 déc.) : entiers de 0 à 10, défaut 1 et 5 | Les trois types |
| 2 | La grille à choix permet-elle plusieurs coches par ligne ? | Une seule coche par ligne. 2 à 10 lignes, 2 à 8 colonnes, texte d'une option (300 caractères). Pas de grille à cases dans 14a. | **Retenue** (chef, 17 déc.) : une coche par ligne | Les trois types |
| 3 | L'export JSON change-t-il de version ? | Le nom `hestim-studio-quiz` reste. La version 1 s'importe encore et crée un quiz noté, sans section. Un export qui porte une nature, des sections ou des sauts est en version 2. Un quiz noté sans section explicite continue de sortir en version 1. | **Retenue** (chef, 17 déc.) : version 2 seulement si besoin | Import et export |
| 4 | `close_le` est-elle une date civile ? | `DATEONLY`, nulle dans 14a. L'obligation (date requise, 6 mois au plus, 2 semaines proposées) et l'heure de fin dans le fuseau de l'école sont le travail de 14c. 14a enregistre la date si on la lui donne, et n'ouvre aucune réponse d'élève. | **Retenue** (chef, 17 déc.) : date seule, règles en 14c | Non pour 14a |

## 4. Solution

**Deux natures, une banque.** `nature` vaut `quiz` ou `questionnaire`. Elle se choisit à la création et ne change plus. L'absence de nature dans un appel vaut `quiz`, pour que les clients actuels ne changent pas. `anonyme` n'a de sens que sur un questionnaire ; il est faux sur un quiz.

**Sections.** Une question dont `id_section` est vide appartient à la section implicite. Tant qu'aucune ligne de section n'existe, toutes les questions du quiz noté sont dans cette section unique : c'est l'état de toutes les lignes déjà en base. La première section créée reçoit ces questions, et `id_section` cesse d'être vide. Supprimer une section rattache ses questions à la section précédente. S'il n'y a pas de précédente, elles passent à la section qui devient première. S'il n'en reste aucune, `id_section` redevient vide. Supprimer est refusé tant qu'un saut ou une suite désigne cette section.

**Suite d'une section.** `suivante` (le défaut), `envoi`, ou `section` avec `id_section_suite` pointant une section du même questionnaire, d'ordre plus grand.

**Sauts.** Seulement sur un questionnaire, et seulement sur `choix_unique` ou `liste_deroulante`. Pour chaque option, soit rien (on suit la suite de la section), soit `{ "vers": "envoi" }`, soit `{ "vers": "section", "id_section": <id> }`. La cible est une section d'ordre strictement plus grand. Un saut vers l'arrière ou vers la section courante est refusé (`SAUT_EN_ARRIERE`). Un saut sur un quiz noté est refusé (`SAUT_INTERDIT`).

**Chemin.** Une fonction pure, `calculerChemin`, part de la première section, suit l'ordre des questions, puis la suite ou le saut de la réponse, et s'arrête à l'envoi. Elle renvoie les identifiants du chemin et ceux qui sont dehors. `obligatoiresManquants` signale les questions obligatoires du chemin sans réponse. 14c s'en sert à l'envoi. 14a la teste, sans écrire de réponse d'élève.

**Obligatoire.** Sur un questionnaire, par question, faux par défaut. Sur un quiz noté, la colonne reste fausse : une question sans réponse vaut 0, comme aujourd'hui. Envoyer `obligatoire: true` sur un quiz est refusé.

**Types.** Un quiz noté garde les dix types et `validerQuestion`. Un questionnaire accepte `choix_unique`, `choix_multiple`, `liste_deroulante`, `echelle_lineaire`, `grille_choix`, `numerique`, et, seulement s'il n'est pas anonyme, `reponse_courte` et `reponse_libre`. Les points et la bonne réponse sont ignorés (points enregistrés à 0, pas de `bonne`). Le texte libre anonyme est refusé (`TYPE_INTERDIT_EN_ANONYME`).

**Politique de types, point d'extension.** `validerSelonNature(question, { nature, anonyme, politique })` n'accepte dans 14a que `politique = "qje14"`. Toute autre valeur est refusée. 14f nommera plus tard sa politique et le rangement séparé du commentaire (visa du 17 déc., point 1). 14a ne l'autorise pas et ne crée aucune table de commentaire.

**Interrupteur.** `questionnaires_actifs` faux par défaut. Éteint : un questionnaire disparaît des listes, et toute écriture qui le concerne répond 403 `QUESTIONNAIRES_FERMES`. Un quiz noté ne lit pas cet interrupteur. Rien dans 14a ne l'allume. Le rappel des sujets interdits (santé, religion, opinions, origine, vie familiale) est une constante partagée, renvoyée à la création d'un questionnaire pour que 14b l'affiche. L'avis du juriste avant une école de mineurs reste hors de ce lot.

**API de la banque.** Même préfixe `/api/studio-quiz`, même `requireRole("enseignant")`, 404 si l'auteur n'est pas le demandeur. L'administration attend 14e.

| Appel | Règle |
|---|---|
| `POST /questionnaires` | `nature` et `anonyme` facultatifs. `questionnaire` exige l'interrupteur. |
| `PUT /questionnaires/:id` | `nature` différente : 409 `NATURE_FIGEE`. `anonyme` change tant qu'aucune copie réelle (`TentativesQuiz` hors essai) n'existe. 14c ajoutera `ParticipationsAnonymes` dans la même fonction. |
| Sections | Créer, renommer, décrire, régler la suite, réordonner, supprimer selon la règle ci-dessus. |
| Questions | `id_section`, `obligatoire`, `sauts` s'ajoutent au corps déjà accepté. |
| `POST …/sessions` | Copie figée : `nature`, `anonyme`, `sections`, `close_le`, et sur chaque question `id_section` et `obligatoire`. Une session réelle de questionnaire est refusée (`REPONSE_NON_OUVERTE`) : les élèves répondent en 14c. L'essai de l'auteur reste permis, et ne compte pas. |
| Passation, direct, IA | `rejoindre` et `commencer` refusent une session `questionnaire`. `lancerDirect` et la génération IA refusent un questionnaire (hors périmètre du plan parent). |

La copie figée des questions ([sessions.js:91](../../../backend/services/studio/sessions.js)) gagne deux clés. `vueEtudiant.js` et la correction lisent `type` et `donnees`. Les quiz déjà ouverts n'ont pas ces clés ; le défaut `nature = quiz` des sessions existantes les laisse sur le parcours actuel.

```mermaid
erDiagram
    Questionnaires ||--o{ SectionsQuestionnaire : a
    Questionnaires ||--o{ QuestionsQuestionnaire : a
    SectionsQuestionnaire ||--o{ QuestionsQuestionnaire : range
    Questionnaires ||--o{ SessionsQuiz : "ouvert en"
    Questionnaires {
        string nature "quiz ou questionnaire, figee"
        bool anonyme "faux sur un quiz"
    }
    SectionsQuestionnaire {
        int ordre
        string suite "suivante, section ou envoi"
        int id_section_suite "si suite = section"
    }
    QuestionsQuestionnaire {
        int id_section "vide tant qu aucune section"
        bool obligatoire
        json sauts "option vers section ou envoi"
    }
    SessionsQuiz {
        string nature "copie figee"
        bool anonyme "copie figee"
        json sections "copie figee"
        date close_le "nulle sur un quiz"
    }
```

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant S as Serveur
    participant B as Base de l'école
    E->>S: créer un questionnaire
    S->>S: interrupteur allumé ?
    S->>B: nature questionnaire, anonyme faux
    E->>S: sections, questions, sauts
    S->>S: pas de saut en arrière, types selon la nature
    E->>S: ouvrir aux élèves
    S-->>E: REPONSE_NON_OUVERTE (14c)
```

**Ce que 14a laisse prêt pour 14f, et ce qu'il ne fait pas.**

Prêt, pour l'étape 2 du § 9 de 14f :

- `nature` et `anonyme` sur la banque et sur la copie de session, pour qu'une ouverture future exige un questionnaire anonyme ;
- les sections, les sauts, le chemin pur et les identifiants stables de questions, pour séparer plus tard un commentaire du reste des réponses sans lien entre eux ;
- le paramètre `politique`, fermé sur `qje14` ;
- l'interrupteur `questionnaires_actifs`, que 14f exigera en plus du sien.

14a ne fait pas : la migration 0123, `EvaluationsEnseignements`, la cohorte, la cible enseignant ou école, le seuil de cinq, la relecture des commentaires, les droits de la scolarité et de la direction, ni le blocage des routes ordinaires sur une campagne (aucune ligne de campagne n'existe).

## 5. Fichiers créés ou modifiés

Au moment du code, sur `feat/qje-14a-modele`. Pas dans ce commit.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0084-questionnaires-nature-sections.js` | créé | Migration A, `up` et `down` | 150 lignes |
| `backend/models/studio.js`, `ConfigurationEtablissement.js` | modifiés | Colonnes nouvelles | ajouts courts |
| `shared/quiz/studio/typesQuestionnaire.js` | créé | Types par nature, politique `qje14`, rappel des sujets interdits | 220 lignes |
| `shared/quiz/studio/sections.js` | créé | Suites, sauts, `calculerChemin`, `obligatoiresManquants` | 200 lignes |
| `backend/services/studio/sections.js` | créé | Sections de la banque | 200 lignes |
| `backend/services/studio/natureQuestionnaire.js` | créé | Interrupteur, nature figée, anonyme figé | 120 lignes |
| `questionnaires.js`, `sessions.js`, `tentatives.js`, `direct.js`, `iaGeneration.js` | modifiés | Appels aux règles ; `validerQuestion` inchangé | sous 300 lignes chacun |
| `backend/routes/studioQuizRoutes.js` | modifié | Routes de sections, toujours enseignant | sous 200 lignes |
| `backend/tests/utils/sectionsStudio.test.js`, `typesQuestionnaire.test.js` | créés | Règles pures | — |
| `backend/tests/integration/questionnairesNature.test.js` | créé | Interrupteur, 404, quiz noté inchangé | — |

L'éditeur, les écrans, `ReponsesAnonymes`, `ParticipationsAnonymes` et `SessionsQuizGroupes` ne sont pas dans 14a.

## 6. Données et migration

**0084 est réservée** (coordinateur, 22 nov., [suivi.md](../../plan/suivi.md)). Elle s'applique sur une base neuve et sur une base déjà à 0122 (§ 2). Additive, réversible : `down` retire la clé `id_section`, la table `SectionsQuestionnaire`, puis les colonnes. Les quiz notés redeviennent ce qu'ils étaient. Rien n'est retiré des colonnes d'aujourd'hui. `fermeture` ([0044:74](../../../backend/migrations/0044-studio-quiz.js)) reste la fermeture facultative d'un quiz. `close_le` est l'autre date, nulle sur tout l'existant.

Module propriétaire : QUI. Base de l'école (D-01). Aucun identifiant d'école dans les routes.

| Table | Colonne | Type | Nul | Défaut | Lignes déjà présentes |
|---|---|---|---|---|---|
| `Questionnaires` | `nature` | `STRING(20)` | non | `quiz` | deviennent des quiz |
| `Questionnaires` | `anonyme` | booléen | non | faux | restent nominatifs |
| `SectionsQuestionnaire` | `id_section` | entier, clé | non | auto | table neuve, vide |
| `SectionsQuestionnaire` | `id_questionnaire` | entier, clé vers `Questionnaires`, suppression en cascade | non | — | — |
| `SectionsQuestionnaire` | `ordre` | entier | non | 0 | — |
| `SectionsQuestionnaire` | `titre` | `STRING(200)` | non | — | — |
| `SectionsQuestionnaire` | `description` | texte | oui | — | — |
| `SectionsQuestionnaire` | `suite` | `STRING(20)` | non | `suivante` | — |
| `SectionsQuestionnaire` | `id_section_suite` | entier | oui | — | rempli seulement si `suite = section` |
| `QuestionsQuestionnaire` | `id_section` | entier, clé vers `SectionsQuestionnaire`, suppression refusée par la base | oui | vide | section implicite |
| `QuestionsQuestionnaire` | `obligatoire` | booléen | non | faux | une absence reste à 0 point |
| `QuestionsQuestionnaire` | `sauts` | JSON | oui | vide, lu comme `{}` | aucun saut |
| `SessionsQuiz` | `nature` | `STRING(20)` | non | `quiz` | parcours noté inchangé |
| `SessionsQuiz` | `anonyme` | booléen | non | faux | — |
| `SessionsQuiz` | `sections` | JSON | oui | vide | pas de copie de sections |
| `SessionsQuiz` | `close_le` | `DATEONLY` | oui | vide | — |
| `ConfigurationEtablissement` | `questionnaires_actifs` | booléen | non | faux | éteint partout, école pilote comprise |

Index : `(id_questionnaire, ordre)` sur `SectionsQuestionnaire`, sur le modèle de [0044:63](../../../backend/migrations/0044-studio-quiz.js). `sauts` est nullable parce que les JSON ajoutés après coup le sont dans ce dépôt ([0020:14](../../../backend/migrations/0020-quiz-resultats.js)) ; le service traite null et `{}` de la même façon.

`suite` n'accepte que `suivante`, `section` et `envoi`, vérifiés dans le service. `nature` n'accepte que `quiz` et `questionnaire`.

## 7. Sécurité, isolation et exigences produit

- **I-1.** Écritures sur la connexion de l'école courante, comme le Studio aujourd'hui.
- **Droits.** Enseignant auteur : 404 pour tout autre compte, y compris un collègue. L'administration n'entre pas dans 14a. L'élève ne reçoit pas le questionnaire par la passation notée.
- **EP-4.** Refus codés : `QUESTIONNAIRES_FERMES`, `NATURE_FIGEE`, `SAUT_EN_ARRIERE`, `SAUT_INTERDIT`, `TYPE_INTERDIT`, `TYPE_INTERDIT_EN_ANONYME`, `OBLIGATOIRE_INTERDIT`, `SECTION_VISEE`, `REPONSE_NON_OUVERTE`.
- **EP-12, EP-13, EP-15.** Aucune route nouvelle sans jeton. Aucun envoi sortant. Le client n'est pas cru pour la nature, les sauts ni l'interrupteur.
- **EP-18, EP-19.** Pas d'écran nouveau (§ 7 ter). Pas de téléchargement.
- **Données d'élèves.** 14a n'enregistre aucune réponse de questionnaire. L'interrupteur reste éteint. Les copies notées ne changent pas de table ni de durée de conservation.
- **Anonymat.** La colonne `anonyme` est posée. Les tables sans élève et sans heure sont la migration B (0085, 14c). La limite des journaux binaires reste celle du § 7.3 du plan parent.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (pilote, étape 3). Le modèle reste neutre pour la suite : pas de pays, pas de barème national, les classes passent par `verifierGroupe` déjà en place.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M18 | Le supérieur oublié | Appliquée | La banque et les groupes du Studio servent déjà le supérieur. 14a ne les remplace pas. |
| M17 | Un pays écrit dans le produit | Appliquée | Aucune devise, aucun fuseau et aucun jour férié dans ce lot. `close_le` est une date ; le fuseau de l'école sera lu en 14c. |
| M5 | Fuite entre comptes | Appliquée | 404 hors auteur, même école, comme [questionnaires.js:22-26](../../../backend/services/studio/questionnaires.js). |
| M12, N1 | Poids des pages | Écartée pour un écran | 14a n'ajoute pas de page. Le joueur noté ne charge pas de section tant que le quiz n'en a pas. |
| R9, N2 | Appel hors réseau | Écartée | Ce n'est pas l'appel. Aucune réponse de questionnaire n'est encore acceptée. |
| R10, N3 | Poids avant téléchargement | Écartée | 14a ne fait pas télécharger. L'export version 2, s'il est visé, suivra N3 au lot qui le livre à l'écran (14d). |
| M13 | Traceurs | Appliquée | Aucun service extérieur. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | 14a ne lui donne pas encore de questionnaire à remplir. Le quiz noté s'imprime comme aujourd'hui (`feuille.js`, inchangé). La saisie par l'enseignant pour un questionnaire viendra après 14c, hors de ce lot. | Régression de la feuille et de la copie saisie notée |
| **B. Connexion lente ou coupée** | Pas de page nouvelle, pas de fichier à télécharger. Les écritures de banque exigent le réseau, comme le Studio aujourd'hui. Rien n'est mis en file. | Les routes notées existantes restent les mêmes |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | Le direct noté ne change pas. Un questionnaire ne se lance pas en direct. Rien à projeter ni à imprimer de plus dans 14a. | `lancerDirect` refuse un questionnaire |

## 8. Tests

| Niveau | Fichier | Ce qu'il prouve |
|---|---|---|
| Unitaire | `backend/tests/utils/sectionsStudio.test.js` | Saut en arrière refusé. Chemin calculé. Réponses hors chemin écartées. Obligatoire manquant sur le chemin signalé, hors chemin ignoré. |
| Unitaire | `backend/tests/utils/typesQuestionnaire.test.js` | Trois types. Texte refusé en anonyme. Points et bonne réponse ignorés en non noté. Politique autre que `qje14` refusée. Les dix types notés passent encore par `validerQuestion`. |
| Intégration | `backend/tests/integration/questionnairesNature.test.js` | Interrupteur éteint : 403 sur un questionnaire, quiz noté créé et ouvert. Collègue : 404. Nature figée. Session réelle de questionnaire refusée. Session d'essai permise. |
| Régression | suites `studioQuiz`, `quizDirect`, passation | Un quiz noté sans section se crée, s'ouvre, se répond et se corrige. L'export version 1 s'importe. |
| Migration | démarrage de test (`runMigrations`) | 0084 passe sur une base vide, après 0044 et avant la fin de la chaîne, et `down` puis `up` retrouve les colonnes. |

Aucun parcours d'écran : il n'y a pas d'écran dans 14a.

## 9. Étapes de livraison

1. Ce plan, visé par le chef, avec les quatre réponses du § 3.
2. Branche `feat/qje-14a-modele` : migration 0084 et modèles, puis les règles partagées et leurs tests, puis l'API et la régression des quiz notés.
3. PR du code. Le chef applique 0084 au déploiement. L'interrupteur reste éteint.
4. Ensuite seulement : 14b (éditeur), 14c (réponses, 0085), puis 14d et 14e, puis 14f.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| 0084 arrive après 0122 sur une base déjà migrée | Umzug l'applique quand même (§ 2). Le `up` ne lit aucune table créée après 0044. |
| Le validateur noté se met à exiger une section | Fichier neuf. `validerQuestion` n'est pas modifié. Test de régression du Studio. |
| Une session de questionnaire sert de copie notée | Ouverture réelle et passation refusées jusqu'à 14c. |
| `down` perd les sections saisies entre-temps | Attendu : le retour retire la table et les colonnes. On ne le lance qu'avant des réponses d'élèves, qui n'existent pas encore. |

Retour arrière du produit : `down` de 0084, ou laisser les colonnes et garder l'interrupteur éteint. Les quiz notés n'en dépendent pas.

## 11. Hors périmètre

- L'éditeur sur une page, le glisser-déposer, l'aperçu (14b).
- Réponses nominatives et anonymes, date de fin obligatoire, listes « À remplir », effacement à 12 mois (14c, 0085).
- Tableau, CSV, Excel (14d).
- Droits de l'administration et plusieurs classes (14e, 0086).
- Tout le fonctionnel de 14f, y compris le texte libre lu par l'enseignant et la migration 0123.
- Sauts dans un quiz noté, lien public, direct ou IA sur un questionnaire, dépôt de fichier, question date.
- Un écran pour allumer l'interrupteur.
- Le sondage COU-01.
