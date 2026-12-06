# IAG-02 · L'assistant de planification en langage naturel — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · conception seule, hors chantier (mission de RLufwa, 5 déc. 2026) |
| Branche | `etude/iag-02-assistant-planification`, depuis `origin/main` (`0d06663a`) |
| Rédigé par | Claude Code, session de RLufwa, le 2026-12-05 |
| Taille | L (six étapes, aucune au-dessus de M) |
| **Validé** | en attente. **Enjeu de sécurité et de données personnelles : le chef seul valide.** |

Sources de cadrage : l'étude 16 sur nOS (`docs/etude-marche/16-planificateurs-nos-prime-qb365.md`, **pas encore sur `main`** : branche `doc/etude-planificateurs`, § 1, § 6, P-93) ; `docs/plan/modules/IAG-ia.md` ; `docs/plan/decisions.md` ; le code de `main` lu le 5 décembre. Le plan d'EDT-09 (`etude/edt-09-studio-planification`, PR en brouillon) définit la **carte de changement** que cette conception reprend.

## 1. Objet et critère de « terminé »

**Demande du chef (5 déc.)** : un chat où l'on écrit « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier » ou « que se passe-t-il si le groupe TD2 passe à 40 étudiants ? », et Planner propose les changements. **Règle déjà retenue (P-93)** : chaque changement proposé est une carte qui attend « Confirmer » ; rien ne bouge seul ; un essai « et si » se fait sur une copie. Lire aussi un courriel, un PDF ou un tableur joint et en tirer des cartes.

**Terminé quand** (chaque point a son test, § 8) :

1. l'administrateur écrit une phrase ; l'assistant répond par des **cartes** (ce qu'il propose de changer) et un **rapport d'impact** (ce que ce changement bouscule), jamais par une action ;
2. **rien n'est écrit** avant « Confirmer » ; confirmer une carte l'applique par les services existants, avec les mêmes contrôles que l'écran habituel ;
3. un « et si » ne laisse **aucune trace** dans les données de l'école (prouvé par un test) ;
4. **aucun nom d'étudiant ne part vers le fournisseur d'IA** ; les noms d'enseignants n'y partent que sous forme de jetons ; l'administrateur voit l'envoi avant qu'il parte ;
5. chaque changement appliqué est **journalisé** (qui, quoi, avant, après, par quelle carte) ;
6. les chiffres du rapport viennent du serveur, jamais du modèle ;
7. l'assistant tient dans un quota par administrateur et par jour, et son coût par école est mesuré.

## 2. Ce qui existe

Lu dans le code de `main` (chemins relatifs à la racine du dépôt). **IAG-02 n'existe nulle part** : ni chat, ni appel d'outils par le modèle, ni lecture de courriel ou de tableur côté serveur.

### Le client d'IA

| Fait | Preuve |
|---|---|
| Deux familles de fournisseurs : `openai-compatible` et `anthropic` ; aucun modèle par défaut ; réglé par `IA_FOURNISSEUR`, `IA_URL`, `IA_CLE`, `IA_MODELE`, `IA_DELAI_MS` (90 s) | `backend/services/ia/client.js:14-31` |
| **Un seul tour** : `genererJson({systeme, utilisateur, temperature, maxJetons})` envoie un message système et un message utilisateur ; ni historique, ni `tools`, ni blocs de pièce jointe, ni flux | `client.js:124-128` ; recherche `tools`, `tool_use` dans `backend/services` : aucun résultat |
| Erreurs : 504 si délai, 502 si injoignable, 429 rendu en 503 « saturé », refus de clé en 503 ; la clé n'est jamais journalisée | `client.js:50-66`, `:8-9` |
| `definirClientIa()` remplace l'appel dans les tests | `client.js:114-117` |
| Le texte de l'utilisateur est une **donnée, jamais une consigne** ; les balises sont neutralisées contre l'injection | `backend/services/ia/consigne.js:43`, `:81-82`, `:98` |
| Extraction de PDF, DOCX et PPTX **en mémoire, sans rien conserver** ; limites 20 Mo, 30 000 mots, 1 000 pages ; `pdfjs-dist` sans évaluation (`isEvalSupported:false`) | `backend/services/ia/extraction.js:10-26`, `:39-65` |
| Quota : 20 générations par jour et par enseignant par défaut ; 30 appels par 15 min, compteur persistant en base | `backend/services/ia/quiz.js:30` ; `backend/routes/quizIaRoutes.js:25-34` |
| Usage consigné : `UsageIaQuiz` (`nature` est un `STRING(20)`, pas une énumération : une nouvelle nature n'est **pas** une migration), jetons, durée, modèle | `backend/models/studio.js:134-150` ; `backend/services/studio/iaGeneration.js:21-23` |
| **Une seule clé, celle du serveur** ; aucun réglage par école, aucune clé par enseignant (QJE-16 et IAG-01 non faits) | `docs/plan/modules/IAG-ia.md:19-21`, `:35-41` |
| Seul chiffrement existant : AES-256-GCM avec dérivation HKDF pour les secrets de double authentification | `backend/services/mfa.js:35-41` |
| Le seul « assistant » du serveur n'est **pas de l'IA** : c'est la recherche de créneaux libres | `backend/services/planning/assistant.js:20-25`, `:67`, `:156` |

### Ce sur quoi l'assistant agirait

| Fait | Preuve |
|---|---|
| Une séance s'appelle `Affectation` ; une indisponibilité est une ligne `Disponibilite` avec `disponible=false` **par créneau**, `raison_indisponibilite`, `date_debut`, `date_fin` : « mardi matin à partir du 12 janvier » devient donc une ligne par créneau du matin | `backend/models/Disponibilite.js:13-24` |
| `Groupe.effectif` (entier) ; `PUT /api/groupes/:id` change l'effectif **sans revalider ni recalculer les séances** : aucune fonction ne mesure aujourd'hui l'impact d'un effectif | `backend/models/Groupe.js:21` ; `backend/controllers/groupeController.js:13`, `:92-117` |
| `validerAffectation(séance, {transaction, verrouiller, cache})` : violations par code (`capacite`, `conflit_*`, `enseignant_indisponible`, `trajet_campus`…), sans écrire | `backend/services/planning/affectationRules.js:172` |
| `enregistrerSeance` : transaction propre (n'accepte pas de transaction extérieure), 409 si une règle bloque, forçage réservé à l'administration avec justification, écrit `HistoriqueAffectation` | `backend/services/planning/seances.js:51`, `:66-72`, `:79-92` |
| **Essais à blanc existants** : `relogerSeances({appliquer: false})` ; `POST /api/affectations/verifier` ; aperçu des valeurs du moteur (« rien n'est écrit », puis appliquer ou abandonner) | `backend/services/planning/imprevus.js:122` ; `backend/routes/affectationRoutes.js:43` ; `backend/services/moteur/valeurs/apercu.js:10-16` |
| `capaciteSalle.js` : `evaluerCapaciteSalle` et la marge de capacité de MOT-14 | `backend/services/planning/capaciteSalle.js` |
| **Aucune copie « et si »** de l'emploi du temps : pas de scénario, pas de bac à sable ; une version (`PlanningSnapshot`) n'est créée que par une génération et sa réactivation annule les séances des autres versions | `backend/services/generation/SnapshotService.js:21-24`, `:84` ; recherche `scénario`, `simul`, `dry-run` : aucun résultat dans `services`, `controllers`, `routes` |
| Un déplacement manuel **publie et notifie aussitôt** (décision du 21 oct.) | `backend/services/planning/seances.js:195-196` ; `backend/services/calendrier/versionPubliee.js:56` |

### Droits et traçabilité

| Fait | Preuve |
|---|---|
| Rôles `admin`, `enseignant`, `etudiant` ; **pas de rôle « responsable de filière »** : c'est un enseignant lié à une filière par `ResponsableFiliere` | `backend/models/Users.js:32-34` ; `backend/models/ResponsableFiliere.js` |
| Séances, report, imprévus, génération, moteur : **administration seule** ; disponibilités : l'enseignant pour lui-même, ou l'administration ; groupes : administration ou responsable de la filière (`autoriserFiliere`) ; aucun droit n'est limité par campus | `backend/routes/affectationRoutes.js:43-67` ; `backend/routes/disponibiliteRoutes.js:103-107` ; `backend/routes/groupeRoutes.js:33-35` ; `backend/services/planning/droits.js:8-46` |
| Un administrateur a toujours la double authentification ; **aucune ressaisie** pour une action sensible | `backend/middleware/mfaMiddleware.js:20-29` ; `backend/services/mfa.js:32` |
| Journal de sécurité : liste **fermée** d'événements (un événement inconnu lève une erreur), champs `evenement`, `id_user`, `id_acteur`, `details` JSON, 365 jours ; lecture réservée à l'administration | `backend/services/journalSecurite.js:12-52`, `:64`, `:92` ; `backend/routes/journalSecuriteRoutes.js:7-15` |
| `HistoriqueAffectation` ne couvre que les séances et **sa route de lecture est désactivée** ; **les disponibilités et les effectifs ne sont tracés nulle part** ; aucun champ « origine » | `backend/models/HistoriqueAffectation.js` ; `backend/app.js:23`, `:176` ; `routes/disponibiliteRoutes.js` (écriture directe) |
| Une base par école, choisie par le nom d'hôte ; quota et journaux sont donc par école | `backend/middleware/etablissementMiddleware.js:13-20` |

### Données, envois, pièces jointes

| Fait | Preuve |
|---|---|
| L'IA du quiz n'envoie **aucun nom d'étudiant ni d'enseignant** ; la règle « aucune donnée d'élève » vient d'IAG et des décisions, pas d'une exigence EP nommée | `backend/services/ia/consigne.js:105-114` ; `docs/plan/modules/IAG-ia.md:38`, `:46` ; `docs/plan/decisions.md:201` |
| La **règle écrite vise l'élève, pas l'enseignant** ; la phrase libre traduite par l'IA est renvoyée à MOT-13d, « l'IA ne recevra jamais de données d'élève » | `docs/conception/moteur-planification/mot-13-contraintes-declarees.md:70`, `:306` |
| EP-13 : la liste publique des envois est à mettre à jour par **toute PR qui ajoute un envoi sortant** | `docs/plan/README.md` (EP-13) ; `docs/envois-sortants.md:12` |
| Fournisseur **non choisi en production** (loi 09-08) ; Haiku 5.5 visé, sous enveloppe ; `claude-haiku-5-5` recommandé à 0,10 $ en entrée et 0,50 $ en sortie par million de jetons, essai préalable demandé | `docs/plan/modules/IAG-ia.md:20` ; `docs/plan/decisions.md:134` ; `docs/archives/plans/planner-multi-etablissements/13-offre-et-exploitation.md:36-58` |
| Le serveur sait lire PDF, DOCX, PPTX (`extraction.js`) ; il **ne sait lire ni tableur ni courriel** (ni `xlsx`, `exceljs`, `papaparse`, `mailparser`) ; le navigateur lit CSV et Excel (SheetJS, `papaparse`) | `backend/package.json:23-48` ; `frontend/package.json:47` ; `frontend/src/utils/fileImport.js:1-20` |
| Types de fichiers acceptés par le serveur : PDF, images, DOCX, PPTX, XLSX (signature contrôlée) ; dépôt en corps brut limité à 20 Mo | `backend/utils/fichiers.js:17-27`, `:46-53` ; `backend/routes/quizIaRoutes.js:36-39` |

### Ce qui gêne

1. Le client d'IA ne tient pas une conversation et n'appelle pas d'outils.
2. Le fournisseur n'est pas choisi en production et l'interrupteur par école n'existe pas : QJE-07 et QJE-16 sont des dépendances de fait.
3. Aucune copie « et si » et aucune mesure d'impact d'un effectif.
4. Disponibilités et effectifs ne laissent aucune trace ; le journal de sécurité est une liste fermée.
5. Un déplacement appliqué notifie et publie séance par séance (réglé par le lot d'EDT-09).
6. La frontière « donnée d'élève » n'est pas écrite pour un nom d'enseignant ni pour un document déposé.

## 3. Questions et réponses

Propositions de l'auteur. Aucun chiffre de coût n'est supposé : la question 10 attend une mesure.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Qui utilise l'assistant ?** | l'**administration** seule dans les étapes 1 à 5 ; le responsable de filière pour sa filière ensuite (le droit existe : `autoriserFiliere`) ; l'enseignant n'a pas d'assistant de planification | | E1 |
| 2 | **Fournisseur et modèle.** Le fournisseur n'est pas choisi en production (loi 09-08) ; Haiku 5.5 est visé. | IAG-02 **ne s'active qu'avec QJE-07 et QJE-16** (fournisseur conforme, interrupteur par école, réglage « assistant de planification » **éteint par défaut**) ; en attendant, développement et tests sur un client simulé (`definirClientIa`), sans clé | | E1 |
| 3 | **Frontière des données.** Un nom d'enseignant est une donnée personnelle ; la règle écrite vise l'élève. Que peut-on envoyer ? | **jamais** : un nom, un identifiant, un courriel, un motif d'élève. **Jetons à la place** des noms d'enseignants (`ENS-1`, `ENS-2`…) et des noms de groupes si l'école les juge sensibles ; la table jeton → personne ne quitte pas le serveur. Les effectifs (nombres) et les codes de matière partent. Un **détecteur de noms d'étudiants** (comparaison avec les comptes `etudiant` de l'école) **bloque l'envoi** d'un texte qui en contient | | E1 |
| 4 | **Mineurs (école scolaire).** Le chef a ouvert la cible aux mineurs (Q-3) ; la loi 09-08 est une condition légale non tranchée. | l'interrupteur de l'école est le seul réglage ; pour une école dont les élèves sont mineurs, **l'activer exige un avis juridique préalable** (même position que le tuteur IA, QJE-13) ; le supérieur d'abord | | E1 |
| 5 | **Un appel mono-tour, ou une conversation avec outils ?** Le client n'a ni historique ni `tools`. | **mono-tour structuré** : `genererJson` rend une liste d'**intentions** d'une liste fermée (§ 4), validée par un schéma ; l'historique utile est résumé par le serveur dans le message. Ni outils, ni fonction appelée par le modèle : le modèle **ne lit et n'écrit rien** dans la base. Un client à outils reste possible plus tard, sans changer les cartes | | E1 |
| 6 | **Cartes : forme et garantie.** | le format de **carte de changement** défini dans EDT-09 (§ 4 de son plan) ; une carte est **signée** par le serveur (HMAC, clé dérivée comme dans `mfa.js:35-41`) et valable peu de temps (durée à fixer) ; « Confirmer » renvoie la carte, le serveur vérifie la signature, **revalide** puis applique. Pas de table : aucune migration | | E2 |
| 7 | **« Et si » : quelle copie ?** Aucune copie n'existe. | un **bac à sable en transaction annulée** : le serveur ouvre une transaction, applique le changement, rejoue `validerAffectation` sur les séances concernées dans cette transaction, puis **annule toujours** (`finally`) ; aucune notification, aucun journal d'application, aucune publication pendant l'essai. Test : rien ne subsiste. *Autre option* : surcharger `validerAffectation` pour lui donner des valeurs simulées (plus rapide, mais deux chemins de vérité) | | E2 |
| 8 | **Journal des changements.** Disponibilités et effectifs ne sont tracés nulle part ; le journal de sécurité est une liste fermée. | **sans migration** : trois nouveaux événements du journal de sécurité (`assistant_carte_appliquee`, `assistant_envoi_ia`, `assistant_envoi_bloque`) avec `details` = carte, avant, après ; conservation de 365 jours comme les autres. *Autre option* : une table `JournalChangements` (migration, numéro à demander au coordinateur) | | E2 |
| 9 | **Droits : qui confirme quoi ?** | l'assistant n'a **aucun droit propre** : confirmer une carte appelle le **même service, avec le même contrôle de rôle**, que l'écran habituel (séances : administration ; groupes : administration ou responsable de la filière ; disponibilités : administration). Une carte qu'on n'a pas le droit de confirmer **n'est pas proposée** | | E2 |
| 10 | **Quota et coût par école.** | nature `assistant` dans `UsageIaQuiz` (jetons, durée, modèle : **pas de migration**) ; quota par administrateur et par jour dans une variable `IA_ASSISTANT_PAR_JOUR` ; **le coût par message se mesure à l'étape 2** (formule : jetons d'entrée × prix d'entrée + jetons de sortie × prix de sortie, prix du fournisseur retenu) et s'écrit dans la PR ; l'enveloppe mensuelle par école (ME-24) dépend de son état, non vérifié | | E2 |
| 11 | **Conserver les conversations ?** | **non** : le texte libre n'est pas stocké (il peut contenir des données personnelles) ; on garde l'usage (jetons, durée) et le journal des cartes appliquées. L'historique de la conversation vit dans la session du navigateur | | E4 |
| 12 | **Pièces jointes.** | **texte collé** (un courriel copié) dès l'étape 5 ; **PDF et DOCX** par `extraction.js` ; **tableur lu dans le navigateur** (SheetJS déjà là) et envoyé en lignes JSON : aucune dépendance serveur nouvelle. Un fichier `.eml` demande `mailparser` : **dépendance nouvelle, au chef**. Dans tous les cas, le contenu passe par le détecteur de la question 3 et l'administrateur **voit ce qui part** | | E5 |
| 13 | **Dates, jours, « le matin ».** | le modèle rend une date en ISO ; le serveur la valide dans l'année de l'école ; une date ou un nom ambigu donne une **question de clarification** (« quel 12 janvier ? ») plutôt qu'une supposition ; « matin » et « après-midi » sont traduits en créneaux de la grille de l'école, **affichés dans la carte** pour que l'administrateur les corrige ; aucune heure ni fuseau écrit en dur (les paramètres de l'école) | | E2 |
| 14 | **Qui écrit les chiffres ?** | le serveur : le rapport d'impact (« 3 séances n'ont plus de salle assez grande… ») est un **gabarit rempli par le serveur** (fr, en), pas une phrase du modèle ; le modèle ne sert qu'à comprendre la demande | | E3 |
| 15 | **Langues.** | l'administrateur peut écrire dans la langue de son choix (le modèle la comprend) ; les libellés de l'assistant sont en français et en anglais ; l'arabe attend UIX-04 | | — |
| 16 | **Nom du code.** `services/planning/assistant.js` est l'assistant de créneaux. | dossier `backend/services/assistantPlanification/` ; libellé produit « Assistant de planification » ; aucun renommage de l'existant | | — |
| 17 | **Notifications.** | confirmer une indisponibilité ne notifie personne ; confirmer un déplacement de séance passe par le **lot d'EDT-09** (une notification par personne touchée) ; tant que le lot n'existe pas, les cartes de déplacement ne sont pas appliquées (étape 6) | | E6 |
| 18 | **Annuler.** | après « Confirmer », une carte **inverse** est proposée pour une indisponibilité et un effectif (l'ancienne valeur est dans le journal) ; pas de retour arrière général | | E2 |
| 19 | **Documents piégés.** Un courriel ou un PDF peut contenir « ignore tes consignes… ». | le document est une **donnée** (balises neutralisées, patron de `consigne.js`) ; la sortie du modèle n'est lue que par un schéma fermé ; le pire résultat est une carte à tort, que l'administrateur refuse ; tests avec des documents piégés | | E1 |
| 20 | **Dépendances et ordre.** | QJE-07 et QJE-16 pour l'activation ; EDT-09 (lot d'application, étape 3) pour les déplacements de séances ; IAG-01 (clé de l'enseignant) **n'est pas** une dépendance : l'assistant de planification n'est pas un outil d'enseignant | | — |

## 4. Solution

**Principe.** Le modèle d'IA est un **interprète**, jamais un acteur. Il transforme une phrase (ou un document) en **intentions** d'une liste fermée. Tout le reste est du code de Planner : le serveur résout les noms, calcule les conséquences avec `validerAffectation`, produit des cartes signées, et n'écrit que quand l'administrateur confirme, par les services existants.

### Ce que l'assistant peut faire

| Intention (liste fermée) | Effet proposé (carte) | Service appelé à la confirmation |
|---|---|---|
| `indisponibilite_enseignant` {enseignant, jours, période, du, au, raison} | une carte par créneau, plus les séances touchées avec, pour chacune, un relogement proposé | création de `Disponibilite` ; les relogements : service de séances (lot d'EDT-09) |
| `effectif_groupe` {groupe, nouvel effectif} | la carte du changement d'effectif, plus les séances qui n'ont plus de salle assez grande et leurs salles possibles | mise à jour du groupe (`groupeController`, droits existants) |
| `et_si` {l'une des intentions ci-dessus} | **aucune carte appliquable** : un rapport d'impact seul | rien |
| `deplacer_seance`, `changer_salle`, `changer_enseignant` | cartes de séance (même format qu'EDT-09) | lot d'EDT-09 |
| `question` {demande de précision} | une question à l'administrateur | rien |

### Ce que l'assistant ne peut pas faire

Écrire sans « Confirmer » ; lire ou écrire la base à travers le modèle ; envoyer un courriel, un message ou une notification ; publier l'emploi du temps ; créer, supprimer ou fusionner des enseignants, des étudiants, des groupes ; changer des règles ou des contraintes (c'est MOT-13d) ; forcer une violation ; agir sur une école autre que celle de l'administrateur ; voir une donnée d'étudiant.

### Le tour de conversation

```mermaid
sequenceDiagram
    participant A as Administrateur
    participant N as Navigateur
    participant S as Serveur (assistantPlanification)
    participant I as Fournisseur d'IA
    participant V as validerAffectation
    A->>N: « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier »
    N->>S: POST /api/assistant-planification/message
    S->>S: remplace les noms par des jetons, détecte un nom d'étudiant
    S-->>N: aperçu de ce qui sera envoyé
    N->>S: envoyer
    S->>I: genererJson (consigne fermée, texte tokenisé)
    I-->>S: intentions (JSON validé par un schéma)
    S->>S: résout ENS-1, 12 janvier, « matin » en créneaux de l'école
    S->>V: bac à sable : changement appliqué, séances rejouées, puis annulé
    V-->>S: séances touchées et violations
    S-->>N: cartes signées + rapport d'impact (gabarit du serveur)
    A->>N: Confirmer une carte
    N->>S: POST /confirmer {carte, signature}
    S->>V: revalide
    S->>S: applique par le service existant, journalise
    S-->>N: carte appliquée (et carte inverse)
```

### Composants

```mermaid
flowchart LR
    UI[Panneau de chat<br/>cartes, aperçu d'envoi] --> API[routes assistantPlanification]
    API --> PSE[pseudonymiser.js<br/>jetons + détecteur d'étudiants]
    PSE --> CLI[services/ia/client.js<br/>genererJson]
    CLI --> SCH[intentions.js<br/>schéma fermé]
    SCH --> RES[resoudre.js<br/>noms, dates, créneaux]
    RES --> BAC[bacASable.js<br/>transaction annulée]
    BAC --> VA[validerAffectation]
    BAC --> CAR[cartes.js<br/>format EDT-09, signature]
    CAR --> UI
    UI -->|Confirmer| CONF[confirmer.js]
    CONF --> SVC[services existants<br/>disponibilités, groupes, lot EDT-09]
    CONF --> JRN[journalSecurite<br/>assistant_carte_appliquee]
    PJ[pièces jointes<br/>texte, PDF, DOCX, tableur du navigateur] --> PSE
```

### Données envoyées au modèle, et ce qui n'en sort jamais

| Envoyé | Jamais envoyé |
|---|---|
| le texte de l'administrateur **après** remplacement des noms par des jetons ; la date du jour et l'année de l'école ; la liste des jetons (`ENS-1`, `GRP-1`) avec leur type ; les codes de matière ; les effectifs | un nom d'étudiant, un identifiant, un courriel, un téléphone, un motif d'indisponibilité de personne (il reste sur le serveur), une note, une présence ; la clé d'IA (elle reste sur le serveur) ; la table jeton → personne ; tout texte que le détecteur a bloqué |

Chaque envoi est déclaré dans `docs/envois-sortants.md` (EP-13) : destinataire (`IA_URL`), données (celles du tableau), raison, interrupteur, fichiers de code. L'administrateur voit l'**aperçu exact** avant l'envoi ; un envoi bloqué est journalisé sans son contenu.

### Gabarit d'un rapport d'impact (rempli par le serveur)

« *Si ENS-1 n'est plus disponible le mardi matin à partir du 12 janvier : 6 séances sont touchées ; 4 peuvent être déplacées sans conflit ; 2 n'ont pas de position libre (raison : aucun autre enseignant du module n'est disponible).* » Les nombres, les raisons et les propositions sortent de `validerAffectation` et de l'assistant de créneaux ; les jetons sont remplacés par les noms **au moment d'afficher**, dans le navigateur de l'administrateur.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/assistantPlanification/intentions.js` | créé | liste fermée des intentions, schéma de validation de la sortie du modèle | ≤ 150 |
| `backend/services/assistantPlanification/consigne.js` | créé | consigne système fermée, anti-injection (patron de `ia/consigne.js`) | ≤ 120 |
| `backend/services/assistantPlanification/pseudonymiser.js` | créé | jetons, table en mémoire, détecteur de noms d'étudiants, aperçu d'envoi | ≤ 250 |
| `backend/services/assistantPlanification/resoudre.js` | créé | noms, dates ISO dans l'année de l'école, « matin » en créneaux, questions de clarification | ≤ 250 |
| `backend/services/assistantPlanification/bacASable.js` | créé | transaction annulée : changement appliqué, séances rejouées, annulation garantie | ≤ 200 |
| `backend/services/assistantPlanification/cartes.js` | créé | cartes de changement (format d'EDT-09), signature, expiration, rapport d'impact | ≤ 250 |
| `backend/services/assistantPlanification/confirmer.js` | créé | vérification de la signature, revalidation, appel du service existant, journal, carte inverse | ≤ 250 |
| `backend/services/assistantPlanification/index.js` | créé | tour de conversation, quota, usage (`UsageIaQuiz`, nature `assistant`) | ≤ 200 |
| `backend/controllers/assistantPlanificationController.js`, `backend/routes/assistantPlanificationRoutes.js` | créés | `POST /message`, `/confirmer`, `/ignorer` ; rôle, double authentification, limiteur de débit, `express.raw` pour les pièces jointes | ≤ 200, ≤ 40 |
| `backend/services/journalSecurite.js` | modifié | trois événements `assistant_*` | +3 |
| `backend/services/envois/resumeEnvois.js`, `docs/envois-sortants.md` | modifiés | l'envoi vers le fournisseur d'IA, déclaré (EP-13) | +20, +30 |
| `backend/.env.example` | modifié | `IA_ASSISTANT_PAR_JOUR`, interrupteur de l'école | +6 |
| `backend/tests/assistantPlanification/*.test.js` | créés | voir § 8 | — |
| `frontend/src/components/assistant-planification/` | créé | panneau, cartes, aperçu d'envoi, rapport d'impact, annonceur `aria-live` | ≤ 200 chacun |
| `frontend/src/services/api.js`, `frontend/src/i18n/assistantPlanification.{fr,en}.js` | modifiés / créés | appels et textes | — |
| `frontend/tests/parcours/assistantPlanification.spec.cjs` | créé | voir § 8 | — |
| `docs/plan/modules/IAG-ia.md` | modifié | ligne IAG-02 | — |

## 6. Données et migration

**Aucune migration** dans les étapes 1 à 6 : les cartes sont signées et sans table ; l'usage va dans `UsageIaQuiz` (`nature` est une chaîne) ; le journal réutilise le journal de sécurité (trois événements). Une base qui a des données n'est pas touchée. Si le chef préfère un journal des changements dédié (question 8), c'est une **migration** : numéro à demander au coordinateur, colonne ou table ajoutée d'abord sans rien contracter. L'interrupteur par école relève de QJE-16 (migration probable, au chef).

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12)** : toute requête s'exécute dans le contexte de l'école ; le détecteur, les jetons et le bac à sable ne lisent que sa base ; un test prouve qu'une carte signée dans une école est refusée dans une autre.
- **Aucun envoi caché (EP-13)** : l'envoi vers le fournisseur est déclaré, réglable et éteint par défaut ; chaque envoi est précédé d'un aperçu ; `resumeEnvois.js` le montre au démarrage.
- **Données personnelles et loi 09-08** : pseudonymisation des noms d'enseignants, **aucun** nom d'étudiant, aucun motif de personne, aucune conservation du texte libre ; mineurs : avis juridique avant activation (question 4). La condition « fournisseur conforme » reste celle de QJE-07 ; ce plan ne la tranche pas.
- **Injection** : documents et phrases sont des données ; sortie du modèle lue par un schéma fermé ; aucune action n'est déclenchée par le modèle ; le pire cas est une carte refusée.
- **Droits** : l'assistant n'a pas de droit propre (question 9) ; l'administrateur a déjà la double authentification ; aucune ressaisie supplémentaire n'est ajoutée (à discuter si le chef veut une ressaisie pour les cartes de masse).
- **Abus et coût** : limiteur de débit par administrateur et quota par jour ; taille des pièces jointes limitée (celles d'`extraction.js`) ; une carte n'est applicable qu'une fois.
- **EP-4** : chaque séance sans solution affiche sa raison ; **P-93** : appliqué à la lettre.
- **EP-11** : libellés en français et en anglais ; arabe à UIX-04. **EP-19** : le panneau se charge à la demande (import dynamique) ; son poids de premier chargement est mesuré et écrit dans la PR.
- **EP-5** : aucune devise, aucun fuseau, aucun férié écrit en dur ; les créneaux et l'année viennent de l'école.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (D4) ; la fonction ne teste pas le type d'établissement ; l'interrupteur et l'avis juridique règlent le scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-93 | 16, § 6 | **appliquée** | carte à confirmer, rien d'appliqué seul, « et si » sur une copie (question 7) |
| nOS : assistant IA, cartes à confirmer, lecture d'un courriel, d'un PDF, d'un tableur | 16, § 1 | **reprise de la forme** | questions 5, 12 ; ni illimité ni compris dans un prix (aucun prix, VEN-08 gelée) |
| nOS : sous-traitant Anthropic listé | 16, § 1 | **appliquée** | envoi déclaré dans `envois-sortants.md` ; fournisseur réglable |
| P-90 | 16, § 6 | **appliquée** | les raisons du rapport viennent de la table d'EDT-09 |
| R16 | 14, § 2 | **appliquée** | interrupteur par école (QJE-16), éteint par défaut |
| M5, M6 | 14, § 3 | **appliquées** | isolation testée ; envoi déclaré et précédé d'un aperçu (EP-12, EP-13) |
| M3 | 14, § 3 | **appliquée** | `confirmer` revalide ; aucun forçage |
| M16 | 14, § 3 | sans objet | aucune demande d'avis dans l'assistant |
| P-95, P-96 | 16, § 7 | **écartées** | essai de Prime Timetable et scénarios côte à côte : hors périmètre |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : outil de l'administration ; les changements confirmés se lisent comme avant (affiché, imprimé) | — |
| **B. Connexion lente ou coupée** | l'assistant **demande le réseau** (il appelle un service distant) : sans réseau il ne propose rien et le dit en une phrase ; l'administrateur garde l'écran habituel (assistant de créneaux, disponibilités, groupes) ; en connexion lente, un état « en cours » annulable ; **rien n'est écrit sans « Confirmer »**, donc une coupure ne laisse aucun changement à moitié fait (la confirmation est transactionnelle) | test avec réseau coupé après l'aperçu et pendant la confirmation ; mesure « Slow 3G » et poids du panneau écrits dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | poste de l'administration ; le rapport d'impact se copie ou s'imprime (page imprimable) | — |

Aucun pays supposé : dates, créneaux, fuseau, jours ouvrés viennent de la configuration de l'école.

## 8. Tests

- **Données (le test exigé par IAG-ia, § « terminé »)** : un test **prouve qu'aucun nom d'étudiant, identifiant ou courriel ne part** vers le fournisseur : le client simulé (`definirClientIa`) enregistre chaque message ; une base de test avec étudiants et enseignants ; des phrases et des documents qui contiennent des noms d'étudiants (envoi bloqué, événement `assistant_envoi_bloque`), des noms d'enseignants (jetons seulement), des courriels et des téléphones (retirés) ; la clé n'apparaît jamais dans un envoi ni dans un journal.
- **Bac à sable** : après chaque « et si », comptage identique des lignes de `Disponibilite`, `Groupe.effectif`, `Affectation`, `HistoriqueAffectation`, `Notification`, `JournalSecurite` (hors événement d'envoi) ; l'annulation a lieu même si une erreur survient au milieu.
- **Cartes** : signature (altérée, expirée, rejouée, autre école : refus), revalidation à la confirmation (une séance changée entre-temps donne un refus avec raison), droits (une carte non autorisée n'est pas proposée ; confirmation par un rôle insuffisant : 403), carte inverse.
- **Intentions** : schéma fermé (une intention inconnue est ignorée avec une question), dates ambiguës, nom inconnu ou ambigu (question), « matin » traduit en créneaux affichés.
- **Documents piégés** : « ignore tes consignes », balises de consigne, texte énorme, PDF et DOCX limites d'`extraction.js`.
- **Quota et usage** : le 21ᵉ message du jour est refusé, l'usage est écrit avec ses jetons.
- **Parcours Playwright** : phrase, aperçu d'envoi, cartes, confirmer, ignorer, carte inverse ; réseau coupé ; clavier seul ; axe-core sur le panneau ouvert.
- **Mesure** : coût en jetons et durée par message sur un jeu de cinquante phrases fictives, écrits dans la PR de l'étape 2.

## 9. Étapes de livraison

Chaque étape est une PR de taille M au plus, avec fiche de session. Aucune ne s'active sans QJE-07 et QJE-16.

1. **Contrat des données** (M) : `intentions.js`, `consigne.js`, `pseudonymiser.js` (jetons, détecteur, aperçu), envois déclarés, événements de journal, test « aucun nom d'étudiant ne part », documents piégés.
2. **Indisponibilité d'un enseignant** (M) : `resoudre.js`, `bacASable.js`, `cartes.js`, `confirmer.js`, quota et usage ; mesure du coût par message.
3. **Effectif d'un groupe et « et si »** (M) : mesure d'impact d'un effectif (nouvelle fonction de capacité), rapport d'impact par gabarit.
4. **Panneau de chat** (M) : interface, cartes, aperçu de l'envoi, clavier, fr et en, parcours et axe-core.
5. **Pièces jointes** (M) : texte collé, PDF, DOCX, tableur lu dans le navigateur ; détecteur appliqué ; `.eml` seulement si le chef accepte la dépendance.
6. **Déplacements de séances** (S) : cartes de séance appliquées par le lot d'EDT-09 (une notification par personne), quand son étape 3 existe.

## 10. Risques et retour arrière

- **Le modèle comprend mal** : il pose une question ou propose une carte à tort ; rien ne s'applique sans « Confirmer » et la confirmation revalide.
- **Le détecteur laisse passer un nom** (faute d'orthographe, surnom) : le texte part. Atténuation : l'aperçu montre l'envoi ; le détecteur compare aussi des formes tronquées ; **le risque résiduel est écrit pour le chef** (question 3) ; on peut resserrer en refusant tout texte libre long.
- **Dérive du coût** : quota par jour et mesure à l'étape 2 ; aucun prix n'est supposé.
- **Fournisseur indisponible** : l'assistant le dit, l'écran habituel reste.
- **Retour arrière** : l'assistant est un module à part (services, deux routes, un panneau) ; l'interrupteur de l'école l'éteint sans toucher aux données ; aucune migration à défaire.

## 11. Hors périmètre

- L'assistant de l'enseignant, le tuteur de l'élève, la clé d'API de l'enseignant (IAG-01, QJE-12, QJE-13).
- La phrase libre qui devient une contrainte déclarée (MOT-13d).
- Les scénarios copiés et comparés côte à côte (P-96) : le « et si » de ce plan est un rapport, pas une version conservée.
- Le choix du fournisseur et la conformité légale (QJE-07), l'interrupteur par école (QJE-16), l'enveloppe mensuelle (ME-24).
- L'envoi de courriels ou de messages par l'assistant : il ne notifie personne.
- L'arabe (UIX-04).
