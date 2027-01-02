# IAG-02 · L'assistant de planification en langage naturel — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · conception seule, hors chantier (mission de RLufwa, 5 déc. 2026) |
| Branche | `etude/iag-02-reajustement-cache` (lot 1 de la mission « planification assistée » du 12 déc. ; première version : `etude/iag-02-assistant-planification`) |
| Rédigé par | Claude Code, session de RLufwa, le 2026-12-05 ; **complété et accordé au studio le 2026-12-07** (livrable D de la mission de RLufwa) ; **repris le 2026-12-12** : réajustement automatique, cache, consignes du studio, plusieurs emplois du temps, travail en membre de la planification |
| Taille | L (dix étapes, aucune au-dessus de M) |
| **Validé** | **visé par le chef le 21 déc. 2026, vers 19 h 30** (outil de questions, « tels quels »), avec les questions 48 à 51 et la question 46 (réponse N9 de l'[avenant d'EDT-09](../emploi-du-temps/edt-09-avenant-nos.md)). **Fournisseur pour les essais** (chef, même date) : DeepSeek, famille `openai-compatible` du client existant, **sur des données fictives seules** (poste et école de démonstration fictive), jamais sur l'installation d'essai qui copie le référentiel de l'école ; le modèle prévu par QJE-07 le remplace avant tout essai avec les planificateurs |
| **Avenant du 24 déc.** | **nouvelle étape 2** : propositions de séance par le lot du studio, sur le client simulé ([avenant](iag-02-etape-2-propositions-lot.md)), **visé par le chef le 24 déc. vers 15 h 07** ; les étapes suivantes glissent d'un cran (§ 9) ; une carte de séance n'est pas signée (question 6) |
| **Ajouts du 17 déc.** | Coordinateur, à la demande du chef : questions **48** (pas de RAG pour planifier, outils de lecture ensuite), **49** (contraintes et disponibilités connues de l'assistant), **50** (relancer un enseignant par courriel, au geste du planificateur) et **51** (banc comparatif des modèles et grille des prix). Branche `doc/iag-02-contexte-relances`, partie de `etude/iag-02-reajustement-cache` |
| **Relecture du coordinateur (5–6 déc.)** | trois reprises demandées, **intégrées** : la **grille du § 9 des règles d'interface** pour le panneau **et** pour les cartes (§ 4, « Interface »), l'**appel au modèle hors de toute transaction**, avec une transaction d'essai bornée et la mesure de ses verrous à l'étape où le « et si » arrive (§ 3 q.7 et q.21), et le **format de carte d'EDT-09** (q.6) avec le vocabulaire des boutons aligné sur le studio (« Appliquer », RI-25). ADM-01 étant validé (#395), l'assistant **agit au nom du compte** : ses droits et sa portée bornent ce qu'il peut proposer (§ 3 q.9, § 7) |

Sources de cadrage : l'étude 16 sur nOS (`docs/etude-marche/16-planificateurs-nos-prime-qb365.md`, **pas encore sur `main`** : branche `doc/etude-planificateurs`, § 1, § 6, P-93) ; `docs/plan/modules/IAG-ia.md` ; `docs/plan/decisions.md` ; le code de `main` lu le 5 décembre. Le plan d'EDT-09 ([`edt-09-studio-planification.md`](../emploi-du-temps/edt-09-studio-planification.md)) définit la **carte de changement** et le **lot** que cette conception reprend ; la [vision du studio](../emploi-du-temps/studio-planification.md) fixe l'interface, les droits et l'ordre. [`regles-interface.md`](../../plan/regles-interface.md) s'applique à l'assistant comme à tout écran.

**Ce qui change au 7 décembre** (accord avec le studio) : l'assistant est un **panneau du studio**, pas une page à part ; ses cartes de séance **entrent dans le lot du studio** et ne s'écrivent dans les données qu'à « Appliquer » (appliquer n'est pas publier) ; le « et si » se calcule **en mémoire** avec le module de verdict partagé d'EDT-09 ; **aucune transaction de base de données n'est ouverte pendant l'appel au fournisseur d'IA** ; les droits sont ceux d'ADM-01 (rôle 9 ; **demander à l'assistant exige `planning.ecrire`**, la génération seule `planning.generer`, vision question 8) ; **sur un mois publié, les enseignants et l'appel voient le publié** : une carte appliquée reste invisible d'eux jusqu'à « Publier » (règle du chef, 7 déc.) ; les textes sont écrits en français, anglais et arabe (RI-28).

**Ce qui change au 12 décembre** (consignes du chef des 9 et 12 déc.) :

1. **Le réajustement est automatique.** Quand une demande ou un geste du planificateur dérange d'autres séances, l'assistant réajuste lui-même **dans le lot non publié du studio**, signale chaque modification, et le planificateur la garde, l'ajuste ou l'annule, d'un coup ou une par une. Cela **remplace** « cartes à confirmer, jamais appliquées seules » (§ 4, « Le réajustement automatique »).
2. **Un cache** permet de lire tous les emplois du temps utiles et de ne relire que ce qui a changé ; le contrat d'utilisation le mentionne (§ 4, « Le cache » et « Ce qui part chez le fournisseur »).
3. **L'assistant travaille comme un membre de la planification** : report d'une séance, ajustement après un report, disponibilités des enseignants, emploi du temps, conseil, et les autres gestes que le code connaît (§ 4, « L'assistant comme membre de la planification »).
4. **Plusieurs emplois du temps à la fois** : filières, niveaux et groupes ensemble d'abord ; comparer des versions d'un même emploi du temps viendra après (§ 4, « Plusieurs emplois du temps à la fois »).
5. **Consignes du studio** : séance prise et déplacée au curseur, dialogue en langage naturel, propositions faites de lui-même, demandes au planificateur quand une contrainte ne tient pas, clavier et raccourcis, fournisseur d'IA (§ 4).

**Ce qui ne change pas** : rien n'est publié ni notifié avant le geste du planificateur ; hors du studio, rien ne change (décisions A et B du 7 déc.) ; le modèle d'IA reste un **interprète** ; l'assistant agit avec les droits et la portée du compte connecté.

## 1. Objet et critère de « terminé »

**Demande du chef (5 déc.)** : un chat où l'on écrit « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier » ou « que se passe-t-il si le groupe TD2 passe à 40 étudiants ? », et Planner propose les changements. **Règle retenue le 5 déc. (P-93), révisée par le chef le 9 déc.** : un changement que l'assistant **propose de lui-même** reste une proposition qui attend un geste (« Ajouter au lot » ou « Appliquer », RI-25 : un seul mot pour la même chose, celui d'EDT-09) ; un changement que le **réajustement** apporte autour d'un geste du planificateur **entre seul dans le lot non publié**, est signalé, et se garde, s'ajuste ou s'annule ; **rien n'est écrit dans les données de l'école, publié ni notifié avant « Appliquer », puis « Publier »** ; un essai « et si » se fait en mémoire. Lire aussi un courriel, un PDF ou un tableur joint et en tirer des cartes.

**Terminé quand** (chaque point a son test, § 8) :

1. l'administrateur écrit une phrase ; l'assistant répond par des **cartes** (ce qu'il propose de changer) et un **rapport d'impact** (ce que ce changement bouscule) ; **ses seules écritures sont dans le lot non publié du navigateur**, jamais dans les données de l'école ;
2. **rien n'est écrit dans les données de l'école** avant « Appliquer » ; appliquer une carte la fait passer par les services existants, avec les mêmes contrôles que l'écran habituel ;
3. un « et si » ne laisse **aucune trace** dans les données de l'école (prouvé par un test) ;
4. **aucun nom d'étudiant ne part vers le fournisseur d'IA** ; les noms d'enseignants n'y partent que sous forme de jetons ; l'administrateur voit l'envoi avant qu'il parte ;
5. chaque changement appliqué est **journalisé** (qui, quoi, avant, après, par quelle carte) ;
6. les chiffres du rapport viennent du serveur, jamais du modèle ;
7. l'assistant tient dans un quota par administrateur et par jour, et son coût par école est mesuré ;
8. une carte de séance **entre dans le lot du studio** (même format, même aperçu avant et après que pour un déplacement à la main) ; **appliquer ne publie ni ne notifie** ; une carte refusée laisse tout en place (RI-54) ; un **réajustement** y entre seul, signalé, et s'annule en bloc ou une modification à la fois ;
9. **aucune transaction ni aucun verrou de base de données n'est tenu pendant l'appel au fournisseur** (prouvé par un test avec un fournisseur simulé lent) ;
10. le panneau **et les cartes** tiennent la **grille de relecture d'écran** de `regles-interface.md` (deux tableaux, § 4, « Interface »).
11. une séance prise et déposée au curseur dans le studio **déclenche un réajustement** : chaque séance dérangée est déplacée dans le lot, avec son avant, son après et sa raison ; **toutes** s'annulent d'un coup ou **une par une**, et une annulation qui en rend une autre impossible est dite et proposée en cascade, jamais faite en silence ;
12. le réajustement **ne touche jamais seul** une séance faite ou passée, une séance dont l'appel est commencé, une séance verrouillée, une séance voisine qui a une demande de report en cours (pas celle que l'on reporte), une séance hors des droits et de la portée du compte, ni l'enseignant d'une séance ;
13. le **cache** ne relit que ce qui a changé (prouvé par un compteur de lectures) ; il est isolé par école ; **rien n'en part chez le fournisseur** ;
14. ce qui part chez le fournisseur est **écrit champ par champ**, et la **phrase du contrat d'utilisation** est proposée au chef ;
15. les **cinq cas** de la planification (report, ajustement après un report, disponibilités, emploi du temps, conseil) ont chacun leur déroulé, testé de bout en bout sur un client simulé ;
16. le panneau, les propositions et le réajustement se pilotent **au clavier**, avec des raccourcis que l'on découvre sans documentation ;
17. un périmètre de **plusieurs filières, niveaux et groupes** se traite en un tour, avec les ressources partagées (enseignants, salles) prises en compte hors du périmètre.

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

### Mise à jour du 7 décembre : ce que le studio fixe depuis

| Fait | Preuve |
|---|---|
| La **carte de changement**, le **lot** (navigateur), « Appliquer » sans publication, « Annuler ce lot » (lot inverse), le **module de verdict partagé** et son jeu de données de la semaine sont définis | `docs/conception/emploi-du-temps/edt-09-studio-planification.md` § 4 |
| Les **raisons de refus** sont celles d'EDT-03 : 38 codes, texte français et anglais, élément visé, solution (plan visé le 5 déc.) | `docs/conception/emploi-du-temps/edt-03-explication-conflits.md` § 4 (branche `feat/edt-03-explication-conflits`, **pas sur `main`** : l'étape qui en dépend attend sa fusion) |
| Les **droits** d'ADM-01 existent en code (`planning.lire`, `ecrire`, `forcer`, `generer`, `publier`, `valider`) mais **aucune route de planning ne les utilise encore** | `backend/services/habilitations/matrice.js` ; `habilitationMiddleware.js` |
| Le **responsable de planification** (rôle 9) tient séances, génération, disponibilités des enseignants et studio ; les groupes et cours restent au rôle 4 ; la direction lit tout | `docs/conception/administration/adm-01-roles-habilitations.md` (A1, A2) |
| **Rien n'écrit de verrou de séance** aujourd'hui ; le studio en ajoute un (migration d'EDT-09, étape 5) | `edt-09-studio-planification.md` § 6 |
| Le client d'IA ne tient **aucune transaction** : l'appel dure jusqu'à 90 s (`IA_DELAI_MS`) | `backend/services/ia/client.js:14-31` |

### Mise à jour du 12 décembre : ce que le code offre pour travailler comme un planificateur

Lu dans le code de `origin/main` (`4be59141`) le 12 décembre ; **chaque ligne a été relue dans le fichier** (les numéros d'un premier balayage automatique étaient faux et ont été refaits).

| Fait | Preuve |
|---|---|
| **Le report existe de bout en bout** : l'enseignant demande (`createDemandeReport`) ; l'administration approuve (`traiterDemandeReport` : la demande passe à « à confirmer », **la séance ne bouge pas**) ; l'enseignant confirme (`confirmerReport`, « accepter » ou « proposer ») ; `appliquerReport` déplace la séance (statut `reporte`, date et créneau d'origine gardés), **publie et notifie aussitôt** | `backend/controllers/demandeReportController.js:80`, `:180` ; `backend/controllers/reportConfirmationController.js:19` ; `backend/services/planning/reportDecision.js:87` |
| `propositionsDeReport` choisit créneau et salle : **même créneau d'abord, puis même salle, puis plus petit écart d'heure** ; s'il n'y a rien le jour demandé, des dates proches ; **ce n'est pas un score**, c'est un tri | `backend/services/planning/reports.js:30`, `:46` |
| `proposerCreneauxSeance` filtre (salle libre, capacité, type, enseignant et groupe libres) puis trie les salles (salle actuelle, même campus, capacité croissante) ; les refus sont **comptés par raison** | `backend/services/planning/assistant.js:67`, `:156` |
| `verifierPlace` revalide la séance déplacée (409 si une règle bloque ; forçage réservé à l'administration, avec justification) | `backend/services/planning/reportDecision.js:27` |
| Report « plus tard » : `reporterPlusTard` met la séance à `a_reprogrammer` ; `reprogrammer` fixe une date et repasse la demande à « à confirmer » | `backend/services/planning/reportPlusTard.js:24`, `:67` |
| Autres gestes déjà codés : **absence** (`declarerAbsence` crée des indisponibilités « Absence : … »), **remplaçants** (compétent, puis moins chargé ce jour-là), `remplacerEnseignant`, **salle indisponible** (`relogerSeances`, essai à blanc avec `appliquer: false`), **journée annulée** (`annulerJournee`) | `backend/services/planning/imprevus.js:69`, `:45`, `:103`, `:122`, `:178` |
| **Aucun de ces services ne regarde l'effet en cascade** : seul `validerAffectation` juge la séance déplacée ; ni les autres séances dérangées, ni le **volume d'heures** d'un enseignement ne sont recalculés après un déplacement | `backend/services/planning/seances.js:51` ; `backend/services/planning/affectationRules.js:172` |
| **Aucun garde « séance faite » ni « appel commencé »** dans les services de report : le seul contrôle est la date (`date_passee`) ; le statut `realise` est posé par `marquerRealisees` ou à la clôture de l'appel ; `AppelSeance` n'est lu que par les présences, le visa et « Mes classes » | `backend/services/planning/affectationRules.js:233` ; `backend/services/planning/suivi.js:49` ; `backend/services/presences/appel.js:112-116` ; `backend/services/planning/visaSeances.js:2` |
| **Volume d'heures** : `suiviModules` rend, par enseignement, `heures_prevues`, `reste`, `non_planifie` (prévues moins planifiées) et `en_retard` (tolérance de 3 h) | `backend/services/planning/suivi.js:36`, `:65`, `:130-134` |
| **Disponibilités** : **déclarées, jamais déduites** ; une ligne par créneau et par plage de dates (`disponible`, `raison_indisponibilite`, `preference`) ; un permanent est disponible sauf déclaration contraire, **un vacataire seulement s'il déclare** ; un vœu « à éviter » ne bloque jamais | `backend/models/Disponibilite.js` ; `backend/services/planning/enseignants.js:18` |
| **Disponibilités manquantes** : le seul repérage est **par vacataire sans aucune déclaration** (`etatPreparation`), avec une **relance de masse** (`relancerVacataires`) ; **aucune demande ciblée par créneau ou par date, et aucun repérage de la disponibilité qui débloquerait une séance** | `backend/services/planning/preparation.js:170`, `:191` |
| **Surcharges et trous** : les règles jugent **une séance candidate** (`max_heures_enseignant`, `max_heures_groupe`, `conflit_*`) ; **aucune fonction ne balaie les surcharges existantes ni les trous d'un groupe** ; `chargesEnseignants` donne les heures prévues et le service dû | `backend/services/planning/affectationRules.js:172` ; `backend/services/planning/enseignants.js:63` |
| **Aucun cache à durée de vie dans le serveur** : les seules `Map` vivent le temps d'une passe de validation | `backend/services/planning/affectationRules.js:84` |
| `Affectation` ne désactive pas les horodatages : `updatedAt` existe par défaut de Sequelize (**à confirmer sur une base réelle**) ; **aucune fonction ne rend la « dernière modification » d'une semaine** ; le plan d'EDT-09 suppose déjà ce champ | `backend/models/Affectation.js` (pas d'option `timestamps`) ; `backend/config/db.js:15-18` ; `edt-09-studio-planification.md` (version du jeu de données) |
| Le client d'IA envoie `system` en **chaîne simple**, sans `cache_control` ; les jetons de cache du fournisseur ne sont pas lus | `backend/services/ia/client.js:96-97` |
| **Aucun texte de contrat d'utilisation** dans le dépôt ; le plus proche est le **contrat de sous-traitance** (sous-traitant ultérieur, base de transfert) ; les flux sortants sont déclarés dans `docs/envois-sortants.md` (un tableau par flux) et les traitements dans le **registre** (T-05 emploi du temps, T-12 génération par IA) | `docs/plan/conformite.md:28`, `:68` ; `docs/envois-sortants.md` ; `docs/conformite/registre-traitements.md` |
| **Aucun raccourci clavier global** ni palette de commandes : `Ctrl+K`, `Ctrl+Z`, `Ctrl+Maj+Z` et `Échap` sont libres ; le motif existant ignore les champs de saisie et les touches modificatrices | `frontend/src/pages/studio/Epreuve.jsx:69-80` ; `frontend/src/components/studio/editeur/EditeurQuestion.jsx:66-75` (`Ctrl+S`, éditeur de quiz) |

### Ce qui gêne

1. Le client d'IA ne tient pas une conversation et n'appelle pas d'outils.
2. Le fournisseur n'est pas choisi en production et l'interrupteur par école n'existe pas : QJE-07 et QJE-16 sont des dépendances de fait.
3. Aucune copie « et si » et aucune mesure d'impact d'un effectif ; le module de verdict d'EDT-09 en fournira le moyen.
4. Disponibilités et effectifs ne laissent aucune trace ; le journal de sécurité est une liste fermée.
5. Un déplacement appliqué notifie et publie séance par séance (réglé par le lot d'EDT-09 : appliquer ne notifie pas).
6. La frontière « donnée d'élève » n'est pas écrite pour un nom d'enseignant ni pour un document déposé.
7. Une transaction ouverte pendant l'appel au fournisseur tiendrait une connexion de la base pendant des secondes : à interdire par conception.
8. **Aucun service ne mesure l'effet en cascade d'un déplacement** (autres séances, volume d'heures) : le réajustement demandé par le chef est à construire sur `validerAffectation`, le module partagé d'EDT-09 et sa chaîne locale (E7).
9. **Aucun balayage** des trous, des surcharges et de la disponibilité qui débloquerait une séance : « À signaler » est à écrire.
10. **Aucun cache de données** : le premier cache à durée de vie du serveur est celui de l'assistant, avec son invalidation et ses tests.
11. **Aucun garde « séance faite » ni « appel commencé »** hors des présences : le réajustement les lit lui-même.

## 3. Questions et réponses

Propositions de l'auteur. Aucun chiffre de coût n'est supposé : la question 10 attend une mesure.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Qui utilise l'assistant ?** | le **responsable de planification (rôle 9)**, dans sa portée, et la direction en lecture seule d'un « et si » (`planning.lire`) ; l'enseignant n'a pas d'assistant de planification. L'accès exige en plus l'**activation par l'école** (QJE-16) | | E1 |
| 2 | **Fournisseur et modèle.** Le fournisseur n'est pas choisi en production (loi 09-08) ; Haiku 5.5 est visé. | IAG-02 **ne s'active qu'avec QJE-07 et QJE-16** (fournisseur conforme, interrupteur par école, réglage « assistant de planification » **éteint par défaut**) ; en attendant, développement et tests sur un client simulé (`definirClientIa`), sans clé | | E1 |
| 3 | **Frontière des données.** Un nom d'enseignant est une donnée personnelle ; la règle écrite vise l'élève. Que peut-on envoyer ? | **jamais** : un nom, un identifiant, un courriel, un motif d'élève. **Jetons à la place** des noms d'enseignants (`ENS-1`, `ENS-2`…) et des noms de groupes si l'école les juge sensibles ; la table jeton → personne ne quitte pas le serveur. Les effectifs (nombres) et les codes de matière partent. Un **détecteur de noms d'étudiants** (comparaison avec les comptes `etudiant` de l'école) **bloque l'envoi** d'un texte qui en contient | | E1 |
| 4 | **Mineurs (école scolaire).** Le chef a ouvert la cible aux mineurs (Q-3) ; la loi 09-08 est une condition légale non tranchée. | l'interrupteur de l'école est le seul réglage ; pour une école dont les élèves sont mineurs, **l'activer exige un avis juridique préalable** (même position que le tuteur IA, QJE-13) ; le supérieur d'abord | | E1 |
| 5 | **Un appel mono-tour, ou une conversation avec outils ?** Le client n'a ni historique ni `tools`. | **mono-tour structuré** : `genererJson` rend une liste d'**intentions** d'une liste fermée (§ 4), validée par un schéma ; l'historique utile est résumé par le serveur dans le message. Ni outils, ni fonction appelée par le modèle : le modèle **ne lit et n'écrit rien** dans la base. Un client à outils reste possible plus tard, sans changer les cartes | | E1 |
| 6 | **Cartes : forme et garantie.** | **l'enveloppe unique de carte d'EDT-09 (§ 4 de son plan), avec son champ `objet`** : `seance` (six types depuis le 9 déc. : `retirer` s'ajoute aux cinq premiers ; **l'assistant ne propose pas `retirer`**), `disponibilite` ou `effectif` ; `origine: "assistant"` ; la carte de l'assistant y ajoute seulement `signature` et `expire`. **Les cartes de disponibilité et d'effectif ne sont pas des séances** : elles ne passent ni par `validerAffectation` ni par le lot et s'appliquent par leur service à « Appliquer » ; le lot n'accepte que `objet = seance`. Le corps (avant, après, verdict, violations, `ecart_au_publie`) est identique, pour que le studio la montre comme une carte à la main. **Deux champs facultatifs s'y ajoutent pour le réajustement** : `groupe` (le réajustement d'origine) et `revue` (`a_verifier`, `gardee`, `ajustee`) ; ils sont **à reporter dans le plan d'EDT-09** (lot 2 de la mission), qui possède l'enveloppe. **Le format est celui d'EDT-09 et son complément posté sur #381** ; si la carte y change, l'assistant la suit (un test de cohérence échoue sinon). Une carte est **signée** par le serveur (HMAC, clé dérivée comme dans `mfa.js:35-41`) et valable peu de temps (durée à fixer) ; « Appliquer » renvoie la carte, le serveur vérifie la signature, **revalide** puis applique. Pas de table : aucune migration. **Avenant du 24 déc. (question 4)** : une carte de **séance** n'est pas signée, car elle ne s'applique que par `POST /api/studio-planification/lots`, qui revérifie droit, portée, version et verdict sous verrou ; la signature reste pour les cartes de disponibilité et d'effectif | | E3 |
| 7 | **« Et si » : quelle copie ?** Aucune copie n'existe. | **une copie en mémoire** : le serveur charge le jeu de données de la semaine (celui d'EDT-09), y applique le changement **dans la mémoire du processus**, rejoue le module de verdict partagé sur les séances touchées et rend le rapport. **Aucune écriture, donc aucune trace possible** (plus fort qu'une annulation). Une indisponibilité qui court sur plusieurs semaines boucle sur les semaines de la période de l'école, avec un plafond. *Repli tant que le module partagé n'existe pas* : une transaction toujours annulée (`finally`), **ouverte seulement après la réponse du modèle** et **bornée dans le temps** (verrou de lecture par séance, délai maximal de quelques secondes au-delà duquel l'essai est abandonné et le dit) ; elle est écartée dès l'étape 1 d'EDT-09 faite, pour ne garder qu'un chemin de vérité (les tests de caractérisation d'EDT-09 le garantissent : l'évaluateur est **un seul code**, appelé aussi par `validerAffectation`). **L'appel au fournisseur ne se fait jamais dans cette transaction** : l'ordre est figé par la question 21. En production, cette transaction d'essai pose des verrous sur la base de l'école : **mesure-les à l'étape où l'essai arrive** (durée du verrou, séances bloquées, attente des écritures concurrentes) et écris le chiffre dans la PR ; au-delà du seuil d'EDT-09 pour un geste d'écran, l'essai passe au module en mémoire seul | | E3 |
| 8 | **Journal des changements.** Disponibilités et effectifs ne sont tracés nulle part ; le journal de sécurité est une liste fermée. | **sans migration** : trois nouveaux événements du journal de sécurité (`assistant_carte_appliquee`, `assistant_envoi_ia`, `assistant_envoi_bloque`) avec `details` = carte, avant, après ; conservation de 365 jours comme les autres. *Autre option* : une table `JournalChangements` (migration, numéro à demander au coordinateur) | | E3 |
| 9 | **Droits : qui applique quoi ?** | l'assistant n'a **aucun droit propre** et **agit au nom du compte connecté** : il ne propose que ce que les **droits nommés et la portée de ce compte** permettent (matrice d'ADM-01, § 4.2 ; réponse 6c ; #395 validé). Appliquer une carte appelle le **même service, avec le même droit et la même portée**, que l'écran habituel d'ADM-01. **Séances et lot** : `planning.ecrire` à la portée de chaque séance ; **disponibilités des enseignants** : rôle 9 (A1) ; **effectif d'un groupe** : rôle 4 (groupes) : une carte d'effectif **n'est pas proposée** au rôle 9 s'il n'a pas aussi le rôle 4 (elle devient une information dans le rapport). Une carte qu'on n'a pas le droit d'appliquer **n'est pas proposée** ; une séance hors de la portée du compte n'est jamais proposée et le rapport dit pourquoi. Les routes utilisent `exigerDroit` et `exigerPortee`, jamais `requireAdmin`. **L'enseignant n'utilise pas l'assistant** : sa part d'un report (confirmer) passe par le circuit existant (question 42) | | E3 |
| 10 | **Quota et coût par école.** | nature `assistant` dans `UsageIaQuiz` (jetons, durée, modèle : **pas de migration**) ; quota par administrateur et par jour dans une variable `IA_ASSISTANT_PAR_JOUR` ; **le coût par message se mesure à l'étape 3** (formule : jetons d'entrée × prix d'entrée + jetons de sortie × prix de sortie, prix du fournisseur retenu) et s'écrit dans la PR ; l'enveloppe mensuelle par école (ME-24) dépend de son état, non vérifié | | E3 |
| 11 | **Conserver les conversations ?** | **non** : le texte libre n'est pas stocké (il peut contenir des données personnelles) ; on garde l'usage (jetons, durée) et le journal des cartes appliquées. L'historique de la conversation vit dans la session du navigateur | | E4 |
| 12 | **Pièces jointes.** | **texte collé** (un courriel copié) dès l'étape 9 ; **PDF et DOCX** par `extraction.js` ; **tableur lu dans le navigateur** (SheetJS déjà là) et envoyé en lignes JSON : aucune dépendance serveur nouvelle. Un fichier `.eml` demande `mailparser` : **dépendance nouvelle, au chef**. Dans tous les cas, le contenu passe par le détecteur de la question 3 et l'administrateur **voit ce qui part** | | E9 |
| 13 | **Dates, jours, « le matin ».** | le modèle rend une date en ISO ; le serveur la valide dans l'année de l'école ; une date ou un nom ambigu donne une **question de clarification** (« quel 12 janvier ? ») plutôt qu'une supposition ; « matin » et « après-midi » sont traduits en créneaux de la grille de l'école, **affichés dans la carte** pour que l'administrateur les corrige ; aucune heure ni fuseau écrit en dur (les paramètres de l'école) | | E3 |
| 14 | **Qui écrit les chiffres ?** | le serveur : le rapport d'impact (« 3 séances n'ont plus de salle assez grande… ») est un **gabarit rempli par le serveur** (fr, en), pas une phrase du modèle ; le modèle ne sert qu'à comprendre la demande | | E7 |
| 15 | **Langues.** | l'administrateur peut écrire dans la langue de son choix (le modèle la comprend) ; les libellés de l'assistant sont **écrits en français, anglais et arabe** (RI-28, bloquante) ; l'affichage de droite à gauche et la police arabe viennent avec UIX-04 ; propriétés logiques dès E4 | | E4 |
| 16 | **Nom du code.** `services/planning/assistant.js` est l'assistant de créneaux. | dossier `backend/services/assistantPlanification/` ; libellé produit « Assistant de planification » ; aucun renommage de l'existant | | — |
| 17 | **Notifications.** | appliquer une indisponibilité ne notifie personne ; une carte de séance (déplacement, relogement) **s'ajoute au lot du studio** et **ne s'applique que par « Appliquer »**, qui n'écrit pas de notification ; « Publier » envoie **une seule notification par personne** (EDT-09). Tant que le lot n'existe pas, les cartes de séance ne sont pas proposées (étape 10) | | E10 |
| 18 | **Annuler.** | après « Appliquer », une carte **inverse** est proposée pour une indisponibilité et un effectif (l'ancienne valeur est dans le journal) ; pas de retour arrière général | | E3 |
| 19 | **Documents piégés.** Un courriel ou un PDF peut contenir « ignore tes consignes… ». | le document est une **donnée** (balises neutralisées, patron de `consigne.js`) ; la sortie du modèle n'est lue que par un schéma fermé ; le pire résultat est une carte à tort, que l'administrateur refuse ; tests avec des documents piégés | | E1 |
| 20 | **Dépendances et ordre.** | QJE-07 et QJE-16 pour l'activation ; EDT-09 (lot d'application, étape 3, **livrée après l'étape 9** : lectures de l'enseignant et notification à la publication) pour les déplacements de séances ; IAG-01 (clé de l'enseignant) **n'est pas** une dépendance : l'assistant de planification n'est pas un outil d'enseignant | | — |
| 21 | **Appel au modèle et transactions.** | **règle de conception** : l'ordre est (1) pseudonymiser, (2) **appeler le fournisseur, sans transaction ni verrou ouverts**, (3) valider la sortie, (4) résoudre les noms, (5) calculer l'impact **en mémoire** (question 7), (6) signer les cartes. Une transaction de base ne s'ouvre qu'à « Appliquer », pour la seule application ; la transaction d'essai de repli de la question 7, quand elle sert, s'ouvre **après** la réponse du modèle et **après** la résolution des noms, avec un délai maximal, et n'est jamais tenue pendant l'appel. Test : un fournisseur simulé qui attend 5 s ne laisse aucune connexion de la base prise | | E1, E3 |
| 22 | **Où se trouve l'assistant à l'écran ?** | **un panneau du studio** (volet latéral), ouvert par un bouton **hors de la barre** (le plafond de 5 commandes est celui du studio) et par la palette Ctrl+K (« Demander à l'assistant ») ; **plein écran sous 700 px** ; le focus entre dans le champ de saisie à l'ouverture et revient au bouton à la fermeture (Échap) | | E4 |
| 23 | **Les cartes de séance vont-elles au lot ?** | **oui, toujours.** Une proposition que l'assistant fait **de lui-même** : « Ajouter au lot », puis « Appliquer » (EDT-09). Un **réajustement** autour d'un geste du planificateur : **il entre seul dans le lot**, marqué « à vérifier » (questions 30 à 33). Une carte de **disponibilité** ou d'**effectif** (`objet` différent de `seance`) s'applique à « Appliquer », car elle ne touche aucune séance | | E4, E5, E10 |
| 24 | **Mots à l'écran.** | l'écran dit **« proposition »** et **« Appliquer »**, jamais « carte », « intention », « jeton » ni « signature » (RI-24). **Un seul mot par action (RI-25)** : « Appliquer » fait entrer un changement dans les données — celui de la disponibilité, de l'effectif, et celui du lot du studio ; « Ajouter au lot » prépare une proposition de séance ; **« Confirmer » n'est pas employé**, car rien de ce que fait l'assistant n'est irréversible (RI-07 : on annule, on ne confirme pas). **Le réajustement ajoute deux mots, « Garder » et « Ajuster »** (question 31). Le bouton d'envoi s'appelle « Envoyer ». Les noms réels des enseignants et groupes **remplacent les jetons dans le navigateur** de la personne autorisée, au moment d'afficher | | E4 |
| 25 | **Raisons et solutions.** | les refus et les séances sans solution reprennent **le catalogue d'EDT-03** (code, élément visé, solution), comme le studio ; le rapport d'impact les cite par ce catalogue, jamais par une phrase du modèle | | E7 |
| 26 | **Séances verrouillées.** | l'assistant **ne propose jamais** de déplacer une séance verrouillée (RI-58) ; s'il le faudrait pour tenir la demande, il le dit dans le rapport (« la séance X est verrouillée ») | | E10 |
| 27 | **États du panneau** (RI-27) | quatre états distincts : **première utilisation** (une phrase et trois exemples de demandes), **chargement** (« l'assistant réfléchit », annulable, indicateur après 1 s), **vide** (« aucune proposition : précisez la demande »), **erreur** (réseau ou fournisseur : la phrase est gardée et « Réessayer ») ; plus **assistant éteint** (« non activé par votre école ») et **quota atteint** (« reprise demain », avec l'écran habituel en repli) | | E4 |
| 28 | **Ordre avec le studio.** | E1 d'IAG-02 n'a **aucune dépendance** (client simulé) ; E2 (cache) attend EDT-09 E1 (jeu de données) ; E3 (report) attend E2 ; E4 (panneau complet) attend EDT-09 E3 et E4 (lot, clavier) ; E5 (réajustement dans le lot) attend EDT-09 E3 et E7 (chaîne locale) ; **le verrou d'EDT-09 (E5) n'est pas une dépendance** (E7 passe avant, réponse du chef du 12 déc.) ; E6 à E10 suivent ; **E3 d'EDT-09 attend elle-même son étape 9** (ordre d'EDT-09 : 1, 2, 9, 3…) | | toutes |
| 29 | **« Saisir une séance au curseur et la déplacer » : que veut dire « saisir » ?** | **la prendre** à la souris ou au doigt (ou au clavier, mode déplacement d'EDT-09) **puis la déposer** ; la dépose donne le verdict, puis le réajustement si une règle bloque ou si d'autres séances sont dérangées. **Créer** une séance reste le formulaire actuel, hors du studio, dans ce plan | | E5 |
| 30 | **Qui réajuste : le modèle d'IA ou le code ?** | **le code.** Le modèle ne sert qu'à comprendre une phrase. La recherche est celle d'EDT-09 (chaîne locale de profondeur 2, E7, puis le noyau `Deplacements`, E8) sur l'évaluateur unique : reproductible, testable, et **aucune donnée ne part chez le fournisseur** pour un geste à la souris. Ce que le chef appelle « l'IA qui réajuste » est l'assistant dans son ensemble | | E7 |
| 31 | **Réajustement : mots et gestes.** | un réajustement est un **groupe** de modifications du lot, marquées « à vérifier » ; trois gestes, par modification ou pour le groupe : **« Garder »** (relue, elle perd la marque), **« Ajuster »** (ouvre « Déplacer vers… » sur cette séance ; le reste du groupe est recalculé), **« Annuler »**. **« Appliquer » reste le seul mot qui écrit dans les données.** Pas de fenêtre de confirmation (RI-07). « Appliquer » reste possible avec des modifications « à vérifier » : le résumé avant l'application dit combien (« 3 réajustements non relus ») | | E7 |
| 32 | **Ce que le réajustement ne touche jamais seul.** | séance **passée ou du jour** ; séance au statut `realise`, `annule` ou `a_reprogrammer` ; séance dont l'**appel est commencé** ; séance **verrouillée** (RI-58, EDT-09 E5 ; le réajustement passe **avant** E5 depuis la réponse du chef du 12 déc. : tant que le verrou n'existe pas, cette exclusion est sans objet) ; **séance voisine** avec une **demande de report en cours** (`en_attente`, `a_confirmer`, `a_reprogrammer`) : la règle vaut pour les séances que l'on **dérange**, **pas pour celle que l'on reporte** (c'est le geste) ; séance **hors des droits ou de la portée** du compte ; **l'enseignant d'une séance** (changer de personne est une proposition `changer_enseignant`, jamais un réajustement) ; examens et réservations (ils comptent comme occupations). **Profondeur 2, au plus N séances** par réajustement, N à fixer par la mesure d'EDT-09 E7 ; au-delà, l'assistant le dit et renvoie à la génération | | E7 |
| 33 | **Annuler une modification seule, quand une autre en dépend.** | l'annulation d'une modification **recalcule les autres du groupe** ; celles qui deviennent impossibles sont **nommées** (« TD Réseaux dépendait de cette place ») et l'écran propose « Annuler aussi (2) » ; **jamais d'annulation en cascade silencieuse**. « Annuler tout le réajustement » défait le groupe entier. Après « Appliquer », le lot inverse d'EDT-09 reste la seule voie | | E7 |
| 34 | **Cache : ce qu'il garde, où, combien de temps.** | voir § 4, « Le cache » : jeu de données par (école, filière, semaine) en **mémoire du serveur** ; **version** par liste d'identifiants et de dates, table par table ; **relecture des seules lignes modifiées** ; **10 minutes** au plus sans usage ; borne de mémoire fixée par la mesure d'EDT-09 E1 ; isolation par école ; vidé à chaque écriture et au redémarrage. **Aucune table, aucune migration** ; **`updatedAt` des séances, disponibilités, salles, groupes et événements à confirmer sur une base réelle** (sinon une colonne de plus : migration, numéro à demander au coordinateur) | | E2 |
| 35 | **Conseil : chiffres et raisons par gabarit, ou prose du modèle ?** | **gabarit rempli par le serveur** (question 14) : le modèle ne reçoit aucun extrait d'emploi du temps. La prose du modèle sur un extrait réduit est possible plus tard ; elle exigerait la variante B de la phrase du contrat (question 36) et la liste « extrait réduit » du § 4 | | E8 |
| 36 | **Contrat d'utilisation et registre.** | la **phrase** du § 4 (variante A : le texte de la demande part, anonymisé ; variante B : plus un extrait réduit) ; **une ligne à ouvrir dans le registre des traitements** (règle C-5) et **une ligne dans `docs/envois-sortants.md`** (EP-13), à l'étape 1 ; le **texte final du contrat et l'avis juridique sont au chef** ; **le dépôt n'a aucun contrat d'utilisation** : où il vit est une question au chef | | E1 |
| 37 | **Plusieurs emplois du temps à la fois : périmètre.** | **par défaut la portée du compte** (ses filières) ; le planificateur le **restreint ou l'élargit** dans le panneau (filières, niveaux, groupes) ; **les ressources partagées** (enseignants, salles) sont prises en compte **même hors périmètre** ; un lot peut couvrir plusieurs filières, la publication reste par (filière, mois) ; plafond de semaines et de filières par tour fixé par la mesure | | E2, E4 |
| 38 | **Fournisseur d'IA et modèle.** | voir § 4, « Fournisseur d'IA » : le client existant (QJE-07), famille `anthropic`, **`claude-haiku-5-5`** d'abord (interprète mono-tour) ; un modèle plus fort seulement si la mesure sur cinquante phrases le demande ; **une seule clé, celle du serveur** ; **pas de cache chez le fournisseur**. Le choix final et la conformité sont au chef (QJE-07) | | E1 |
| 39 | **Ordre des cas, et des autres gestes.** | (1) report, (2) ajustement après un report, (3) disponibilités, (4) emploi du temps, (5) conseil ; **puis** absence d'un enseignant et salle indisponible (code existant : `imprevus.js`), journée annulée et rattrapages, examens et surveillants. Un plan court par geste de la suite | | E3 à E10 |
| 40 | **« À signaler » : quand, et par qui ?** | calculé **par le serveur, sans modèle** (trous, surcharges, séances à placer, retards de volume, demandes de report en attente, indisponibilités qui touchent des séances), **à l'ouverture du studio et après un changement** ; il **n'écrit rien** et **n'appelle jamais le fournisseur en tâche de fond** ; chaque ligne mène à un bouton « Réajuster » ou « Proposer » | | E8 |
| 41 | **Quand une contrainte ne tient pas : que demande l'assistant ?** | cinq demandes (§ 4, « Ce que l'assistant attend du planificateur ») : une disponibilité à demander, un choix entre deux options, une salle à libérer, une préférence à relâcher, un forçage. **Il n'envoie rien** : il donne le texte du message à copier. **Pas de « demande de disponibilité » ciblée dans ce plan** : ce serait une fonction nouvelle (modèle et notification) ; la relance de masse existante reste là | | E6 |
| 42 | **Report : comment s'articule-t-il avec le circuit existant ?** | l'assistant **aide à choisir** (options comparées) puis **réutilise le circuit** : « Proposer à l'enseignant » appelle l'approbation existante (`a_confirmer`), l'enseignant confirme (`confirmerReport`) et `appliquerReport` applique, comme aujourd'hui (**décision A : hors du lot, rien ne change**). Si le créneau choisi dérange d'autres séances, **le groupe reste dans le lot tant que l'enseignant n'a pas confirmé** (rien n'est appliqué avant), voir la question 46 ; à l'acceptation, `verifierPlace` revalide (409 si la place n'est plus libre) | | E3, E5 |
| 43 | **Raccourcis clavier.** | voir § 4, « Clavier » : au niveau du studio **`Ctrl+K`** (palette), **`Ctrl+/`** (feuille des raccourcis), `Ctrl+Z` et `Ctrl+Maj+Z` (le lot ; un réajustement compte pour un pas) ; **touches simples seulement quand le focus est dans la liste des propositions** (WCAG 2.1.4) ; jamais `Ctrl+Alt` (AltGr) ; rien dans un champ de saisie sauf `Ctrl+K` | | E4 |
| 44 | **Volume d'heures après un déplacement.** | une fonction **`volumes.js`** rend, avant et après, `reste`, `non_planifie` et `en_retard` des **seuls enseignements touchés** (même calcul que `suiviModules`, restreint) ; un retard créé est **dit dans le rapport**, jamais bloqué (ce n'est pas une règle de `validerAffectation`) | | E5 |
| 45 | **Trou dans l'emploi du temps d'un groupe : définition.** | une plage libre **entre deux séances d'un même groupe le même jour**, plus longue qu'un **seuil par école** (réglage ; **aucune valeur écrite en dur**, EP-5) ; **signalé seulement si l'école fixe un seuil** | | E8 |
| 46 | **Report avec dérangement : comment le report et son groupe s'appliquent et se publient ensemble ?** (relecture du coordinateur, 12 déc.) | à l'acceptation de l'enseignant, **une seule route du lot** applique le report et son groupe en une transaction, puis la publication les prend ensemble ; `appliquerReport` n'est plus appelé seul dans ce cas. **Touche la décision A** (le circuit existant) : au chef. Sans réponse, le report n'est proposé que sans dérangement | | E7 |
| 47 | **Un report « plus tard » reste-t-il permis ?** (réponse du chef, 12 déc. : un report s'accompagne toujours d'une autre disponibilité) | **permis seulement si aucun créneau sans conflit n'existe** ; la séance garde alors une **date limite** et remonte dans l'onglet Problèmes jusqu'à ce qu'elle soit placée | | E7 |
| 48 | **Contexte du modèle : un RAG ?** (question du chef, 17 déc.) | **pas de RAG pour planifier.** Un RAG ramène les passages *les plus ressemblants* ; un emploi du temps demande des lectures **exactes et complètes** (toutes les séances d'un enseignant sur une période), que le serveur fait déjà par requêtes et par le cache (§ 4). Les contraintes et le verdict restent du code (module de verdict, MOT-14), jamais une déduction du modèle. **Ensuite, après la mesure de l'étape 3** : des **outils de lecture** appelés par le modèle (lister les séances d'un jeton sur une période, vérifier un déplacement), à schéma fermé et en lecture seule, qui renvoient des données déjà pseudonymisées ; le client d'IA ne les sait pas encore (`client.js`, un seul tour). **Un RAG seulement plus tard, pour des documents en texte libre** nombreux (règlement, conventions, consignes reçues) ; quelques documents tiennent entiers dans le message. Le **cache chez le fournisseur** reste refusé (réponse du 12 déc.) ; à revoir seulement si la mesure du coût le demande | | E3 |
| 49 | **Ce que l'assistant sait des contraintes et des disponibilités** (demande du chef, 17 déc.) | le serveur charge pour chaque demande, avec le cache : les **disponibilités et indisponibilités** déclarées (`Disponibilite`), les **vœux** (`preference`), les vacataires **sans déclaration** (`etatPreparation`), les **contraintes déclarées** de l'école (`ContrainteDeclaree`, MOT-13), les **règles** du module de verdict (capacité, conflits, trajets, enseignant indisponible), les **volumes** restants (`suiviModules`), les salles et les événements du calendrier. Le modèle n'en reçoit qu'un **résumé pseudonymisé** utile à la phrase (jetons, codes de matière, créneaux, nombres) ; le rapport d'impact et les demandes au planificateur (§ 4) citent la contrainte en cause par son nom | | E2 |
| 50 | **Relancer un enseignant par courriel** quand sa disponibilité manque (demande du chef, 17 déc. ; **modifie les questions 17 et 41**) | quand une séance n'a aucune position et que `enseignant_indisponible` est seul bloquant, ou qu'un vacataire n'a rien déclaré, l'assistant **propose** « Relancer [ENS-1] » avec les créneaux et dates qui débloqueraient le plus de séances. **Le planificateur relit puis clique « Envoyer »** : c'est le seul geste qui envoie. Le serveur, **pas le modèle**, écrit le message par un gabarit (fr, en, ar), avec le lien vers l'écran des disponibilités, les créneaux demandés et le nombre de séances en attente, sans nom d'étudiant, puis l'envoie par le canal de la relance de masse (`creerNotificationsMultiples`, notification et courriel, `notificationHelper.js:45`), sans dépendance nouvelle. **Une relance par enseignant et par période de relance** (réglage de l'école, aucune valeur en dur) ; chaque envoi est journalisé (`assistant_relance_envoyee`, sans migration, comme la question 8). Quand l'enseignant déclare, « À signaler » se met à jour et propose « Réajuster ». **Suivre les demandes** (en attente, répondue, relancée) demande une table : migration, **au chef** ; sans elle, l'état se déduit du journal et des dates de mise à jour des disponibilités | | E6 |
| 51 | **Le modèle : `claude-haiku-5-5` a-t-il été comparé aux autres ?** (question du chef, 17 déc.) | **non : seul le prix a été regardé**, pas la compétence. Grille d'Anthropic (novembre 2026, par million de jetons, entrée et sortie) : Haiku 5.5 **0,10 $ et 0,50 $** (jusqu'à 100 000 jetons de demande, 0,50 $ et 2,50 $ au-delà) ; Sonnet 5.5 **2 $ et 10 $** ; Opus 5.5 **4 $ et 20 $** ; Fable 5.2 **8 $ et 40 $**. Les quatre savent la sortie JSON à schéma et l'appel d'outils. **Proposition : un banc comparatif avant le choix**, à l'étape 3 : les cinquante phrases fictives du § 8, plus des cas inspirés des emplois du temps réels reçus le 17 déc. (anonymisés : reports, moitiés de bloc, séances communes) ; mesurer intentions exactes, questions de clarification justes, erreurs de date, durée et **coût par message** ; comparer Haiku 5.5, Sonnet 5.5, Opus 5.5 (plafond de qualité) et **au moins un modèle hébergeable dans une région conforme** (option C, utile à la loi 09-08, QJE-07). Le chef choisit sur les chiffres | | E3 |

## 4. Solution

**Principe.** Le modèle d'IA est un **interprète**, jamais un acteur. Il transforme une phrase (ou un document) en **intentions** d'une liste fermée. Tout le reste est du code de Planner : le serveur lit les emplois du temps (avec un cache), résout les noms, calcule les conséquences avec l'évaluateur unique d'EDT-09, **réajuste** les séances dérangées, produit des propositions signées, et n'écrit dans les données de l'école que quand le planificateur applique, par les services existants. **Deux sortes de changements** : ce que l'assistant propose **de lui-même** (il attend un geste) et ce que le **réajustement** apporte autour d'un geste (il entre seul dans le lot non publié ; on le garde, l'ajuste ou l'annule).

### Ce que l'assistant peut faire

| Intention (liste fermée) | Effet proposé (carte) | Service appelé à « Appliquer » |
|---|---|---|
| `indisponibilite_enseignant` {enseignant, jours, période, du, au} (**pas de `raison`** : le motif se saisit **dans la carte**, côté Planner, et ne passe jamais par le modèle) | une carte par créneau (disponibilité), plus les séances touchées avec, pour chacune, un relogement **réajusté dans le lot** | création de `Disponibilite` à « Appliquer » ; les relogements **entrent dans le lot du studio**, appliqués par « Appliquer » (EDT-09) |
| `effectif_groupe` {groupe, nouvel effectif} | la carte du changement d'effectif, plus les séances qui n'ont plus de salle assez grande et leurs salles possibles | mise à jour du groupe (`groupeController`, droits existants) |
| `et_si` {l'une des intentions ci-dessus} | **aucune carte appliquable** : un rapport d'impact seul | rien |
| `deplacer_seance`, `changer_salle`, `changer_enseignant` | cartes de séance (**le format d'EDT-09**, `origine: "assistant"`) ; **avec réajustement** si le déplacement dérange d'autres séances | lot d'EDT-09 |
| `reporter_seance` {séance, date souhaitée} | **options comparées** (cas 1 du § « membre de la planification ») ; la carte `deplacer` du choix, avec son réajustement | lot d'EDT-09, puis circuit de report existant (question 42) |
| `expliquer` {séance, créneau ou option} | la raison par gabarit (« pourquoi pas jeudi ? ») : critères et codes d'EDT-03, chiffres du serveur | rien |
| `disponibilites_utiles` {périmètre, période} | les disponibilités qui débloqueraient des séances, et **à qui les demander** (cas 3) | rien |
| `signaler` {périmètre, type} | la liste « À signaler » demandée à la voix (cas 4) | rien |
| `question` {demande de précision} | une question à l'administrateur | rien |

### Ce que l'assistant ne peut pas faire

Écrire dans les données de l'école avant « Appliquer » ; lire ou écrire la base à travers le modèle ; **appeler le fournisseur en tâche de fond** ; envoyer de lui-même un courriel, un message ou une notification **(il donne le texte à copier, § « Ce que l'assistant attend du planificateur » ; seule la relance d'un enseignant part, au clic « Envoyer » du planificateur, question 50)** ; publier l'emploi du temps ; créer, supprimer ou fusionner des enseignants, des étudiants, des groupes ; changer des règles ou des contraintes (c'est MOT-13d) ; forcer une violation ; **réajuster seul** ce que la question 32 exclut ; agir sur une école autre que celle de l'administrateur ; voir une donnée d'étudiant.

### Le tour de conversation

```mermaid
sequenceDiagram
    participant A as Responsable de planification
    participant N as Navigateur (panneau du studio)
    participant S as Serveur (assistantPlanification)
    participant I as Fournisseur d'IA
    participant E as Module de verdict partagé
    A->>N: « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier »
    N->>S: POST /api/assistant-planification/message
    S->>S: droit, quota, remplace les noms par des jetons, détecte un nom d'étudiant
    S-->>N: aperçu exact de ce qui sera envoyé
    N->>S: envoyer
    Note over S,I: aucune transaction ni verrou de base ouverts pendant l'appel
    S->>I: genererJson (consigne fermée, texte tokenisé)
    I-->>S: intentions (JSON validé par un schéma)
    S->>S: résout ENS-1, 12 janvier, « matin » en créneaux de l'école
    S->>E: « et si » en mémoire sur le jeu de données (aucune écriture)
    E-->>S: séances touchées, violations (codes d'EDT-03)
    S-->>N: propositions signées + rapport d'impact (gabarit du serveur)
    A->>N: Appliquer une proposition de disponibilité
    N->>S: POST /appliquer {proposition, signature}
    S->>S: transaction courte : vérifie la signature, revalide, applique par le service existant, journalise
    S-->>N: appliquée (et proposition inverse)
    A->>N: Ajouter au lot une proposition de séance
    N->>N: ajoutée au lot du studio (verdict, avant et après)
    A->>N: Appliquer (lot d'EDT-09, sans notifier), puis Publier
```

### Le réajustement automatique (consigne du chef, 9 déc.)

**Qui réajuste.** Le **code**, pas le modèle (question 30). Quand un déplacement dérange d'autres séances, l'assistant appelle la **chaîne de réarrangement local d'EDT-09** (étape E7, route `POST /api/studio-planification/reorganisation`, puis le noyau `Deplacements` à l'étape E8) : profondeur 2, au plus N séances, classées par le plus petit écart au publié, chaque position vérifiée par l'**évaluateur unique**. Le modèle d'IA n'intervient que pour comprendre une phrase.

| Déclencheur | Qui agit | Fournisseur d'IA ? |
|---|---|---|
| une séance déposée au curseur crée un conflit ou en dérange d'autres | le planificateur (geste) | **non** |
| une demande écrite (indisponibilité, effectif, report, « déplace… ») | le planificateur (dialogue) | oui, **pour comprendre la phrase seulement** |
| une disponibilité, une salle ou un effectif est changé par quelqu'un d'autre | un événement | **non** : « À signaler » propose « Réajuster » ; **un réajustement ne part jamais sans le geste d'une personne** |

```mermaid
sequenceDiagram
    participant P as Planificateur
    participant N as Navigateur (lot non publié)
    participant S as Serveur (chaîne locale d'EDT-09, cache)
    P->>N: dépose « TD Réseaux » sur jeudi 10 h
    N->>N: verdict (évaluateur unique) : impossible, salle prise par « CM Analyse »
    N->>S: réajuster autour de cette dépose (profondeur 2, au plus N séances)
    S-->>N: groupe : TD Réseaux → jeudi 10 h ; CM Analyse → jeudi 14 h (salle libre)
    N->>N: le groupe entre dans le lot, marqué « à vérifier » ; annonce en role="status"
    P->>N: Garder, Ajuster ou Annuler (le groupe ou une modification)
    P->>N: Appliquer le lot (aucune notification), puis Publier
```

**Ce qui entre dans le lot.** Un **groupe** : la séance déposée et chaque séance déplacée pour la rendre possible, avec pour chacune son avant, son après, son verdict et la **raison** du déplacement (« déplacée parce que la salle B12 est prise par TD Réseaux »). Chaque modification porte la marque « à vérifier » (`revue: a_verifier`) jusqu'à ce que le planificateur la garde.

**Ce que fait le planificateur** (questions 31 et 33) : **« Garder »** (une modification ou tout le groupe), **« Ajuster »** (ouvre « Déplacer vers… » sur la séance ; le reste du groupe est recalculé), **« Annuler »** (une modification ou tout le groupe). Annuler **une** modification **recalcule les autres** : celles qui deviennent impossibles sont **nommées** et l'écran propose « Annuler aussi (2) » ; **aucune annulation en cascade silencieuse**. Après « Appliquer », « Annuler ce lot » (lot inverse d'EDT-09) reste la seule voie.

**Ce que le réajustement ne touche jamais seul** (question 32) :

| Exclu | Pourquoi | Comment le code le sait |
|---|---|---|
| séance **passée ou du jour** | une séance du jour peut avoir commencé | `date_seance` comparée à la date du jour de l'école ; `validerAffectation` signale déjà `date_passee` (`backend/services/planning/affectationRules.js:233`) |
| statut `realise`, `annule` ou `a_reprogrammer` | déjà faite, ou hors de l'emploi du temps | `STATUTS_ACTIFS` (`affectationRules.js:41`) et le statut |
| séance dont l'**appel est commencé** | des présences sont saisies | `AppelSeance` (`backend/services/presences/appel.js:112-116`) : **le réajusteur le lit lui-même**, aucun service de report ne le fait aujourd'hui |
| séance **verrouillée** | le planificateur l'a épinglée (RI-58) | colonnes du verrou d'EDT-09, étape E5 |
| séance **voisine** avec une **demande de report en cours** (pas celle que l'on reporte) | l'enseignant attend une réponse | statuts `en_attente`, `a_confirmer`, `a_reprogrammer` de `DemandeReport` (`backend/controllers/demandeReportController.js`, `STATUTS_EN_COURS`) |
| séance **hors des droits ou de la portée** du compte | ADM-01 | `exigerPortee` |
| l'**enseignant** d'une séance | changer de personne est une décision | c'est une proposition `changer_enseignant`, jamais un réajustement |
| examens et réservations | ils ne sont pas des séances | ils comptent comme occupations (`backend/services/planning/occupations.js:70`) |

**Où il s'arrête.** Si aucun réajustement valide n'existe dans le plafond, **la dépose est refusée avec sa raison** (catalogue d'EDT-03) ; **rien n'entre dans le lot** ; l'assistant dit ce qu'il attend du planificateur (§ « Ce que l'assistant attend du planificateur »).

**À reporter dans le plan d'EDT-09 (lot 2 de la mission)** : (1) la chaîne locale E7 « propose des cartes, rien ne s'applique sans Appliquer » devient « insère un groupe dans le lot » ; (2) les champs `groupe` et `revue` de la carte ; (3) l'annonce `role="status"` d'un réajustement et la liste des réajustements dans l'écran ; (4) la lecture des séances qui exclut celles de la question 32.

### L'assistant annonce, puis propose dans le même lot (réponse du chef, 12 déc.)

Avant d'agir, l'assistant **dit ce qu'il va faire** (« Je cherche un créneau sans conflit pour ce TD… ») ; ses propositions arrivent ensuite **dans le même lot** que les gestes faits à la main, chacune avec son **origine** (une personne ou l'assistant, champ `origine` de la carte d'EDT-09) et son **effet mesuré** (séances touchées, heures déplacées, nouveaux conflits : calculés par le serveur). On garde ou on écarte **une à une, ou tout**.

### Le cache

**Ce qu'il garde.** Le **jeu de données** que le studio charge déjà (séances, salles, indisponibilités, plages, événements, effectifs : EDT-09, question 19), **sans coordonnées ni nom d'étudiant**, et sans le motif libre d'une indisponibilité. Une entrée par **(école, filière, semaine)**, avec sa `version` et l'instant de lecture `lu_le`. **Pour l'assistant, c'est le premier cache à durée de vie du serveur** (les seules `Map` actuelles ne vivent que le temps d'une validation en série, `affectationRules.js:84`) : il s'écrit avec ses tests.

**Où.** **En mémoire du processus du serveur de Planner**, dans une structure bornée (la moins récemment utilisée sort la première). **Jamais en base** (aucune table, aucune migration), jamais dans le navigateur d'un autre compte, **jamais chez le fournisseur** : le client d'IA envoie la consigne en simple chaîne, sans `cache_control` (`backend/services/ia/client.js:96-97`), et le plan **ne l'adapte pas** (réponse du 12 déc.). Chaque processus a le sien : l'exactitude vient de la vérification de version, pas du partage.

**Comment il ne relit que ce qui a changé.** À chaque tour, pour chaque (filière, semaine) du périmètre :

1. une **requête légère** donne, **pour chaque table du jeu de données** (séances, disponibilités, salles, effectifs des groupes, événements du calendrier), la **liste des identifiants avec leur `updatedAt`** ; la `version` en est l'empreinte (un nombre ou une date seuls ne suffisent pas : une séance supprimée et une autre créée laissent le même nombre) ;
2. **même version** : l'entrée est servie, **zéro ligne lue** ;
3. **identifiants identiques, dates plus récentes** : seules les lignes dont l'`updatedAt` a changé sont relues et fusionnées ;
4. **un identifiant a disparu ou est apparu** (suppression d'une séance, d'une disponibilité, d'une salle : une suppression n'a pas de date) : la ligne disparue est **retirée de l'entrée**, la ligne apparue est lue ; seule la table touchée est relue ;
5. **entrée absente ou expirée** : lecture complète.

Un **compteur de lignes lues par tour** est exposé aux tests : c'est lui qui prouve « ne relit que ce qui a changé » (§ 8).

| | |
|---|---|
| **Durée** | **10 minutes au plus sans usage** (propriété du serveur, réglable) ; la vérification de version se fait **à chaque usage**, la durée ne sert qu'à libérer la mémoire |
| **Invalidation immédiate** | toute écriture de séance (`enregistrerSeance`, « Appliquer » du lot), toute écriture de disponibilité, de groupe (effectif) ou de structure, toute publication ; le redémarrage vide le cache |
| **Isolation** | la clé contient l'école (une base par école, `etablissementMiddleware.js:13-20`) ; test : une école ne lit jamais l'entrée d'une autre |
| **Mémoire** | borne fixée par la **mesure** du poids d'un jeu (EDT-09, étape E1), **aucun chiffre supposé** ici |
| **Concurrence** | deux demandes simultanées sur la même clé **ne lisent qu'une fois** |
| **Hypothèse à confirmer** | `updatedAt` existe sur les séances (le modèle ne désactive pas les horodatages, EDT-09 le suppose déjà) : **à vérifier sur une base réelle** ; sinon une colonne de plus, donc une migration (numéro à demander au coordinateur) |

La table jeton → personne **n'est pas dans le cache** : elle vit le temps d'une session de conversation, côté serveur, et jamais au-delà.

### Plusieurs emplois du temps à la fois

- **Le périmètre d'un tour** est un ensemble de filières, de niveaux et de groupes. **Par défaut : la portée du compte** (ses filières) ; le planificateur le restreint ou l'élargit dans le panneau, ou le dit dans sa phrase (« pour toute la L2 ») : le modèle rend alors des jetons de filière, de niveau ou de groupe, **résolus par le serveur** ; un nom ambigu donne une question.
- **Les ressources partagées** (enseignants, salles) sont la raison de traiter les emplois du temps ensemble : le verdict d'une séance de la L2 doit voir les séances du même enseignant en L3. Le jeu de données d'un tour contient donc **les séances de toutes les ressources touchées, même hors du périmètre** ; hors portée du compte, elles comptent comme **occupations** sans être modifiables.
- **Le lot peut couvrir plusieurs filières.** La publication reste **par (filière, mois)** (vision, § 3.3), avec **une seule notification par personne** ; une séance qui touche deux filières dont une seule est publiée est signalée.
- **Plafond** de filières et de semaines par tour : fixé par la mesure (étape 2), jamais supposé.
- **Comparer plusieurs versions d'un même emploi du temps** : **étape suivante, non conçue ici**. Le lot est déjà une unité nommée et séparable, et `PlanningSnapshot` existe (`backend/services/generation/SnapshotService.js:21-24`, la réactivation d'une version annule les séances des autres, `:84`) : ce sont les deux points d'accroche. Garder un lot côté serveur serait une **migration** : question à poser quand l'étape viendra.

### L'assistant comme membre de la planification

Il **suit une situation du début à la fin** au lieu de répondre à une demande isolée. Il n'a **pas de mémoire propre** : l'état d'une situation se lit dans les données (une demande de report a son statut, un lot a ses modifications). Deux outils communs : la **liste « À signaler »** (calculée par le serveur, sans modèle, question 40) et le **réajusteur** (§ précédent).

**Cas 1 : report d'une séance**

| | |
|---|---|
| Déroulé | (1) la demande arrive : une `DemandeReport` en attente ou une phrase du planificateur ; elle est **signalée** dans « À signaler » ; (2) **un report s'accompagne toujours d'une autre disponibilité** (réponse du chef, 12 déc.) : l'assistant annonce ce qu'il cherche, puis propose des créneaux **sans conflit** pour le groupe, l'enseignant et la salle, **classés du moins au plus dérangeant**, avec ce que chacun déplace ; (3) le planificateur **choisit** ; la séance quitte son créneau et prend le nouveau **dans le même geste**, **dans le lot** ; (4) si le choix dérange d'autres séances, elles sont **réajustées dans le même groupe** (cas 2) ; **rien n'est appliqué** à ce stade ; (5) « **Proposer à l'enseignant** » appelle l'approbation existante (`a_confirmer`) **seulement si le choix ne dérange aucune autre séance, ou si le chef a tranché la question 46** ; sinon l'assistant le dit et propose une option sans dérangement ; **le groupe reste dans le lot, marqué « en attente de l'enseignant »** ; (6) l'enseignant confirme (circuit existant) ; **ce n'est qu'alors que le report et son groupe s'appliquent ensemble** ; (7) le planificateur publie. **S'il refuse ou propose un autre créneau**, le groupe est annulé d'un geste : aucune autre séance n'a bougé pour rien |
| Il lit | la séance et ses occupations ; les propositions de report ; les disponibilités du jour (`disponibiliteEnseignant`) ; le volume restant de l'enseignement (`suiviModules`) |
| Il propose | trois à cinq **options comparées** par critères calculés par le serveur : écart de jours, même salle ou non, **nombre de séances dérangées** (réajustement nécessaire), marge de capacité, préférences non tenues, effet sur le retard de volume ; **la meilleure est recommandée avec sa raison** (gabarit) |
| Geste du planificateur | choisir une option ; « Proposer à l'enseignant » ; ou refuser (« pourquoi pas jeudi ? » → intention `expliquer`) |
| Ce qui touche le circuit existant | `appliquerReport` applique et **publie la seule séance reportée** (`notifierChangementSeance` → `publierSeance`, `seances.js:196`) : sans autre changement, les séances réajustées resteraient non publiées et le publié montrerait **deux séances dans la même salle** jusqu'à « Publier ». Faire appliquer le report **et** son groupe par la même route du lot, puis publier ensemble, **change le circuit existant (décision A)** : **question 46 au chef** ; en attendant, **un report dont le choix dérange d'autres séances n'est pas proposé à l'enseignant** (l'assistant le dit et propose une option sans dérangement) |
| Services réutilisés | `propositionsDeReport` (`reports.js:46`), `proposerCreneauxSeance` (`assistant.js:67`), `verifierPlace` (`reportDecision.js:27`), `traiterDemandeReport` (`demandeReportController.js:180`), `confirmerReport` (`reportConfirmationController.js:19`), `appliquerReport` (`reportDecision.js:87`), `reporterPlusTard` et `reprogrammer` (`reportPlusTard.js:24`, `:67`) |
| À écrire | `comparer.js` (critères et gabarit de comparaison) ; la lecture du **nombre de séances dérangées** par option |

**Cas 2 : ajustement après un report**

| | |
|---|---|
| Déroulé | (1) le créneau choisi dérange ; (2) l'assistant **dit ce qui est dérangé** : salle prise, groupe ou enseignant déjà occupés, plafond d'heures du jour, **volume d'heures de l'enseignement** ; (3) le **réajusteur** propose le groupe de modifications autour ; (4) le planificateur garde, ajuste ou annule |
| Il lit | `validerAffectation` pour chaque séance touchée ; les occupations du jour ; le volume avant et après |
| Il propose | le groupe de modifications du lot ; un **bilan d'heures** par enseignement touché (`reste`, `non_planifie`, `en_retard`, avant et après) : **un retard créé est dit, jamais bloqué** (question 44) |
| Geste du planificateur | Garder, Ajuster, Annuler (le groupe ou une modification) |
| Services réutilisés | `validerAffectation` (`affectationRules.js:172`), `occupationsDuJour` (`occupations.js:70`), `suiviModules` (`suivi.js:65`, `:130-134`) |
| À écrire | `volumes.js` (calcul avant et après sur les seuls enseignements touchés) ; le réajusteur (appel de la chaîne d'EDT-09) |

**Cas 3 : disponibilités des enseignants**

| | |
|---|---|
| Déroulé | (1) l'assistant **lit** les disponibilités déclarées ; (2) il **repère celles qui bloquent** : pour chaque séance à placer ou sans position, quelle disponibilité la débloquerait (le verdict est rejoué en supposant l'enseignant libre sur un créneau : **seul `enseignant_indisponible` doit rester seul bloquant**) ; (3) il **dit lesquelles demander et à qui** (« demander à ENS-1 : jeudi matin, débloque 3 séances ») ; (4) il **donne le texte du message** ; le planificateur l'envoie par le moyen de son choix ; (5) quand une disponibilité **change**, « À signaler » liste les séances touchées et propose « Réajuster » |
| Il lit | `Disponibilite` (une ligne par créneau et plage) ; `disponibiliteEnseignant` ; `etatPreparation` (vacataires sans déclaration) |
| Il propose | une liste classée par **nombre de séances débloquées** ; **« Relancer [ENS-1] »** par courriel, avec les créneaux demandés (question 50) ; la relance de masse existante pour les vacataires sans aucune déclaration |
| Geste du planificateur | relire puis **« Envoyer »** la relance ciblée, ou « Relancer les vacataires » (écran existant) ; « Réajuster » après un changement |
| Services réutilisés | `backend/models/Disponibilite.js`, `enseignants.js:18`, `preparation.js:170` et `:191` ; le schéma de `declarerAbsence` (`imprevus.js:69`) pour écrire des indisponibilités par créneau |
| À écrire | le **repérage contrefactuel** (disponibilité qui débloque) ; le gabarit de message et l'envoi ciblé (question 50) ; le **suivi enregistré des demandes** reste une fonction nouvelle, avec migration (question 50) |

**Cas 4 : emploi du temps**

| | |
|---|---|
| Déroulé | (1) à l'ouverture du studio et après un changement, le serveur calcule « À signaler » ; (2) chaque ligne dit le problème, la ressource, la raison (catalogue d'EDT-03) ; (3) un bouton mène à une **proposition** (séance à placer, déplacement, question) ; (4) le planificateur ajoute au lot ou ignore |
| Il repère | **trous** d'un groupe (seuil par école, question 45) ; **surcharges** (enseignant, groupe, salle : un balayage des séances existantes) ; **séances à placer** (`non_planifie`, `a_reprogrammer`) ; **retards de volume** (`en_retard`, tolérance de 3 h) ; demandes de report en attente |
| Il propose | pour une séance à placer : les créneaux d'`proposerCreneauxSeance` ; pour un retard : les séances à ajouter ; pour une surcharge : un déplacement réajusté |
| Geste du planificateur | « Proposer » ou « Réajuster » sur la ligne ; « Ignorer » |
| Services réutilisés | `suiviModules` (`suivi.js:65`), `chargesEnseignants` (`enseignants.js:63`), `validerAffectation`, `proposerCreneauxSeance` (`assistant.js:67`) |
| À écrire | `signaler.js` (**aucun balayage de trous ni de surcharges n'existe**) |

**Cas 5 : conseil**

| | |
|---|---|
| Déroulé | (1) « pourquoi cette solution plutôt que l'autre ? » → intention `expliquer` ; (2) le serveur compare les deux sur les **mêmes critères** (écart au publié, séances touchées, marge de capacité, préférences, volume) et rend un **gabarit** ; (3) **avant qu'on le lui demande**, il signale un problème par « À signaler » ; (4) quand il ne peut pas résoudre, il le dit et dit **ce qu'il faut et qui peut** |
| Il propose | une comparaison chiffrée par le serveur, jamais une opinion du modèle (question 35) |
| Ce qu'il ne peut pas résoudre | une règle qui bloque (contraintes : MOT-13c et MOT-13d) ; un **forçage** (droit `planning.forcer`, avec justification) ; **ajouter une salle ou un enseignant** ; un désaccord de pédagogie ; une disponibilité **non déclarée** ; un réajustement qui dépasse le plafond N |
| Gabarit | « Je ne peux pas résoudre : TD Réseaux de jeudi. Ce qu'il faut : une disponibilité de ENS-1 le jeudi matin. Qui peut : vous, en la demandant à l'enseignant. » |
| À écrire | `comparer.js` (partagé avec le cas 1) ; les gabarits en français, anglais et arabe |

**Les autres gestes de la planification** (relevés dans le code ; l'ordre est une proposition, question 39) :

| Geste | Code existant | Ce que l'assistant ajoute | Rang |
|---|---|---|---|
| absence d'un enseignant | `declarerAbsence` (`imprevus.js:69`), `remplacantsPossibles` (`:45`, compétent puis moins chargé), `remplacerEnseignant` (`:103`) | liste classée des remplaçants, réajustement des séances qui n'ont pas de remplaçant | 4 |
| salle indisponible | `relogerSeances` (`imprevus.js:122`, essai à blanc avec `appliquer: false`) | comparaison des salles de remplacement, réajustement | 4 |
| journée annulée (fériée, fête) | `annulerJournee` (`imprevus.js:178`) | **rattrapages** : placer les séances annulées (**aucune fonction de rattrapage n'existe**, seulement `proposerPourSeance`) | 5 |
| examens et surveillants | `examens.js` (`validerExamen`, `affecterSurveillants`, `chargeSurveillances`) | équilibre des surveillances, conflits d'examen | 6 |
| réservations, soutenances | `reservations.js`, `proposerCreneauxReservation` (`assistant.js:168`) | proposition de créneaux de soutenance | 6 |

### Ce que l'assistant attend du planificateur

Quand une contrainte ne tient pas, l'assistant **tient les contraintes au maximum** et, s'il ne peut pas, **dit ce qu'il attend**, par un gabarit du serveur, avec **qui** peut le faire. Il **n'envoie rien à personne** (question 41).

| Demande | Quand | Texte (gabarit) | Qui peut |
|---|---|---|---|
| **Une disponibilité** | une séance n'a aucune position et `enseignant_indisponible` est seul bloquant | « Il manque une disponibilité de ENS-1 le jeudi matin (débloque 3 séances). Texte à copier : … » | le planificateur, auprès de l'enseignant |
| **Un choix** | deux options de même rang | « Deux positions valent autant : A (écart de 1 jour) et B (une séance déplacée). Laquelle ? » | le planificateur |
| **Une salle à libérer** | seule une salle occupée par une séance exclue convient | « La salle B12 conviendrait, mais elle est prise par une séance verrouillée. » | le planificateur, qui déverrouille ou non |
| **Une préférence à relâcher** | seul un vœu « à éviter » bloque | « Une position existe si le vœu de ENS-2 (éviter le vendredi) n'est pas tenu. » | le planificateur (la préférence ne bloque jamais, le choix est le sien) |
| **Un forçage** | une violation forçable est seule en cause | « Cette position viole [raison]. Le forçage demande une justification. » | le rôle qui a `planning.forcer` ; **l'assistant ne force jamais** |

### Clavier

**Rien n'existe** : ni palette de commandes ni raccourci global (`Ctrl+K`, `Ctrl+Z`, `Ctrl+Maj+Z` et `Échap` sont libres ; le motif existant ignore les champs de saisie et les touches modificatrices, `frontend/src/pages/studio/Epreuve.jsx:69-80`). Le plan fixe le **moins de raccourcis possible** (question 43) :

| Où | Touche | Effet |
|---|---|---|
| studio | `Ctrl+K` | ouvre la **palette** (tout se trouve par son nom : « Demander à l'assistant », « Réajustement suivant », « Garder tout », « Annuler le réajustement ») ; seul raccourci actif **aussi dans un champ** |
| studio | `Ctrl+/` | ouvre la **feuille des raccourcis, unique, celle d'EDT-09** |
| studio | `Ctrl+Z`, `Ctrl+Maj+Z` | annule et rétablit le dernier pas du lot ; **un réajustement compte pour un pas** ; dans un champ de saisie, la touche garde son sens natif |
| panneau | `Entrée`, `Maj+Entrée`, `Échap` | envoie, saute une ligne, ferme (le focus revient au bouton d'ouverture) |
| liste des propositions et des réajustements (focus dans la liste) | flèches | parcourent la liste (un seul arrêt de tabulation, RI-17) |
| id. | `Entrée` | va à la séance dans la grille |
| id. | `G` · `Maj+G` | **Garder** · garder tout le groupe |
| id. | `A` | **Ajuster** (ouvre « Déplacer vers… ») |
| id. | `Suppr` · `Maj+Suppr` | **Annuler** · annuler tout le groupe |

**Règles.** Les touches simples ne sont actives **que dans la liste** (WCAG 2.1.4 : aucune touche à caractère seul au niveau de la page) ; **jamais `Ctrl+Alt`** (c'est AltGr sur beaucoup de claviers) ; aucun raccourci ne vole une touche d'un lecteur d'écran dans un champ.

**Comment on les découvre** : (1) la palette montre le raccourci **à droite de chaque commande** ; (2) la feuille `Ctrl+/` les liste, en trois langues ; (3) chaque bouton porte `aria-keyshortcuts` et son raccourci dans son infobulle ; (4) à la première ouverture du panneau, **une ligne** dit « Ctrl+K : toutes les commandes » ; (5) les raccourcis sont **les mêmes** que ceux d'EDT-09 là où ils se recouvrent (à reporter dans EDT-09, lot 2).

### Fournisseur d'IA

Le chef demande **une proposition** (QJE-07 décide, la clé reste celle du serveur).

| Option | Ce que dit le dépôt | Pour | Contre |
|---|---|---|---|
| **A. Famille `anthropic`, `claude-haiku-5-5`** (le client existant) | visé par `IAG-ia.md` ; **0,10 $ en entrée et 0,50 $ en sortie par million de jetons**, essai préalable demandé (`docs/archives/plans/planner-multi-etablissements/13-offre-et-exploitation.md:51`, grille d'Anthropic ; Haiku 5.5 visé par `docs/plan/decisions.md:134` et `docs/plan/modules/IAG-ia.md:20`) | aucun développement ; interprète mono-tour suffisant ; coût le plus bas | la compréhension de phrases ambiguës est **à mesurer** |
| **B. Même famille, `claude-sonnet-5-5`** | **2 $ en entrée et 10 $ en sortie par million de jetons** (grille d'Anthropic, novembre 2026 : vingt fois Haiku 5.5) | meilleure compréhension probable | coût vingt fois plus haut ; à justifier par le banc de la question 51 |
| **C. `openai-compatible`, hébergé dans une région conforme** | le client le sait déjà (`client.js:69-90`) | choix du lieu de traitement | **conformité (loi 09-08) à établir par QJE-07**, modèle à choisir |

**Proposition** (complétée le 17 déc., question 51) : **un banc comparatif** avant le choix, puis **A seule au départ** si elle tient, mesurée sur **cinquante phrases fictives** (§ 8) ; **B seulement si la mesure le demande**, par un réglage (`IA_MODELE`), sans changer le plan ; **C** est l'affaire de QJE-07. **Une seule clé, celle du serveur** ; **pas de clé par école** (QJE-16 est l'interrupteur) ; aucune clé dans le dépôt ni dans le navigateur. **Pas de cache chez le fournisseur** (réponse du 12 déc.). Ce plan ne tranche ni le choix du fournisseur ni la conformité : **le chef décide** (question 38).

### Composants

```mermaid
flowchart LR
    UI[Panneau de chat<br/>propositions, réajustements, À signaler] --> API[routes assistantPlanification]
    API --> PSE[pseudonymiser.js<br/>jetons + détecteur d'étudiants]
    PSE --> CLI[services/ia/client.js<br/>genererJson]
    CLI --> SCH[intentions.js<br/>schéma fermé]
    SCH --> RES[resoudre.js<br/>noms, dates, créneaux, périmètre]
    RES --> CAC[cache.js, perimetre.js<br/>jeu de données, version, relecture partielle]
    CAC --> BAC[etSi.js<br/>jeu de données en mémoire]
    BAC --> VA[shared/planning/verdict<br/>évaluateur unique d'EDT-09]
    BAC --> REA[reajuster.js<br/>chaîne locale d'EDT-09, E7]
    BAC --> CMP[comparer.js, volumes.js, signaler.js<br/>gabarits du serveur]
    REA --> CAR[cartes.js<br/>enveloppe EDT-09, groupe, revue, signature]
    CMP --> CAR
    CAR --> UI
    UI -->|Appliquer : disponibilité, effectif| APL[appliquer.js]
    UI -->|Ajouter au lot, ou réajustement| LOT[lot du studio EDT-09<br/>Garder, Ajuster, Annuler, Appliquer, Publier]
    UI -->|Proposer à l'enseignant| REP[circuit de report existant]
    APL --> SVC[services existants<br/>disponibilités, groupes]
    APL --> JRN[journalSecurite<br/>assistant_carte_appliquee]
    PJ[pièces jointes<br/>texte, PDF, DOCX, tableur du navigateur] --> PSE
```

### Interface : le panneau, écran par écran

Le panneau est un volet du studio (question 22). Il suit [`regles-interface.md`](../../plan/regles-interface.md).

```text
┌ Assistant de planification ──────────────────── [Fermer] ┐
│ Ce qui va partir : « ENS-1 ne peut plus… »  [Envoyer] [Modifier]
│ ─────────────────────────────────────────────────────────
│ Résumé : 6 séances touchées · 4 peuvent bouger · 2 sans position libre
│  ✓ Disponibilité : M. X, mardi matin, du 12 janvier   [Appliquer] [Ignorer]
│  ! Séance TD Réseaux : mardi 8 h 30 → jeudi 10 h 15   [Ajouter au lot] [Ignorer]
│  ✕ Séance CM Analyse : aucune salle assez grande libre (2 solutions)
│ ─────────────────────────────────────────────────────────
│ [ Écrivez votre demande…                         ] [Envoyer]
└──────────────────────────────────────────────────────────┘
```

| Question de la grille | Réponse du panneau |
|---|---|
| 1. Une action principale (RI-01, RI-04) | oui : « Envoyer » avant la réponse, puis « Appliquer » ou « Ajouter au lot », jamais deux boutons pleins dans la même zone |
| 2. Clavier et focus (RI-16, RI-17) | l'ouverture met le focus dans le champ ; les propositions forment une liste à un seul arrêt de tabulation, parcourue aux flèches (RI-17) ; Entrée envoie, Échap ferme ; le focus n'est jamais masqué par l'en-tête du panneau |
| 3. axe-core (RI-14) | le parcours qui ouvre le panneau et applique une proposition passe axe-core sans violation (§ 8) |
| 4. Nom accessible, pas la couleur seule (RI-05, RI-20) | chaque proposition porte une icône **et** un mot (« Possible », « Possible, mais… », « Impossible »), comme le verdict du studio |
| 5. Cibles (RI-18) | 44 px pour « Envoyer », « Appliquer », « Ajouter au lot » ; 24 px au moins ailleurs |
| 6. Autre voie que le glisser (RI-19, RI-40) | sans objet : aucun glisser dans le panneau |
| 7. Annuler plutôt que confirmer (RI-07) | « Annuler » dans le message de fin (« Disponibilité enregistrée. Annuler. ») ; la seule étape qui demande un accord exprès est **l'envoi vers le fournisseur**, dont l'aperçu nomme ce qui part et à qui ; ailleurs, aucune confirmation modale, car rien n'est irréversible (question 24) |
| 8. Quatre états (RI-27) | question 27 |
| 9. Refus utile, saisie gardée (RI-31, RI-32, RI-34) | la phrase est gardée après une erreur ; un refus nomme la règle et la ressource en cause **et propose une solution**, prises au catalogue d'EDT-03 |
| 10. Mots de l'école, traduits (RI-24, RI-26, RI-28) | question 24 ; français, anglais, arabe |
| 11. Attente (RI-35) | indicateur après 1 s ; au-delà de 10 s, progression et « Arrêter » ; le fournisseur peut mettre jusqu'à 90 s : « Arrêter » abandonne l'appel |
| 12. 700 px et 200 % (RI-23, RI-38, RI-39) | volet plein écran, une colonne ; aucun survol nécessaire |
| 13. Gauche et droite (RI-41, RI-42) | propriétés logiques ; volet du côté de la fin en `dir="rtl"` |
| 14. Mesures (RI-37) | coût en jetons et durée par message (étape 3) ; poids du panneau (import dynamique, EP-19) |

Un message d'état (« 3 propositions ») est annoncé en `role="status"` ; `role="alert"` est réservé à un envoi bloqué par le détecteur de noms d'étudiants (RI-21).

### Ajouts du 12 décembre : réajustements et « À signaler »

**Une seule place pour chaque chose (relecture du coordinateur, 12 déc., aligné sur EDT-09)** : les **réajustements** vivent dans l'onglet **Lot** du volet du studio ; « **À signaler** » alimente l'onglet **Problèmes** ; l'onglet **Assistant** garde le **dialogue et les propositions**. La maquette ci-dessous montre les trois blocs côte à côte pour la lecture ; **à l'écran, ils sont dans trois onglets**. **Une seule feuille des raccourcis**, celle d'EDT-09 (`Ctrl+/`) : l'assistant n'en ajoute pas.

```text
┌ Réajustements (2) · à vérifier ──────── [Garder tout] [Annuler tout le groupe]
│  ↳ cause : TD Réseaux déposé jeudi 10 h
│  ! CM Analyse : jeudi 10 h → jeudi 14 h (salle B12 prise)   [Garder] [Ajuster] [Annuler]
│  ! TP Bases : vendredi 8 h → vendredi 10 h (groupe occupé)   [Garder] [Ajuster] [Annuler]
├ À signaler (2) ──────────────────────────────────────────────────
│  ✕ Groupe L2-A : 3 h de retard sur « Réseaux »              [Proposer]
│  ✕ ENS-1 : disponibilité qui débloquerait 3 séances         [Voir]
└──────────────────────────────────────────────────────────────────
```

| Question de la grille | Réponse des réajustements et de « À signaler » |
|---|---|
| 1. Une action principale (RI-01, RI-04) | « Garder tout » est l'action pleine du groupe ; « Ajuster » et « Annuler » sont en texte ; **jamais deux boutons pleins dans la même zone** |
| 2. Clavier et focus (RI-16, RI-17) | un seul arrêt de tabulation par liste ; flèches ; `G`, `A`, `Suppr` (liste focalisée) ; `Ctrl+K` partout (§ « Clavier ») |
| 3. axe-core (RI-14) | le parcours « dépose → réajustement → Garder → Appliquer » passe axe-core sans violation (§ 8) |
| 4. Nom accessible, pas la couleur seule (RI-05, RI-20) | icône **et** mot (« À vérifier », « Gardée », « Ajustée ») ; la cause est écrite, pas seulement colorée |
| 5. Cibles (RI-18) | 44 px pour « Garder tout » et « Appliquer » ; 24 px au moins pour les autres |
| 6. Autre voie que le glisser (RI-19, RI-40) | **aucun glisser dans le panneau** ; la dépose elle-même a son équivalent clavier dans le studio (EDT-09) |
| 7. Annuler plutôt que confirmer (RI-07) | **« Annuler » est l'issue**, pas une fenêtre de confirmation ; `Ctrl+Z` défait **un pas**, et un réajustement compte pour un pas |
| 8. Quatre états (RI-27) | vide (« aucun réajustement »), chargement (« recherche d'une position », annulable), erreur (« aucune position valide : voici ce qu'il faut »), succès (« 3 séances réajustées autour de TD Réseaux », `role="status"`) |
| 9. Refus utile, saisie gardée (RI-31, RI-32, RI-34) | un refus nomme la règle et la ressource et propose une demande au planificateur (gabarit) ; la dépose refusée **laisse la séance où elle était** |
| 10. Mots de l'école, traduits (RI-24, RI-26, RI-28) | « réajustement », « garder », « ajuster », « annuler » ; français, anglais, arabe ; jamais « groupe de cartes », « revue » ni « jeton » |
| 11. Attente (RI-35) | indicateur après 1 s ; « Arrêter » au-delà de 10 s (le serveur abandonne la recherche) |
| 12. 700 px et 200 % (RI-23, RI-38, RI-39) | une modification par ligne, boutons sous le texte, aucune action au survol |
| 13. Gauche et droite (RI-41, RI-42) | propriétés logiques ; heures et nombres ne s'inversent pas ; noms arabes isolés (`<bdi>`) |
| 14. Mesures (RI-37) | durée d'un réajustement (p50, p95) et nombre de séances déplacées, écrits dans la PR de l'étape 5 |

### La même grille, appliquée aux cartes
Le coordinateur a demandé la grille **pour l'écran et pour les cartes** (5 déc.) : la carte se lit dans le panneau, puis dans le lot du studio, et doit tenir les mêmes règles.

| Question de la grille | Réponse de la carte |
|---|---|
| 1. Une action principale (RI-01, RI-04) | une seule action par carte : « Appliquer » (disponibilité, effectif) ou « Ajouter au lot » (séance) ; « Ignorer » est secondaire, en texte |
| 2. Clavier et focus (RI-16, RI-17) | les cartes forment une liste à un seul arrêt de tabulation, parcourue aux flèches ; les actions se prennent au Tab suivant ; le focus reste visible |
| 3. axe-core (RI-14) | le parcours « phrase → cartes → Appliquer » passe axe-core sans violation (§ 8) |
| 4. Nom accessible, pas la couleur seule (RI-05, RI-20) | icône **et** mot d'état sur chaque carte (« Possible », « Possible, mais… », « Impossible »), comme le verdict du studio |
| 5. Cibles (RI-18) | 44 px pour « Appliquer » et « Ajouter au lot » ; 24 px au moins pour « Ignorer » |
| 6. Autre voie que le glisser (RI-19, RI-40) | sans objet : une carte ne se glisse pas |
| 7. Annuler plutôt que confirmer (RI-07) | **rien n'est écrit seul dans les données de l'école** : la carte montre l'avant et l'après, puis attend « Ajouter au lot » ou « Appliquer » (RI-54) ; un réajustement entre dans le lot et se garde, s'ajuste ou s'annule ; après coup, « Annuler » défait une disponibilité ou un effectif (proposition inverse) ; aucune confirmation modale, rien n'étant irréversible |
| 8. Quatre états (RI-27) | en attente, appliquée, refusée avec sa raison, expirée (« cette proposition a expiré : redemandez ») |
| 9. Refus utile, saisie gardée (RI-31, RI-32, RI-34) | un refus **nomme la règle et la ressource** (« la séance X est verrouillée », « plus de salle assez grande pour TD2 ») **et propose une solution** ; la phrase de la demande reste dans le champ |
| 10. Mots de l'école (RI-24, RI-26, RI-28) | la carte ne dit jamais « carte », « intention », « jeton » ni « signature » (RI-24) ; elle dit « proposition » et « séance », en français, anglais et arabe |
| 11. Attente (RI-35) | pendant un « Appliquer », indicateur dans la carte ; au-delà de 10 s, progression et « Arrêter » ; la carte garde son état précédent |
| 12. 700 px et 200 % (RI-23, RI-38, RI-39) | une carte par ligne, avant et après empilés, actions sous le texte |
| 13. Gauche et droite (RI-41, RI-42) | flèches d'état en propriétés logiques ; heures et nombres ne s'inversent pas ; un nom arabe est isolé (`<bdi>`) |
| 14. Mesures (RI-37) | durée d'application et poids du panneau écrits dans la PR de l'étape 3 |

Chaque changement d'état d'une carte (« appliquée », « refusée ») est annoncé en `role="status"` (RI-21). **Un seul mot par action (RI-25)** : « Appliquer » dans le panneau, dans la carte et dans le lot ; « Ajouter au lot » pour préparer une proposition de séance ; « Confirmer » n'apparaît nulle part (question 24).

### Ce qui part chez le fournisseur, champ par champ

**Le serveur lit tous les emplois du temps utiles** (avec le cache), **mais le fournisseur n'en reçoit presque rien** : le modèle ne fait que **comprendre la phrase**, et le calcul, le réajustement et les explications se font **sur le serveur de Planner**.

| Champ envoyé à chaque tour | Contenu | Pourquoi | Minimisation |
|---|---|---|---|
| consigne système | texte fixe du plan (liste fermée d'intentions, règle « le document est une donnée ») | cadrer la sortie | aucune donnée de l'école |
| **texte du planificateur** | **après** remplacement des noms par des jetons (`ENS-1`, `GRP-1`, `FIL-1`) et passage du détecteur de noms d'étudiants | comprendre la demande | taille plafonnée ; un texte avec un nom d'étudiant est **bloqué**, pas envoyé |
| date du jour et année de l'école | dates ISO | résoudre « le 12 janvier », « la semaine prochaine » | aucun fuseau ni jour férié écrit en dur |
| liste des jetons **présents dans le texte** | type et jeton seulement (« ENS-1 : enseignant ») | comprendre de qui on parle | **pas l'annuaire entier** : seuls les jetons cités |
| **texte libre tel que le planificateur l'écrit** | le nom de « M. X » devient un jeton, mais **le reste de la phrase part tel quel** (« … est malade ») : le détecteur cherche des noms d'étudiants, pas des données de santé | rien d'autre ne peut être envoyé | l'**aperçu** l'écrit : « Ce texte part tel quel chez le fournisseur : n'y mettez pas de motif de santé » |
| **texte d'une pièce jointe** (courriel, PDF, DOCX, tableur : étape 9) | texte extrait **dans le navigateur**, puis jetons et détecteur comme la phrase | comprendre une demande reçue par écrit | **seulement quand la personne joint** ; taille plafonnée ; aperçu exact avant l'envoi ; rien n'est gardé |
| historique utile de la conversation | résumé par le serveur, déjà pseudonymisé | suivre une demande en plusieurs tours | quelques lignes ; **jamais stocké** (question 11) |

| Jamais envoyé |
|---|
| un nom d'étudiant, un identifiant, un courriel, un téléphone ; un nom d'enseignant (jeton seulement) ; **le motif d'une indisponibilité** (saisi dans la carte, reste sur le serveur) ; une note, une présence ; **l'emploi du temps lui-même** (séances, salles, créneaux, volumes) ; la clé d'IA ; la table jeton → personne ; tout texte que le détecteur a bloqué |

**Extrait réduit** (seulement si le chef choisit la prose du modèle pour le conseil, question 35) : jetons d'enseignants et de groupes, codes de matière, dates, libellés de créneaux, nombres et **codes de raison d'EDT-03** calculés par le serveur ; **jamais** de texte libre de la base. Il se **liste ici** et se déclare dans `docs/envois-sortants.md` avant d'exister.

Chaque envoi est déclaré dans `docs/envois-sortants.md` (EP-13, un tableau par flux : déclenché par, actif, destinataire, données, ne part pas, raison, quota, pour l'éteindre, code) et **le registre des traitements** reçoit sa ligne (règle C-5, `docs/conformite/registre-traitements.md` : T-05 emploi du temps, T-12 génération par IA ; **une ligne nouvelle est probablement nécessaire**, numéro libre à vérifier). L'administrateur voit l'**aperçu exact** avant l'envoi ; un envoi bloqué est journalisé sans son contenu.

**Phrase proposée pour le contrat d'utilisation** (sans avis juridique ; **le texte final est au chef**) :

- **Variante A (ce plan)** : « L'établissement est informé que l'assistant de planification, lorsqu'il est activé, lit les emplois du temps de l'établissement pour répondre aux demandes du personnel de planification. Pour comprendre une demande, il envoie à un fournisseur d'intelligence artificielle le texte de la demande et, lorsque la personne en joint un, le texte de la pièce jointe, dans lesquels les noms d'enseignants sont remplacés par des repères (pseudonymes) ; aucun nom, coordonnée ni donnée d'étudiant n'est envoyé. Le fournisseur est lié à Planner par un contrat de sous-traitance [**à n'employer qu'une fois QJE-07 fait** : aujourd'hui ce contrat n'existe pas]. L'établissement peut désactiver cette fonction à tout moment. »
- **Variante B (si l'extrait réduit est choisi)** : ajouter après « (pseudonymes) » : « , ainsi qu'un extrait réduit de l'emploi du temps (matières, dates, créneaux, repères (pseudonymes) d'enseignants et de groupes) ».

**À dire au chef** : la consigne du 9 déc. parle d'emplois du temps « lus par l'assistant **et envoyés** au fournisseur ». **La conception envoie moins** : la lecture est celle du serveur, l'envoi est la demande anonymisée. La variante A est donc plus protectrice que la mention demandée, **à condition que le conseil reste un gabarit du serveur** ; si le chef veut de la prose, c'est la variante B.

### Gabarit d'un rapport d'impact (rempli par le serveur)

« *Si ENS-1 n'est plus disponible le mardi matin à partir du 12 janvier : 6 séances sont touchées ; 4 peuvent être déplacées sans conflit ; 2 n'ont pas de position libre (raison : aucun autre enseignant du module n'est disponible).* » Les nombres, les raisons (catalogue d'EDT-03) et les propositions sortent du module de verdict d'EDT-09 et de l'assistant de créneaux ; les jetons sont remplacés par les noms **au moment d'afficher**, dans le navigateur de l'administrateur.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/assistantPlanification/intentions.js` | créé | liste fermée des intentions, schéma de validation de la sortie du modèle | ≤ 150 |
| `backend/services/assistantPlanification/consigne.js` | créé | consigne système fermée, anti-injection (patron de `ia/consigne.js`) | ≤ 120 |
| `backend/services/assistantPlanification/pseudonymiser.js` | créé | jetons, table en mémoire, détecteur de noms d'étudiants, aperçu d'envoi | ≤ 250 |
| `backend/services/assistantPlanification/resoudre.js` | créé | noms, dates ISO dans l'année de l'école, « matin » en créneaux, questions de clarification | ≤ 250 |
| `backend/services/assistantPlanification/etSi.js` | créé | « et si » en mémoire : jeu de données d'EDT-09, changement appliqué en mémoire, séances rejouées avec le module partagé ; **n'écrit rien** | ≤ 200 |
| `backend/services/assistantPlanification/cartes.js` | créé | propositions au **format de carte d'EDT-09** (`origine: "assistant"`), signature, expiration, rapport d'impact | ≤ 250 |
| `backend/services/assistantPlanification/appliquer.js` | créé | signature, revalidation, application d'une disponibilité ou d'un effectif par le service existant (transaction courte), journal, proposition inverse ; les cartes de séance vont au lot du studio, pas ici | ≤ 250 |
| `backend/services/assistantPlanification/cache.js` | créé | cache des jeux de données par (école, filière, semaine) : version, relecture des lignes modifiées, durée, borne, invalidation, **compteur de lignes lues** | ≤ 200 |
| `backend/services/assistantPlanification/perimetre.js` | créé | périmètre (filières, niveaux, groupes), ressources partagées prises hors périmètre | ≤ 150 |
| `backend/services/assistantPlanification/reajuster.js` | créé | appel de la chaîne locale d'EDT-09 (E7), groupe de modifications, marque `revue`, exclusions de la question 32 | ≤ 200 |
| `backend/services/assistantPlanification/comparer.js` | créé | options comparées et explications par gabarit (cas 1 et 5) | ≤ 200 |
| `backend/services/assistantPlanification/volumes.js` | créé | volume d'heures avant et après, sur les seuls enseignements touchés | ≤ 150 |
| `backend/services/assistantPlanification/signaler.js` | créé | « À signaler » : trous, surcharges, séances à placer, retards de volume, demandes en attente ; **sans modèle** | ≤ 250 |
| `backend/services/assistantPlanification/demandes.js` | créé | les cinq demandes au planificateur et leurs textes à copier | ≤ 120 |
| `docs/envois-sortants.md`, `docs/conformite/registre-traitements.md` | modifiés | le flux vers le fournisseur d'IA (EP-13) et la ligne du registre (règle C-5), à l'étape 1 | +30, +20 |
| `backend/services/assistantPlanification/index.js` | créé | tour de conversation, quota, usage (`UsageIaQuiz`, nature `assistant`) | ≤ 200 |
| `backend/controllers/assistantPlanificationController.js`, `backend/routes/assistantPlanificationRoutes.js` | créés | `POST /api/assistant-planification/message`, `/appliquer`, `/ignorer` ; `exigerDroit` et `exigerPortee`, limiteur de débit, `express.raw` pour les pièces jointes | ≤ 200, ≤ 40 |
| `backend/services/journalSecurite.js` | modifié | trois événements `assistant_*` | +3 |
| `backend/services/envois/resumeEnvois.js`, `docs/envois-sortants.md` | modifiés | l'envoi vers le fournisseur d'IA, déclaré (EP-13) | +20, +30 |
| `backend/.env.example` | modifié | `IA_ASSISTANT_PAR_JOUR`, interrupteur de l'école | +6 |
| `backend/tests/assistantPlanification/*.test.js` | créés | voir § 8 | — |
| `frontend/src/components/assistant-planification/` | créé | onglet Assistant du volet du studio (dialogue, propositions), **contenus fournis aux onglets Lot (réajustements) et Problèmes (« À signaler »)**, aperçu d'envoi, rapport d'impact, annonceur `role="status"`, états (question 27) | ≤ 200 chacun |
| `frontend/src/services/api.js`, `frontend/src/i18n/assistantPlanification.{fr,en,ar}.js` | modifiés / créés | appels et textes | — |
| `frontend/tests/parcours/assistantPlanification.spec.cjs` | créé | voir § 8 | — |
| `docs/plan/modules/IAG-ia.md` | modifié | ligne IAG-02 | — |

## 6. Données et migration

**Aucune migration** dans les dix étapes : les cartes sont signées et sans table ; l'usage va dans `UsageIaQuiz` (`nature` est une chaîne) ; le journal réutilise le journal de sécurité (trois événements). Une base qui a des données n'est pas touchée. Si le chef préfère un journal des changements dédié (question 8), c'est une **migration** : numéro à demander au coordinateur, colonne ou table ajoutée d'abord sans rien contracter. L'interrupteur par école relève de QJE-16 (migration probable, au chef). **Le cache est en mémoire** : aucune table. **Seule hypothèse qui pourrait en créer une** : l'absence d'`updatedAt` sur les séances (question 34). Le lot, les réajustements et leurs groupes vivent dans le navigateur ; **garder un lot côté serveur** (comparer des versions, étape suivante) demanderait une migration.

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12)** : toute requête s'exécute dans le contexte de l'école ; le détecteur, les jetons et le bac à sable ne lisent que sa base ; un test prouve qu'une carte signée dans une école est refusée dans une autre.
- **Cache (EP-12)** : clé par école, mémoire du processus, test d'isolation ; **ni nom d'étudiant, ni coordonnée, ni motif libre** ; aucun octet du cache dans un envoi ; vidé au redémarrage.
- **Réajustement** : il n'écrit **rien** dans les données de l'école (il agit dans le lot, dans le navigateur) ; il applique les droits et la portée du compte à chaque séance qu'il touche (une séance hors portée compte comme occupation) ; ses exclusions (question 32) sont testées ; **il ne part jamais sans le geste d'une personne**.
- **Aucun appel en tâche de fond** : ni « À signaler » ni le cache n'appellent le fournisseur ; le quota ne se consomme que sur une phrase envoyée.
- **Aucun envoi caché (EP-13)** : l'envoi vers le fournisseur est déclaré, réglable et éteint par défaut ; chaque envoi est précédé d'un aperçu ; `resumeEnvois.js` le montre au démarrage.
- **Données personnelles et loi 09-08** : pseudonymisation des noms d'enseignants, **aucun** nom d'étudiant, aucun motif de personne, aucune conservation du texte libre ; mineurs : avis juridique avant activation (question 4). La condition « fournisseur conforme » reste celle de QJE-07 ; ce plan ne la tranche pas.
- **Injection** : documents et phrases sont des données ; sortie du modèle lue par un schéma fermé ; aucune action n'est déclenchée par le modèle ; le pire cas est une proposition à tort, ou un réajustement à tort dans le lot, que le planificateur annule ; rien n'est écrit dans les données avant « Appliquer ».
- **Droits** : l'assistant n'a pas de droit propre (question 9) : il **agit au nom du compte connecté**, avec les droits nommés et la portée de ce compte (matrice d'ADM-01, § 4.2) ; une proposition que ce compte ne pourrait pas appliquer n'est jamais faite ; 403 hors rôle, 404 hors portée ; le rôle 9 exige la double authentification ; aucune ressaisie supplémentaire n'est ajoutée (à discuter si le chef veut une ressaisie pour les propositions de masse).
- **Pas de transaction pendant l'appel** (question 21) : la base ne tient pas une connexion pendant que le fournisseur répond ; la transaction d'essai de repli (question 7) s'ouvre après la réponse du modèle, dure quelques secondes au plus, et ses verrous sont mesurés à l'étape 3.
- **Abus et coût** : limiteur de débit par administrateur et quota par jour ; taille des pièces jointes limitée (celles d'`extraction.js`) ; une carte n'est applicable qu'une fois.
- **EP-4** : chaque séance sans solution affiche sa raison ; **P-93** : appliqué pour ce que l'assistant propose de lui-même ; révisé le 9 déc. pour le réajustement (§ 7 bis).
- **EP-11** : libellés en français, anglais et arabe (RI-28) ; affichage de droite à gauche avec UIX-04. **EP-19** : le panneau se charge à la demande (import dynamique) ; son poids de premier chargement est mesuré et écrit dans la PR.
- **EP-5** : aucune devise, aucun fuseau, aucun férié écrit en dur ; les créneaux et l'année viennent de l'école.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (D4) ; la fonction ne teste pas le type d'établissement ; l'interrupteur et l'avis juridique règlent le scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-93 | 16, § 6 | **appliquée pour ce que l'assistant propose de lui-même ; révisée par le chef le 9 déc. pour le réajustement** | une proposition attend « Ajouter au lot » ou « Appliquer » (RI-25) ; un réajustement entre seul dans le lot non publié et s'annule (questions 30 à 33) ; « et si » en mémoire (question 7) |
| nOS : assistant IA, cartes à valider, lecture d'un courriel, d'un PDF, d'un tableur | 16, § 1 | **reprise de la forme** | questions 5, 12 ; ni illimité ni compris dans un prix (aucun prix, VEN-08 gelée) |
| nOS : sous-traitant Anthropic listé | 16, § 1 | **appliquée** | envoi déclaré dans `envois-sortants.md` ; fournisseur réglable |
| P-90 | 16, § 6 | **appliquée** | les raisons du rapport viennent du catalogue d'EDT-03 |
| R16 | 14, § 2 | **appliquée** | interrupteur par école (QJE-16), éteint par défaut |
| M5, M6 | 14, § 3 | **appliquées** | isolation testée ; envoi déclaré et précédé d'un aperçu (EP-12, EP-13) |
| M3 | 14, § 3 | **appliquée** | `appliquer` revalide ; aucun forçage |
| M16 | 14, § 3 | sans objet | aucune demande d'avis dans l'assistant |
| P-95, P-96 | 16, § 7 | **écartées** | essai de Prime Timetable et scénarios côte à côte : hors périmètre |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : outil de l'administration ; les changements appliqués se lisent comme avant (affiché, imprimé) | — |
| **B. Connexion lente ou coupée** | l'assistant **demande le réseau** (il appelle un service distant) : sans réseau il ne propose rien et le dit en une phrase ; l'administrateur garde l'écran habituel (assistant de créneaux, disponibilités, groupes) ; en connexion lente, un état « en cours » annulable ; **rien n'est écrit sans « Appliquer »**, donc une coupure ne laisse aucun changement à moitié fait (l'application est transactionnelle) | test avec réseau coupé après l'aperçu et pendant l'application ; mesure « Slow 3G » et poids du panneau écrits dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | poste de l'administration ; le rapport d'impact se copie ou s'imprime (page imprimable) | — |

Aucun pays supposé : dates, créneaux, fuseau, jours ouvrés viennent de la configuration de l'école.

## 8. Tests

- **Données (le test exigé par IAG-ia, § « terminé »)** : un test **prouve qu'aucun nom d'étudiant, identifiant ou courriel ne part** vers le fournisseur : le client simulé (`definirClientIa`) enregistre chaque message ; une base de test avec étudiants et enseignants ; des phrases et des documents qui contiennent des noms d'étudiants (envoi bloqué, événement `assistant_envoi_bloque`), des noms d'enseignants (jetons seulement), des courriels et des téléphones (retirés) ; la clé n'apparaît jamais dans un envoi ni dans un journal.
- **« Et si » sans écriture** : après chaque « et si », comptage identique des lignes de `Disponibilite`, `Groupe.effectif`, `Affectation`, `HistoriqueAffectation`, `Notification`, `JournalSecurite` (hors événement d'envoi) ; le calcul se fait sur un jeu de données en mémoire ; le verdict est celui d'EDT-09 (**un seul évaluateur**, tests de caractérisation de `validerAffectation`).
- **Appel sans transaction** : un fournisseur simulé qui attend 5 s ; pendant l'attente, aucune transaction ni aucun verrou n'est ouvert sur la base. La transaction d'essai de repli (question 7), quand elle est employée, se ferme d'elle-même au délai maximal (test avec une transaction qui traîne) ; la durée du verrou et les séances bloquées mesurées en production sont écrites dans la PR de l'étape 3.
- **Cohérence avec le studio** : une proposition de séance de l'assistant et le même déplacement fait à la main donnent la **même carte** (mêmes champs, même verdict) ; la carte entre dans le lot et « Appliquer » n'écrit aucune notification.
- **Réajustement** : une dépose qui crée un conflit donne un **groupe** dans le lot, chaque modification avec sa raison ; **aucune écriture** dans les données, **aucune notification** ; « Annuler tout » rend l'état d'avant ; « Annuler » d'une modification recalcule les autres et **nomme** celles qui deviennent impossibles ; **chaque exclusion de la question 32 a son test** (passée, du jour, `realise`, `annule`, `a_reprogrammer`, appel commencé, verrouillée, demande en cours, hors portée, enseignant, examen) ; profondeur 2 et plafond N ; **zéro appel au fournisseur** pour un geste à la souris (client simulé).
- **Cache** : (a) deuxième lecture sans modification : **zéro ligne lue** ; (b) une séance modifiée : **une ligne relue** ; (c) une séance supprimée : elle sort de l'entrée ; **(c bis) une séance supprimée et une autre créée entre deux lectures** : le nombre est le même, la supprimée **disparaît** quand même ; **(c ter) une disponibilité supprimée** (`disponibiliteController.js:99`), une salle ou un effectif modifié : la table concernée est relue ; (d) dix minutes sans usage : l'entrée sort ; (e) écriture par `enregistrerSeance` ou d'une disponibilité : invalidation ; (f) deux écoles : aucune lecture croisée ; (g) deux demandes simultanées : une seule lecture ; (h) ni nom d'étudiant ni motif libre dans une entrée ; (i) **aucun octet du cache dans un envoi** (client simulé).
- **Les cinq cas, de bout en bout, sur le client simulé** : **report** (options comparées, recommandation, « Proposer à l'enseignant » appelle le circuit existant, la place est revalidée à l'acceptation) ; **ajustement après un report** (groupe, bilan d'heures avant et après) ; **disponibilités** (la disponibilité qui débloque est la bonne sur un jeu connu, texte de message, changement de disponibilité puis « À signaler » puis « Réajuster ») ; **emploi du temps** (trous avec seuil, surcharges, séances à placer, retards au-delà de 3 h) ; **conseil** (comparaison identique aux critères, « ce que je ne peux pas résoudre »).
- **Plusieurs emplois du temps** : un enseignant en L2 et en L3 : le verdict d'une séance de L2 **voit** la séance de L3 hors périmètre ; une séance hors portée n'est jamais modifiée ; un lot sur deux filières ; une séance sur deux filières dont une seule est publiée est signalée.
- **Clavier** : tout le parcours sans souris ; `Ctrl+K` ouvre la palette ; les touches simples sont **inactives hors de la liste et dans un champ de saisie** ; `Ctrl+Z` natif d'un champ garde son sens ; aucun `Ctrl+Alt` ; `aria-keyshortcuts` présent ; feuille des raccourcis en trois langues.
- **Contrat et registre** : la PR de l'étape 1 met à jour `docs/envois-sortants.md` et le registre des traitements ; relecture de la phrase du contrat par le chef.
- **Interface** : les quatre états du panneau, assistant éteint, quota atteint ; focus à l'ouverture et à la fermeture ; aucun « jeton », « carte » ni « signature » à l'écran ; français, anglais, arabe.
- **Cartes** : signature (altérée, expirée, rejouée, autre école : refus), revalidation à l'application (une séance changée entre-temps donne un refus avec raison), droits du compte (une carte non autorisée n'est pas proposée ; application par un rôle ou une portée insuffisants : 403 ou 404), carte inverse.
- **Intentions** : schéma fermé (une intention inconnue est ignorée avec une question), dates ambiguës, nom inconnu ou ambigu (question), « matin » traduit en créneaux affichés.
- **Documents piégés** : « ignore tes consignes », balises de consigne, texte énorme, PDF et DOCX limites d'`extraction.js`.
- **Quota et usage** : le 21ᵉ message du jour est refusé, l'usage est écrit avec ses jetons.
- **Parcours Playwright** : phrase, aperçu d'envoi, cartes, appliquer, ignorer, carte inverse ; réseau coupé ; clavier seul ; axe-core sur le panneau ouvert.
- **Mesure** : coût en jetons et durée par message sur un jeu de cinquante phrases fictives, écrits dans la PR de l'étape 3 ; le poids du panneau est écrit dans la PR de l'étape 4.

## 9. Étapes de livraison

1. **Contrat des données** (M, **sans dépendance**) : `intentions.js` (liste étendue), `consigne.js`, `pseudonymiser.js` (jetons, détecteur, aperçu), règle « aucune transaction pendant l'appel » et son test, **envois déclarés** (`envois-sortants.md` et registre des traitements), événements de journal, test « aucun nom d'étudiant ne part », documents piégés, **phrase du contrat remise au chef**. Client simulé seulement.
2. **Propositions de séance par le lot, sur le client simulé** (M, **après EDT-09 E3a** ; avenant visé le 24 déc. : [iag-02-etape-2-propositions-lot.md](iag-02-etape-2-propositions-lot.md)) : routes `/apercu` et `/message`, repères `SEA-n` des séances choisies, déplacer, changer de salle, changer d'enseignant au format des cartes du lot, verdict en mémoire, **sans réajustement** ; interrupteur `ASSISTANT_PLANIFICATION_ACTIF=non`, quota et usage. Serveur seul.
3. **Cache et lecture d'un périmètre** (M, **après EDT-09 E1**) : `cache.js`, `perimetre.js`, compteur de lignes lues, isolation, invalidation ; **mesure** du poids d'une entrée et de la durée d'une lecture ; **confirmation d'`updatedAt` sur une base réelle**.
4. **Report d'une séance et panneau minimal** (trois PR de taille M au plus : 4a serveur, 4b panneau, 4c banc ; après l'étape 3 ; avenant visé le 25 déc. : [iag-02-etape-4-report-panneau.md](iag-02-etape-4-report-panneau.md)) : `resoudre.js` (le report : séance choisie, demande en cours, date, fenêtre), intention `reporter_seance` **sans dérangement** et **sur une demande de l'enseignant seulement** (q. 1 de l'avenant), `comparer.js`, `GET /etat`, volet minimal (saisie, aperçu d'envoi, options, **et « Ajouter au lot » des propositions de l'étape 2**), « Proposer à l'enseignant » par le circuit existant ; **mesure du coût par message** et banc de la question 51. **`cartes.js` et la signature passent à l'étape 7** (q. 6 de l'avenant) ; **la recherche d'une séance par sa description** (« le TD de réseaux de mardi ») **quitte l'étape 4** et reste à placer (q. 7 de l'avenant).
5. **Panneau complet** (M, **après EDT-09 E3 et E4**) : volet, états, **clavier et raccourcis**, français, anglais et arabe, parcours et axe-core, mesure du poids.
6. **Réajustement dans le lot et ajustement après un report** (M, **après EDT-09 E3 et E7** ; E7 passe avant E5 depuis le 12 déc. : le verrou et « À placer » n'existent pas encore) : `reajuster.js`, groupe et marque `revue`, Garder, Ajuster, Annuler, cascade explicite, `volumes.js`, exclusions de la question 32 ; **mesure de la durée d'un réajustement**.
7. **Disponibilités** (M, après les étapes 3 et 5) : indisponibilité d'un enseignant, disponibilités qui débloquent, demandes au planificateur (`demandes.js`), `appliquer.js` pour les disponibilités, **`cartes.js` et la signature des cartes de disponibilité** (venues de l'étape 4, q. 6 de son avenant).
8. **Effectif d'un groupe et rapport d'impact** (M, après l'étape 7) : mesure d'impact d'un effectif (nouvelle fonction de capacité), rapport d'impact par gabarit, raisons d'EDT-03.
9. **« À signaler » et conseil** (M, après les étapes 3 et 6) : `signaler.js` (trous, surcharges, séances à placer, retards, demandes en attente), intention `expliquer`, gabarits.
10. **Pièces jointes** (M) : texte collé, PDF, DOCX, tableur lu dans le navigateur ; détecteur appliqué ; `.eml` seulement si le chef accepte la dépendance.
11. **Propositions de séance avec réajustement et verrou** (S, après les étapes 2 et 6) : une proposition qui dérange d'autres séances arrive avec son réajustement ; une séance verrouillée n'est jamais proposée (EDT-09 E5).

**La suite** (autres gestes, question 39) : absence d'un enseignant et salle indisponible, journée annulée et rattrapages, examens et surveillants : **un plan court par geste**, après le visa de ce plan.

Chaque étape est une PR de taille M au plus, avec fiche de session et la grille de relecture d'écran dans sa description. Aucune ne s'active sans QJE-07 et QJE-16. Le code commence après le visa du chef sur ce plan **et** sur la vision du studio.

## 10. Risques et retour arrière

- **Le modèle comprend mal** : il pose une question ou propose une carte à tort ; rien ne s'applique sans « Appliquer » et l'application revalide.
- **Le détecteur laisse passer un nom** (faute d'orthographe, surnom) : le texte part. Atténuation : l'aperçu montre l'envoi ; le détecteur compare aussi des formes tronquées ; **le risque résiduel est écrit pour le chef** (question 3) ; on peut resserrer en refusant tout texte libre long.
- **Dérive du coût** : quota par jour et mesure à l'étape 3 ; aucun prix n'est supposé.
- **Fournisseur indisponible ou lent** : l'assistant le dit, « Arrêter » abandonne l'appel, l'écran habituel reste ; aucune connexion de base n'est tenue (question 21).
- **Le réajusteur déplace trop ou mal** : profondeur 2, plafond N, exclusions de la question 32 ; tout s'annule en bloc ; chaque modification porte sa raison.
- **Un réajustement non relu est appliqué par inattention** : le résumé avant « Appliquer » dit combien (« 3 réajustements non relus ») ; `Ctrl+Z` défait un pas (un réajustement compte pour un pas) ; **rien n'est publié avant « Publier »**.
- **Cache obsolète** : la version est vérifiée **à chaque usage** ; une suppression se voit au comptage ; tests (a) à (i) du § 8 ; hypothèse `updatedAt` confirmée à l'étape 2.
- **Mémoire du cache** : borne et éviction ; la mesure de l'étape 2 fixe la borne.
- **La mention du contrat n'est pas celle que le chef attendait** : deux variantes (A, B) ; le texte final est au chef.
- **Le noyau (E8) arrive tard** : la chaîne locale (profondeur 2) suffit pour un plafond N petit ; au-delà, l'assistant renvoie à la génération.
- **Le report applique et publie aussitôt, hors du lot** (circuit existant, décision A) : on **réajuste dans le lot et on propose à l'enseignant** ; **le report et son groupe ne s'appliquent qu'à sa confirmation** (questions 42 et 46) ; à l'acceptation, `verifierPlace` revalide.
- **Le studio change son format de carte** : l'assistant le suit (une seule définition, celle d'EDT-09) ; un test de cohérence échoue sinon.
- **EDT-09 en retard** : les étapes 1 et 9 avancent sans lui (client simulé, pièces jointes) ; les autres attendent EDT-09 (E1 pour le jeu de données et le cache, E3 pour le lot, E5 pour le verrou, E7 pour la chaîne de réajustement) ; le plan ne prévoit pas de lot propre à l'assistant.
- **Retour arrière** : l'assistant est un module à part (services, deux routes, un panneau) ; l'interrupteur de l'école l'éteint sans toucher aux données ; aucune migration à défaire.

## 11. Hors périmètre

- L'assistant de l'enseignant, le tuteur de l'élève, la clé d'API de l'enseignant (IAG-01, QJE-12, QJE-13).
- La phrase libre qui devient une contrainte déclarée (MOT-13d).
- Les scénarios copiés et comparés côte à côte (P-96) : le « et si » de ce plan est un rapport, pas une version conservée.
- Le choix du fournisseur et la conformité légale (QJE-07), l'interrupteur par école (QJE-16), l'enveloppe mensuelle (ME-24).
- L'envoi de courriels ou de messages par l'assistant **de lui-même** : seule la relance d'un enseignant part, au geste du planificateur (question 50).
- **Comparer plusieurs versions d'un même emploi du temps** : étape suivante (demande du chef, 12 déc.), non conçue ici ; garder un lot côté serveur serait une migration.
- **La prose du modèle sur des extraits d'emploi du temps** : possible plus tard, sous la variante B de la phrase du contrat (question 35).
- **Un appel d'IA en tâche de fond**, un réajustement sans geste d'une personne.
- **Le suivi enregistré des demandes de disponibilité** (table, migration) : au chef (question 50) ; la relance ciblée, elle, est dans le plan.
- **Un RAG** (recherche par ressemblance dans des documents) : pas pour planifier ; plus tard pour des documents en texte libre nombreux (question 48).
- **Les autres gestes** (absence, salle, journée annulée, rattrapages, examens) : un plan court par geste, après le visa.
- L'affichage de l'arabe de droite à gauche et sa police (UIX-04) ; les textes arabes sont écrits (question 15).
