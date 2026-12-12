# IAG-02 · L'assistant de planification en langage naturel — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · conception seule, hors chantier (mission de RLufwa, 5 déc. 2026) |
| Branche | `etude/iag-02-assistant-planification` |
| Rédigé par | Claude Code, session de RLufwa, le 2026-12-05 ; **complété et accordé au studio le 2026-12-07** (livrable D de la mission de RLufwa) |
| Taille | L (six étapes, aucune au-dessus de M) |
| **Validé** | en attente. **Enjeu de sécurité et de données personnelles : le chef seul valide.** La [vision du studio](../emploi-du-temps/studio-planification.md) est **visée sous réserve (7 déc.)** ; ce plan en reprend les réponses (questions 1 à 23, hors 12 et 16 restées ouvertes) |
| **Relecture du coordinateur (5–6 déc.)** | trois reprises demandées, **intégrées** : la **grille du § 9 des règles d'interface** pour le panneau **et** pour les cartes (§ 4, « Interface »), l'**appel au modèle hors de toute transaction**, avec une transaction d'essai bornée et la mesure de ses verrous à l'étape où le « et si » arrive (§ 3 q.7 et q.21), et le **format de carte d'EDT-09** (q.6) avec le vocabulaire des boutons aligné sur le studio (« Appliquer », RI-25). ADM-01 étant validé (#395), l'assistant **agit au nom du compte** : ses droits et sa portée bornent ce qu'il peut proposer (§ 3 q.9, § 7) |

Sources de cadrage : l'étude 16 sur nOS (`docs/etude-marche/16-planificateurs-nos-prime-qb365.md`, **pas encore sur `main`** : branche `doc/etude-planificateurs`, § 1, § 6, P-93) ; `docs/plan/modules/IAG-ia.md` ; `docs/plan/decisions.md` ; le code de `main` lu le 5 décembre. Le plan d'EDT-09 ([`edt-09-studio-planification.md`](../emploi-du-temps/edt-09-studio-planification.md)) définit la **carte de changement** et le **lot** que cette conception reprend ; la [vision du studio](../emploi-du-temps/studio-planification.md) fixe l'interface, les droits et l'ordre. [`regles-interface.md`](../../plan/regles-interface.md) s'applique à l'assistant comme à tout écran.

**Ce qui change au 7 décembre** (accord avec le studio) : l'assistant est un **panneau du studio**, pas une page à part ; ses cartes de séance **entrent dans le lot du studio** et ne s'appliquent jamais seules (appliquer n'est pas publier) ; le « et si » se calcule **en mémoire** avec le module de verdict partagé d'EDT-09 ; **aucune transaction de base de données n'est ouverte pendant l'appel au fournisseur d'IA** ; les droits sont ceux d'ADM-01 (rôle 9 ; **demander à l'assistant exige `planning.ecrire`**, la génération seule `planning.generer`, vision question 8) ; **sur un mois publié, les enseignants et l'appel voient le publié** : une carte appliquée reste invisible d'eux jusqu'à « Publier » (règle du chef, 7 déc.) ; les textes sont écrits en français, anglais et arabe (RI-28).

## 1. Objet et critère de « terminé »

**Demande du chef (5 déc.)** : un chat où l'on écrit « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier » ou « que se passe-t-il si le groupe TD2 passe à 40 étudiants ? », et Planner propose les changements. **Règle déjà retenue (P-93)** : chaque changement proposé est une carte qui attend « Appliquer » (RI-25 : un seul mot pour la même chose, celui d'EDT-09 ; « Confirmer » n'est pas employé) ; rien ne bouge seul ; un essai « et si » se fait sur une copie. Lire aussi un courriel, un PDF ou un tableur joint et en tirer des cartes.

**Terminé quand** (chaque point a son test, § 8) :

1. l'administrateur écrit une phrase ; l'assistant répond par des **cartes** (ce qu'il propose de changer) et un **rapport d'impact** (ce que ce changement bouscule), jamais par une action ;
2. **rien n'est écrit** avant « Appliquer » ; appliquer une carte la fait passer par les services existants, avec les mêmes contrôles que l'écran habituel ;
3. un « et si » ne laisse **aucune trace** dans les données de l'école (prouvé par un test) ;
4. **aucun nom d'étudiant ne part vers le fournisseur d'IA** ; les noms d'enseignants n'y partent que sous forme de jetons ; l'administrateur voit l'envoi avant qu'il parte ;
5. chaque changement appliqué est **journalisé** (qui, quoi, avant, après, par quelle carte) ;
6. les chiffres du rapport viennent du serveur, jamais du modèle ;
7. l'assistant tient dans un quota par administrateur et par jour, et son coût par école est mesuré ;
8. une carte de séance **entre dans le lot du studio** (même format, même aperçu avant et après que pour un déplacement à la main) ; **appliquer ne publie ni ne notifie** ; une carte refusée laisse tout en place (RI-54) ;
9. **aucune transaction ni aucun verrou de base de données n'est tenu pendant l'appel au fournisseur** (prouvé par un test avec un fournisseur simulé lent) ;
10. le panneau **et les cartes** tiennent la **grille de relecture d'écran** de `regles-interface.md` (deux tableaux, § 4, « Interface »).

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

### Ce qui gêne

1. Le client d'IA ne tient pas une conversation et n'appelle pas d'outils.
2. Le fournisseur n'est pas choisi en production et l'interrupteur par école n'existe pas : QJE-07 et QJE-16 sont des dépendances de fait.
3. Aucune copie « et si » et aucune mesure d'impact d'un effectif ; le module de verdict d'EDT-09 en fournira le moyen.
4. Disponibilités et effectifs ne laissent aucune trace ; le journal de sécurité est une liste fermée.
5. Un déplacement appliqué notifie et publie séance par séance (réglé par le lot d'EDT-09 : appliquer ne notifie pas).
6. La frontière « donnée d'élève » n'est pas écrite pour un nom d'enseignant ni pour un document déposé.
7. Une transaction ouverte pendant l'appel au fournisseur tiendrait une connexion de la base pendant des secondes : à interdire par conception.

## 3. Questions et réponses

Propositions de l'auteur. Aucun chiffre de coût n'est supposé : la question 10 attend une mesure.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Qui utilise l'assistant ?** | le **responsable de planification (rôle 9)**, dans sa portée, et la direction en lecture seule d'un « et si » (`planning.lire`) ; l'enseignant n'a pas d'assistant de planification. L'accès exige en plus l'**activation par l'école** (QJE-16) | | E1 |
| 2 | **Fournisseur et modèle.** Le fournisseur n'est pas choisi en production (loi 09-08) ; Haiku 5.5 est visé. | IAG-02 **ne s'active qu'avec QJE-07 et QJE-16** (fournisseur conforme, interrupteur par école, réglage « assistant de planification » **éteint par défaut**) ; en attendant, développement et tests sur un client simulé (`definirClientIa`), sans clé | | E1 |
| 3 | **Frontière des données.** Un nom d'enseignant est une donnée personnelle ; la règle écrite vise l'élève. Que peut-on envoyer ? | **jamais** : un nom, un identifiant, un courriel, un motif d'élève. **Jetons à la place** des noms d'enseignants (`ENS-1`, `ENS-2`…) et des noms de groupes si l'école les juge sensibles ; la table jeton → personne ne quitte pas le serveur. Les effectifs (nombres) et les codes de matière partent. Un **détecteur de noms d'étudiants** (comparaison avec les comptes `etudiant` de l'école) **bloque l'envoi** d'un texte qui en contient | | E1 |
| 4 | **Mineurs (école scolaire).** Le chef a ouvert la cible aux mineurs (Q-3) ; la loi 09-08 est une condition légale non tranchée. | l'interrupteur de l'école est le seul réglage ; pour une école dont les élèves sont mineurs, **l'activer exige un avis juridique préalable** (même position que le tuteur IA, QJE-13) ; le supérieur d'abord | | E1 |
| 5 | **Un appel mono-tour, ou une conversation avec outils ?** Le client n'a ni historique ni `tools`. | **mono-tour structuré** : `genererJson` rend une liste d'**intentions** d'une liste fermée (§ 4), validée par un schéma ; l'historique utile est résumé par le serveur dans le message. Ni outils, ni fonction appelée par le modèle : le modèle **ne lit et n'écrit rien** dans la base. Un client à outils reste possible plus tard, sans changer les cartes | | E1 |
| 6 | **Cartes : forme et garantie.** | **l'enveloppe unique de carte d'EDT-09 (§ 4 de son plan), avec son champ `objet`** : `seance` (six types depuis le 9 déc. : `retirer` s'ajoute aux cinq premiers ; **l'assistant ne propose pas `retirer`**), `disponibilite` ou `effectif` ; `origine: "assistant"` ; la carte de l'assistant y ajoute seulement `signature` et `expire`. **Les cartes de disponibilité et d'effectif ne sont pas des séances** : elles ne passent ni par `validerAffectation` ni par le lot et s'appliquent par leur service à « Appliquer » ; le lot n'accepte que `objet = seance`. Le corps (avant, après, verdict, violations, `ecart_au_publie`) est identique, pour que le studio la montre comme une carte à la main. **Le format est celui d'EDT-09 et son complément posté sur #381** ; si la carte y change, l'assistant la suit (un test de cohérence échoue sinon). Une carte est **signée** par le serveur (HMAC, clé dérivée comme dans `mfa.js:35-41`) et valable peu de temps (durée à fixer) ; « Appliquer » renvoie la carte, le serveur vérifie la signature, **revalide** puis applique. Pas de table : aucune migration | | E2 |
| 7 | **« Et si » : quelle copie ?** Aucune copie n'existe. | **une copie en mémoire** : le serveur charge le jeu de données de la semaine (celui d'EDT-09), y applique le changement **dans la mémoire du processus**, rejoue le module de verdict partagé sur les séances touchées et rend le rapport. **Aucune écriture, donc aucune trace possible** (plus fort qu'une annulation). Une indisponibilité qui court sur plusieurs semaines boucle sur les semaines de la période de l'école, avec un plafond. *Repli tant que le module partagé n'existe pas* : une transaction toujours annulée (`finally`), **ouverte seulement après la réponse du modèle** et **bornée dans le temps** (verrou de lecture par séance, délai maximal de quelques secondes au-delà duquel l'essai est abandonné et le dit) ; elle est écartée dès l'étape 1 d'EDT-09 faite, pour ne garder qu'un chemin de vérité (les tests de caractérisation d'EDT-09 le garantissent : l'évaluateur est **un seul code**, appelé aussi par `validerAffectation`). **L'appel au fournisseur ne se fait jamais dans cette transaction** : l'ordre est figé par la question 21. En production, cette transaction d'essai pose des verrous sur la base de l'école : **mesure-les à l'étape où l'essai arrive** (durée du verrou, séances bloquées, attente des écritures concurrentes) et écris le chiffre dans la PR ; au-delà du seuil d'EDT-09 pour un geste d'écran, l'essai passe au module en mémoire seul | | E2 |
| 8 | **Journal des changements.** Disponibilités et effectifs ne sont tracés nulle part ; le journal de sécurité est une liste fermée. | **sans migration** : trois nouveaux événements du journal de sécurité (`assistant_carte_appliquee`, `assistant_envoi_ia`, `assistant_envoi_bloque`) avec `details` = carte, avant, après ; conservation de 365 jours comme les autres. *Autre option* : une table `JournalChangements` (migration, numéro à demander au coordinateur) | | E2 |
| 9 | **Droits : qui applique quoi ?** | l'assistant n'a **aucun droit propre** et **agit au nom du compte connecté** : il ne propose que ce que les **droits nommés et la portée de ce compte** permettent (matrice d'ADM-01, § 4.2 ; réponse 6c ; #395 validé). Appliquer une carte appelle le **même service, avec le même droit et la même portée**, que l'écran habituel d'ADM-01. **Séances et lot** : `planning.ecrire` à la portée de chaque séance ; **disponibilités des enseignants** : rôle 9 (A1) ; **effectif d'un groupe** : rôle 4 (groupes) : une carte d'effectif **n'est pas proposée** au rôle 9 s'il n'a pas aussi le rôle 4 (elle devient une information dans le rapport). Une carte qu'on n'a pas le droit d'appliquer **n'est pas proposée** ; une séance hors de la portée du compte n'est jamais proposée et le rapport dit pourquoi. Les routes utilisent `exigerDroit` et `exigerPortee`, jamais `requireAdmin` | | E2 |
| 10 | **Quota et coût par école.** | nature `assistant` dans `UsageIaQuiz` (jetons, durée, modèle : **pas de migration**) ; quota par administrateur et par jour dans une variable `IA_ASSISTANT_PAR_JOUR` ; **le coût par message se mesure à l'étape 2** (formule : jetons d'entrée × prix d'entrée + jetons de sortie × prix de sortie, prix du fournisseur retenu) et s'écrit dans la PR ; l'enveloppe mensuelle par école (ME-24) dépend de son état, non vérifié | | E2 |
| 11 | **Conserver les conversations ?** | **non** : le texte libre n'est pas stocké (il peut contenir des données personnelles) ; on garde l'usage (jetons, durée) et le journal des cartes appliquées. L'historique de la conversation vit dans la session du navigateur | | E4 |
| 12 | **Pièces jointes.** | **texte collé** (un courriel copié) dès l'étape 5 ; **PDF et DOCX** par `extraction.js` ; **tableur lu dans le navigateur** (SheetJS déjà là) et envoyé en lignes JSON : aucune dépendance serveur nouvelle. Un fichier `.eml` demande `mailparser` : **dépendance nouvelle, au chef**. Dans tous les cas, le contenu passe par le détecteur de la question 3 et l'administrateur **voit ce qui part** | | E5 |
| 13 | **Dates, jours, « le matin ».** | le modèle rend une date en ISO ; le serveur la valide dans l'année de l'école ; une date ou un nom ambigu donne une **question de clarification** (« quel 12 janvier ? ») plutôt qu'une supposition ; « matin » et « après-midi » sont traduits en créneaux de la grille de l'école, **affichés dans la carte** pour que l'administrateur les corrige ; aucune heure ni fuseau écrit en dur (les paramètres de l'école) | | E2 |
| 14 | **Qui écrit les chiffres ?** | le serveur : le rapport d'impact (« 3 séances n'ont plus de salle assez grande… ») est un **gabarit rempli par le serveur** (fr, en), pas une phrase du modèle ; le modèle ne sert qu'à comprendre la demande | | E3 |
| 15 | **Langues.** | l'administrateur peut écrire dans la langue de son choix (le modèle la comprend) ; les libellés de l'assistant sont **écrits en français, anglais et arabe** (RI-28, bloquante) ; l'affichage de droite à gauche et la police arabe viennent avec UIX-04 ; propriétés logiques dès E4 | | E4 |
| 16 | **Nom du code.** `services/planning/assistant.js` est l'assistant de créneaux. | dossier `backend/services/assistantPlanification/` ; libellé produit « Assistant de planification » ; aucun renommage de l'existant | | — |
| 17 | **Notifications.** | appliquer une indisponibilité ne notifie personne ; une carte de séance (déplacement, relogement) **s'ajoute au lot du studio** et **ne s'applique que par « Appliquer »**, qui n'écrit pas de notification ; « Publier » envoie **une seule notification par personne** (EDT-09). Tant que le lot n'existe pas, les cartes de séance ne sont pas proposées (étape 6) | | E6 |
| 18 | **Annuler.** | après « Appliquer », une carte **inverse** est proposée pour une indisponibilité et un effectif (l'ancienne valeur est dans le journal) ; pas de retour arrière général | | E2 |
| 19 | **Documents piégés.** Un courriel ou un PDF peut contenir « ignore tes consignes… ». | le document est une **donnée** (balises neutralisées, patron de `consigne.js`) ; la sortie du modèle n'est lue que par un schéma fermé ; le pire résultat est une carte à tort, que l'administrateur refuse ; tests avec des documents piégés | | E1 |
| 20 | **Dépendances et ordre.** | QJE-07 et QJE-16 pour l'activation ; EDT-09 (lot d'application, étape 3, **livrée après l'étape 9** : lectures de l'enseignant et notification à la publication) pour les déplacements de séances ; IAG-01 (clé de l'enseignant) **n'est pas** une dépendance : l'assistant de planification n'est pas un outil d'enseignant | | — |
| 21 | **Appel au modèle et transactions.** | **règle de conception** : l'ordre est (1) pseudonymiser, (2) **appeler le fournisseur, sans transaction ni verrou ouverts**, (3) valider la sortie, (4) résoudre les noms, (5) calculer l'impact **en mémoire** (question 7), (6) signer les cartes. Une transaction de base ne s'ouvre qu'à « Appliquer », pour la seule application ; la transaction d'essai de repli de la question 7, quand elle sert, s'ouvre **après** la réponse du modèle et **après** la résolution des noms, avec un délai maximal, et n'est jamais tenue pendant l'appel. Test : un fournisseur simulé qui attend 5 s ne laisse aucune connexion de la base prise | | E1, E2 |
| 22 | **Où se trouve l'assistant à l'écran ?** | **un panneau du studio** (volet latéral), ouvert par un bouton **hors de la barre** (le plafond de 5 commandes est celui du studio) et par la palette Ctrl+K (« Demander à l'assistant ») ; **plein écran sous 700 px** ; le focus entre dans le champ de saisie à l'ouverture et revient au bouton à la fermeture (Échap) | | E4 |
| 23 | **Les cartes de séance vont-elles au lot ?** | **oui, toujours** : « Ajouter au lot » sur une carte de séance ; l'administrateur lit le lot du studio (avant, après, verdict), puis « Appliquer » (EDT-09). Une carte de **disponibilité** ou d'**effectif** (`objet` différent de `seance`) s'applique à « Appliquer », car elle ne touche aucune séance | | E4, E6 |
| 24 | **Mots à l'écran.** | l'écran dit **« proposition »** et **« Appliquer »**, jamais « carte », « intention », « jeton » ni « signature » (RI-24). **Un seul mot par action (RI-25)** : « Appliquer » fait entrer un changement dans les données — celui de la disponibilité, de l'effectif, et celui du lot du studio ; « Ajouter au lot » prépare une proposition de séance ; **« Confirmer » n'est pas employé**, car rien de ce que fait l'assistant n'est irréversible (RI-07 : on annule, on ne confirme pas). Le bouton d'envoi s'appelle « Envoyer ». Les noms réels des enseignants et groupes **remplacent les jetons dans le navigateur** de la personne autorisée, au moment d'afficher | | E4 |
| 25 | **Raisons et solutions.** | les refus et les séances sans solution reprennent **le catalogue d'EDT-03** (code, élément visé, solution), comme le studio ; le rapport d'impact les cite par ce catalogue, jamais par une phrase du modèle | | E3 |
| 26 | **Séances verrouillées.** | l'assistant **ne propose jamais** de déplacer une séance verrouillée (RI-58) ; s'il le faudrait pour tenir la demande, il le dit dans le rapport (« la séance X est verrouillée ») | | E6 |
| 27 | **États du panneau** (RI-27) | quatre états distincts : **première utilisation** (une phrase et trois exemples de demandes), **chargement** (« l'assistant réfléchit », annulable, indicateur après 1 s), **vide** (« aucune proposition : précisez la demande »), **erreur** (réseau ou fournisseur : la phrase est gardée et « Réessayer ») ; plus **assistant éteint** (« non activé par votre école ») et **quota atteint** (« reprise demain », avec l'écran habituel en repli) | | E4 |
| 28 | **Ordre avec le studio.** | E1 d'IAG-02 n'a **aucune dépendance** (client simulé) ; E2 et E3 attendent EDT-09 E1 et E2 (jeu de données et module de verdict) ; E4 attend EDT-09 E3 et E4 (lot, clavier) ; E6 attend EDT-09 E3 ; **E3 d'EDT-09 attend elle-même son étape 9** (ordre d'EDT-09 : 1, 2, 9, 3…) | | toutes |

## 4. Solution

**Principe.** Le modèle d'IA est un **interprète**, jamais un acteur. Il transforme une phrase (ou un document) en **intentions** d'une liste fermée. Tout le reste est du code de Planner : le serveur résout les noms, calcule les conséquences avec `validerAffectation`, produit des cartes signées, et n'écrit que quand l'administrateur applique, par les services existants.

### Ce que l'assistant peut faire

| Intention (liste fermée) | Effet proposé (carte) | Service appelé à « Appliquer » |
|---|---|---|
| `indisponibilite_enseignant` {enseignant, jours, période, du, au, raison} | une carte par créneau (disponibilité), plus les séances touchées avec, pour chacune, un relogement proposé **comme proposition de séance** | création de `Disponibilite` à « Appliquer » ; les relogements **s'ajoutent au lot du studio**, appliqués par « Appliquer » (EDT-09) |
| `effectif_groupe` {groupe, nouvel effectif} | la carte du changement d'effectif, plus les séances qui n'ont plus de salle assez grande et leurs salles possibles | mise à jour du groupe (`groupeController`, droits existants) |
| `et_si` {l'une des intentions ci-dessus} | **aucune carte appliquable** : un rapport d'impact seul | rien |
| `deplacer_seance`, `changer_salle`, `changer_enseignant` | cartes de séance (**le format d'EDT-09**, `origine: "assistant"`) | lot d'EDT-09 |
| `question` {demande de précision} | une question à l'administrateur | rien |

### Ce que l'assistant ne peut pas faire

Écrire sans « Appliquer » ; lire ou écrire la base à travers le modèle ; envoyer un courriel, un message ou une notification ; publier l'emploi du temps ; créer, supprimer ou fusionner des enseignants, des étudiants, des groupes ; changer des règles ou des contraintes (c'est MOT-13d) ; forcer une violation ; agir sur une école autre que celle de l'administrateur ; voir une donnée d'étudiant.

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

### Composants

```mermaid
flowchart LR
    UI[Panneau de chat<br/>cartes, aperçu d'envoi] --> API[routes assistantPlanification]
    API --> PSE[pseudonymiser.js<br/>jetons + détecteur d'étudiants]
    PSE --> CLI[services/ia/client.js<br/>genererJson]
    CLI --> SCH[intentions.js<br/>schéma fermé]
    SCH --> RES[resoudre.js<br/>noms, dates, créneaux]
    RES --> BAC[etSi.js<br/>jeu de données en mémoire]
    BAC --> VA[shared/planning/verdict<br/>module d'EDT-09]
    BAC --> CAR[cartes.js<br/>format EDT-09, signature]
    CAR --> UI
    UI -->|Appliquer : disponibilité, effectif| APL[appliquer.js]
    UI -->|Ajouter au lot : séance| LOT[lot du studio EDT-09<br/>Appliquer, puis Publier]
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
| 2. Clavier et focus (RI-16, RI-17) | l'ouverture met le focus dans le champ ; les propositions forment une liste à un seul arrêt de tabulation, parcourue aux flèches (RI-17) ; Entrée applique, Échap ferme ; le focus n'est jamais masqué par l'en-tête du panneau |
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
| 14. Mesures (RI-37) | coût en jetons et durée par message (étape 2) ; poids du panneau (import dynamique, EP-19) |

Un message d'état (« 3 propositions ») est annoncé en `role="status"` ; `role="alert"` est réservé à un envoi bloqué par le détecteur de noms d'étudiants (RI-21).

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
| 7. Annuler plutôt que confirmer (RI-07) | **rien ne bouge seul** : la carte montre l'avant et l'après, puis attend « Appliquer » (RI-54) ; après coup, « Annuler » défait une disponibilité ou un effectif (proposition inverse) ; aucune confirmation modale, rien n'étant irréversible |
| 8. Quatre états (RI-27) | en attente, appliquée, refusée avec sa raison, expirée (« cette proposition a expiré : redemandez ») |
| 9. Refus utile, saisie gardée (RI-31, RI-32, RI-34) | un refus **nomme la règle et la ressource** (« la séance X est verrouillée », « plus de salle assez grande pour TD2 ») **et propose une solution** ; la phrase de la demande reste dans le champ |
| 10. Mots de l'école (RI-24, RI-26, RI-28) | la carte ne dit jamais « carte », « intention », « jeton » ni « signature » (RI-24) ; elle dit « proposition » et « séance », en français, anglais et arabe |
| 11. Attente (RI-35) | pendant un « Appliquer », indicateur dans la carte ; au-delà de 10 s, progression et « Arrêter » ; la carte garde son état précédent |
| 12. 700 px et 200 % (RI-23, RI-38, RI-39) | une carte par ligne, avant et après empilés, actions sous le texte |
| 13. Gauche et droite (RI-41, RI-42) | flèches d'état en propriétés logiques ; heures et nombres ne s'inversent pas ; un nom arabe est isolé (`<bdi>`) |
| 14. Mesures (RI-37) | durée d'application et poids du panneau écrits dans la PR de l'étape 2 |

Chaque changement d'état d'une carte (« appliquée », « refusée ») est annoncé en `role="status"` (RI-21). **Un seul mot par action (RI-25)** : « Appliquer » dans le panneau, dans la carte et dans le lot ; « Ajouter au lot » pour préparer une proposition de séance ; « Confirmer » n'apparaît nulle part (question 24).

### Données envoyées au modèle, et ce qui n'en sort jamais

| Envoyé | Jamais envoyé |
|---|---|
| le texte de l'administrateur **après** remplacement des noms par des jetons ; la date du jour et l'année de l'école ; la liste des jetons (`ENS-1`, `GRP-1`) avec leur type ; les codes de matière ; les effectifs | un nom d'étudiant, un identifiant, un courriel, un téléphone, un motif d'indisponibilité de personne (il reste sur le serveur), une note, une présence ; la clé d'IA (elle reste sur le serveur) ; la table jeton → personne ; tout texte que le détecteur a bloqué |

Chaque envoi est déclaré dans `docs/envois-sortants.md` (EP-13) : destinataire (`IA_URL`), données (celles du tableau), raison, interrupteur, fichiers de code. L'administrateur voit l'**aperçu exact** avant l'envoi ; un envoi bloqué est journalisé sans son contenu.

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
| `backend/services/assistantPlanification/index.js` | créé | tour de conversation, quota, usage (`UsageIaQuiz`, nature `assistant`) | ≤ 200 |
| `backend/controllers/assistantPlanificationController.js`, `backend/routes/assistantPlanificationRoutes.js` | créés | `POST /api/assistant-planification/message`, `/appliquer`, `/ignorer` ; `exigerDroit` et `exigerPortee`, limiteur de débit, `express.raw` pour les pièces jointes | ≤ 200, ≤ 40 |
| `backend/services/journalSecurite.js` | modifié | trois événements `assistant_*` | +3 |
| `backend/services/envois/resumeEnvois.js`, `docs/envois-sortants.md` | modifiés | l'envoi vers le fournisseur d'IA, déclaré (EP-13) | +20, +30 |
| `backend/.env.example` | modifié | `IA_ASSISTANT_PAR_JOUR`, interrupteur de l'école | +6 |
| `backend/tests/assistantPlanification/*.test.js` | créés | voir § 8 | — |
| `frontend/src/components/assistant-planification/` | créé | volet du studio, propositions, aperçu d'envoi, rapport d'impact, annonceur `role="status"`, états (question 27) | ≤ 200 chacun |
| `frontend/src/services/api.js`, `frontend/src/i18n/assistantPlanification.{fr,en,ar}.js` | modifiés / créés | appels et textes | — |
| `frontend/tests/parcours/assistantPlanification.spec.cjs` | créé | voir § 8 | — |
| `docs/plan/modules/IAG-ia.md` | modifié | ligne IAG-02 | — |

## 6. Données et migration

**Aucune migration** dans les étapes 1 à 6 : les cartes sont signées et sans table ; l'usage va dans `UsageIaQuiz` (`nature` est une chaîne) ; le journal réutilise le journal de sécurité (trois événements). Une base qui a des données n'est pas touchée. Si le chef préfère un journal des changements dédié (question 8), c'est une **migration** : numéro à demander au coordinateur, colonne ou table ajoutée d'abord sans rien contracter. L'interrupteur par école relève de QJE-16 (migration probable, au chef).

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12)** : toute requête s'exécute dans le contexte de l'école ; le détecteur, les jetons et le bac à sable ne lisent que sa base ; un test prouve qu'une carte signée dans une école est refusée dans une autre.
- **Aucun envoi caché (EP-13)** : l'envoi vers le fournisseur est déclaré, réglable et éteint par défaut ; chaque envoi est précédé d'un aperçu ; `resumeEnvois.js` le montre au démarrage.
- **Données personnelles et loi 09-08** : pseudonymisation des noms d'enseignants, **aucun** nom d'étudiant, aucun motif de personne, aucune conservation du texte libre ; mineurs : avis juridique avant activation (question 4). La condition « fournisseur conforme » reste celle de QJE-07 ; ce plan ne la tranche pas.
- **Injection** : documents et phrases sont des données ; sortie du modèle lue par un schéma fermé ; aucune action n'est déclenchée par le modèle ; le pire cas est une carte refusée.
- **Droits** : l'assistant n'a pas de droit propre (question 9) : il **agit au nom du compte connecté**, avec les droits nommés et la portée de ce compte (matrice d'ADM-01, § 4.2) ; une proposition que ce compte ne pourrait pas appliquer n'est jamais faite ; 403 hors rôle, 404 hors portée ; le rôle 9 exige la double authentification ; aucune ressaisie supplémentaire n'est ajoutée (à discuter si le chef veut une ressaisie pour les propositions de masse).
- **Pas de transaction pendant l'appel** (question 21) : la base ne tient pas une connexion pendant que le fournisseur répond ; la transaction d'essai de repli (question 7) s'ouvre après la réponse du modèle, dure quelques secondes au plus, et ses verrous sont mesurés à l'étape 2.
- **Abus et coût** : limiteur de débit par administrateur et quota par jour ; taille des pièces jointes limitée (celles d'`extraction.js`) ; une carte n'est applicable qu'une fois.
- **EP-4** : chaque séance sans solution affiche sa raison ; **P-93** : appliqué à la lettre.
- **EP-11** : libellés en français, anglais et arabe (RI-28) ; affichage de droite à gauche avec UIX-04. **EP-19** : le panneau se charge à la demande (import dynamique) ; son poids de premier chargement est mesuré et écrit dans la PR.
- **EP-5** : aucune devise, aucun fuseau, aucun férié écrit en dur ; les créneaux et l'année viennent de l'école.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (D4) ; la fonction ne teste pas le type d'établissement ; l'interrupteur et l'avis juridique règlent le scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-93 | 16, § 6 | **appliquée** | carte qui attend « Appliquer » (RI-25), rien d'appliqué seul, « et si » sur une copie (question 7) |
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
- **« Et si » sans écriture** : après chaque « et si », comptage identique des lignes de `Disponibilite`, `Groupe.effectif`, `Affectation`, `HistoriqueAffectation`, `Notification`, `JournalSecurite` (hors événement d'envoi) ; le calcul se fait sur un jeu de données en mémoire ; un test de parité avec le verdict d'EDT-09 sur les mêmes séances.
- **Appel sans transaction** : un fournisseur simulé qui attend 5 s ; pendant l'attente, aucune transaction ni aucun verrou n'est ouvert sur la base. La transaction d'essai de repli (question 7), quand elle est employée, se ferme d'elle-même au délai maximal (test avec une transaction qui traîne) ; la durée du verrou et les séances bloquées mesurées en production sont écrites dans la PR de l'étape 2.
- **Cohérence avec le studio** : une proposition de séance de l'assistant et le même déplacement fait à la main donnent la **même carte** (mêmes champs, même verdict) ; la carte entre dans le lot et « Appliquer » n'écrit aucune notification.
- **Interface** : les quatre états du panneau, assistant éteint, quota atteint ; focus à l'ouverture et à la fermeture ; aucun « jeton », « carte » ni « signature » à l'écran ; français, anglais, arabe.
- **Cartes** : signature (altérée, expirée, rejouée, autre école : refus), revalidation à l'application (une séance changée entre-temps donne un refus avec raison), droits du compte (une carte non autorisée n'est pas proposée ; application par un rôle ou une portée insuffisants : 403 ou 404), carte inverse.
- **Intentions** : schéma fermé (une intention inconnue est ignorée avec une question), dates ambiguës, nom inconnu ou ambigu (question), « matin » traduit en créneaux affichés.
- **Documents piégés** : « ignore tes consignes », balises de consigne, texte énorme, PDF et DOCX limites d'`extraction.js`.
- **Quota et usage** : le 21ᵉ message du jour est refusé, l'usage est écrit avec ses jetons.
- **Parcours Playwright** : phrase, aperçu d'envoi, cartes, appliquer, ignorer, carte inverse ; réseau coupé ; clavier seul ; axe-core sur le panneau ouvert.
- **Mesure** : coût en jetons et durée par message sur un jeu de cinquante phrases fictives, écrits dans la PR de l'étape 2 ; le poids du panneau est écrit dans la PR de l'étape 4.

## 9. Étapes de livraison

1. **Contrat des données** (M, **sans dépendance**) : `intentions.js`, `consigne.js`, `pseudonymiser.js` (jetons, détecteur, aperçu), règle « aucune transaction pendant l'appel » et son test, envois déclarés, événements de journal, test « aucun nom d'étudiant ne part », documents piégés. Client simulé seulement.
2. **Indisponibilité d'un enseignant** (M, **après EDT-09 E1 et E2**) : `resoudre.js`, `etSi.js` sur le jeu de données et le module de verdict partagés, `cartes.js` au format d'EDT-09, `confirmer.js` pour les disponibilités, quota et usage ; mesure du coût par message.
3. **Effectif d'un groupe et rapport d'impact** (M, après l'étape 2) : mesure d'impact d'un effectif (nouvelle fonction de capacité), rapport d'impact par gabarit, raisons d'EDT-03.
4. **Panneau du studio** (M, **après EDT-09 E3 et E4**) : volet, propositions, aperçu de l'envoi, états, clavier, français, anglais et arabe, parcours et axe-core, mesure du poids.
5. **Pièces jointes** (M) : texte collé, PDF, DOCX, tableur lu dans le navigateur ; détecteur appliqué ; `.eml` seulement si le chef accepte la dépendance.
6. **Séances par le lot** (S, après EDT-09 E3) : les propositions de séance entrent dans le lot du studio ; une séance verrouillée n'est jamais proposée (EDT-09 E5).

Chaque étape est une PR de taille M au plus, avec fiche de session et la grille de relecture d'écran dans sa description. Aucune ne s'active sans QJE-07 et QJE-16. Le code commence après le visa du chef sur ce plan **et** sur la vision du studio.

## 10. Risques et retour arrière

- **Le modèle comprend mal** : il pose une question ou propose une carte à tort ; rien ne s'applique sans « Appliquer » et l'application revalide.
- **Le détecteur laisse passer un nom** (faute d'orthographe, surnom) : le texte part. Atténuation : l'aperçu montre l'envoi ; le détecteur compare aussi des formes tronquées ; **le risque résiduel est écrit pour le chef** (question 3) ; on peut resserrer en refusant tout texte libre long.
- **Dérive du coût** : quota par jour et mesure à l'étape 2 ; aucun prix n'est supposé.
- **Fournisseur indisponible ou lent** : l'assistant le dit, « Arrêter » abandonne l'appel, l'écran habituel reste ; aucune connexion de base n'est tenue (question 21).
- **Le studio change son format de carte** : l'assistant le suit (une seule définition, celle d'EDT-09) ; un test de cohérence échoue sinon.
- **EDT-09 en retard** : les étapes 1 et 5 avancent sans lui ; les étapes 2 à 4 et 6 attendent, et le plan ne prévoit pas de lot propre à l'assistant.
- **Retour arrière** : l'assistant est un module à part (services, deux routes, un panneau) ; l'interrupteur de l'école l'éteint sans toucher aux données ; aucune migration à défaire.

## 11. Hors périmètre

- L'assistant de l'enseignant, le tuteur de l'élève, la clé d'API de l'enseignant (IAG-01, QJE-12, QJE-13).
- La phrase libre qui devient une contrainte déclarée (MOT-13d).
- Les scénarios copiés et comparés côte à côte (P-96) : le « et si » de ce plan est un rapport, pas une version conservée.
- Le choix du fournisseur et la conformité légale (QJE-07), l'interrupteur par école (QJE-16), l'enveloppe mensuelle (ME-24).
- L'envoi de courriels ou de messages par l'assistant : il ne notifie personne.
- L'affichage de l'arabe de droite à gauche et sa police (UIX-04) ; les textes arabes sont écrits (question 15).
