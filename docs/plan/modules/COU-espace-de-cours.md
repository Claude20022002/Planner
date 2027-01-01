# COU · Espace de cours

**Objet** : la vie pédagogique d'une classe :
- supports en sections ;
- annonces ;
- dates d'ouverture ;
- lien de visio ;
- sondages ;
- devoirs ;
- échanges.

**Gratuit, dans l'espace enseignant** ([parcours et applications](../parcours-et-applications.md), § 4, 4 déc.) : supports, devoirs, sondages et échanges sont des actions gratuites ; ce module n'est pas vendu. L'envoi des supports suit un quota de stockage par établissement (réponse 4).

Les offres de stage sont passées dans [STA](STA-stages-alternance.md) le 13 novembre (COU-07 y est devenue STA-01).

Ce n'est pas un second Moodle. Le quotidien visé est celui d'une classe : supports, annonces, devoirs, questions. Les quiz restent dans QJE, et les questions au format Moodle entrent par QJE-02. Ouvrir un outil extérieur est COU-09, reporté.

**Hors module** :
- les fichiers eux-mêmes, gardés par StudyLib : BIB ;
- les quiz et les jeux : QJE ;
- les notes officielles : VSC-04.

**Tables possédées** : `SectionCours`, `SupportCours`, `Sondage`, `SondageChoix`, `SondageParticipation`, `Devoir`, `DevoirRendu`, `FichierDevoir`, `DelaiDevoir`, `RetourSeance*`, `Annonce*`, `QuestionsClasse`, `ReponsesQuestionClasse`, `SignalementsQuestionClasse`.

## Ce qui existe

- **Fichiers** : `espaceCoursRoutes`, `services/cours/*` ; écrans `EspaceClasse` et `MesClasses` (prof), `MesCours`, `CoursEtudiant` et `AFaire` (étudiant) sur le site ; `cours/[classe]` et `document/[id]` dans l'application.
- **Reprise d'un téléchargement sur le téléphone** (correctif N3 de COU-05, `fix/cou-05-n3-reprise` : codé et testé le 6 déc., recette sur téléphone pas encore jouée) : requêtes `Range` d'au plus 1 Mio lues en flux, le morceau déjà reçu gardé à part de la copie lisible (`documents/reprise.js`, `documents/fichiers.js`) ; « Annuler » l'efface, une coupure le garde, une adresse expirée (`403`) fait redemander « ouvrir ». N3 n'est pas coché tant qu'un vrai `206` n'a pas été vu sur téléphone, pour un support déposé et un support épinglé. Le site ne reprend pas le transfert du navigateur.
- **Livré par l'espace de cours (E-0 à E-10)** :
  - migrations 0042 et 0043 ;
  - dates d'ouverture (EC-1, migration 0056) ;
  - annonces des enseignants (EC-5, **rallumées** par COU-12, interrupteur `ANNONCES_ENSEIGNANTS_ACTIVES`) ;
  - lien de visio (EC-11, migration 0058).
- **Sondage de l'enseignant à sa classe** (EC-9, migration 0059, fusionné le 7 novembre) : anonyme, derrière l'interrupteur de l'école. Dépouillement papier (EP-18, migration 0091) : l'enseignant saisit les voix papier ; le seuil d'anonymat porte sur les réponses en ligne seulement (décision du chef du 29 nov.), le papier reste toujours visible.
- **Questions partagées de la classe (COU-04)**. La migration 0109 (ex-0104) ajoute les fils, une réponse par fil et les signalements. L'école et chaque groupe sont fermés par défaut. L'étape 2 ajoute le catalogue des classes éligibles, les routes privées, la modération par filière et la purge par école. La partie web de l’étape 3 ajoute, dans le cours, les fils paginés, la relecture, la reprise par reçu, les signalements et la file de modération en français, anglais et arabe. [Conception visée](../../conception/espace-de-cours/cou-04-questions-classe.md)
- **Devoirs** : le quiz existe (`devoirRoutes`) mais est **éteint** (`DEVOIRS_ACTIFS=false`). Le devoir fichier (COU-02, lot a, migration 0101) dépose l'énoncé et la copie dans MinIO (domaine `devoirs`) ; le BLOB historique reste. `GET /api/devoirs/fichiers` liste, pour l'enseignant, les devoirs qu'il a donnés (50 au plus) et, pour l'étudiant, ceux de ses classes avec l'état de son seul rendu. La note papier sans fichier est prévue. Le lot b ajoute les écrans (liste, création, énoncé, copies, note, dépôt étudiant), derrière `DEVOIRS_FICHIER_ACTIFS` dans `shared/fonctions.js`. Le lot c ajoute « Nouveau devoir » et « Devoir corrigé », la purge des fichiers deux ans après la date limite (tâche quotidienne déjà en place ; le devoir et les notes restent) et le retrait des copies à l'anonymisation (l'énoncé reste). **Ouvert par décision du chef, 27 déc.** : le drapeau partagé et la variable du serveur `DEVOIRS_FICHIER_ACTIFS` valent `true` ensemble, avec le stockage S3. Les devoirs quiz (`DEVOIRS_ACTIFS`) restent éteints. **Règle de retard** (lot 2, 27 déc., migration 0136) : accepter en retard (défaut), accepter jusqu'à une seconde date, ou fermer à la date limite ; ensuite l'enseignant peut seulement donner plus de temps, à la classe ou à un étudiant, depuis le téléphone. **Qui gère un devoir** (28 déc.) : son auteur, un enseignant de la classe visée (remplaçant compris) et le responsable de la filière ; donné à tout le module, son auteur et le responsable ; tous les autres reçoivent 404. **Thème** (COU-16, lot 1, migration 0135) : un devoir peut être rangé dans une section de sa classe ; `GET /api/devoirs/fichiers` rend `theme`, `donne_le` et, pour l'étudiant, `auteur` et `rendu_le`, la date de son rendu. Un thème fermé n'est pas nommé à l'étudiant. Une section a une nature (CM, TD, TP, Projet) et un objectif, facultatifs. **Site** (COU-16, lot 3) : « Mes cours » a une ligne par cours, toutes classes réunies ; un cours a deux onglets, « Flux » et « Travaux et devoirs », gardés dans l'adresse ; « À faire » (`/mes-cours/a-faire`) est la seule liste des devoirs de l'étudiant, retirée d'Activités et de Quiz ; le prof choisit un thème en donnant un devoir. [Conception](../../conception/espace-de-cours/cou-16-flux-du-cours.md) **Points à vérifier** (COU-17, serveur, migration 0138, interrupteur `POINTS_A_VERIFIER_ACTIFS` éteint) : jusqu'à cinq textes écrits à la création, que l'étudiant coche avant d'envoyer sa copie ; ensuite, l'enseignant corrige ou retire un point, sans en ajouter (`PUT /api/devoirs/:id/points-a-verifier`). `GET /api/devoirs/points-a-verifier` rend ceux du dernier devoir de la même classe. C'est un rappel : le serveur ne refuse aucune copie à cause d'un point. L'enseignant ne choisit ni les types ni le poids des fichiers (décision du chef, 28 déc.). Les écrans restent à faire. [Conception](../../conception/espace-de-cours/cou-17-regles-depot.md) **Validé sans note** (COU-18, serveur) : `PUT /api/devoirs/:id/copies/:idUser/note` accepte `note: null` ; `POST /api/devoirs/:id/copies/valider` valide sans note les copies restantes d'une liste d'étudiants. `traite` dit qu'une copie est notée ou validée : elle ne se remplace plus et ne reçoit plus de délai. Une note publiée se corrige, elle ne se retire pas (409 `NOTE_DEJA_PUBLIEE`). [Conception](../../conception/espace-de-cours/cou-18-copie-sans-note.md)

- **COU-05 N3, poids des documents** (branche `fix/cou-05-n3-serveur`, recette en attente) : le serveur renseigne le poids au dépôt ou à l'épinglage et complète les documents anciens à leur première ouverture autorisée. L'espace affiche le poids enregistré, dès sa lecture suivante. [Conception et recette](../../conception/espace-de-cours/cou-05-n3-reprise.md#4-ter-serveur).

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| COU-01 | Sondage de l'enseignant à sa classe | EC-9 | libre | S | — | fait (#148) |
| COU-02 | Devoirs avec rendu de fichier, après une revue de sécurité (taille, type, signature — sans antivirus produit pour l'instant —, stockage MinIO BIB-05 ; StudyLib n'est plus redéployé, voie B du 21 nov.) | EC-2 | 3 | L | BIB-05 (BIB-01 absorbée) | plan visé le 5 déc. ; lot a sur `feat/cou-02-devoirs` (migration 0101) ; lot b écrit (`feat/cou-02-ecrans`, écrans éteints) ; lot c à faire |
| COU-03 | Commentaires sur un support ou un devoir | EC-6 | 3 | M | COU-02 | à faire |
| COU-04 | Questions partagées de la classe | EC-7 (renvoi historique) | 3 | M | — | socle serveur vérifié (#392), écrans web livrés pour relecture, entrée mobile et recette du pilote à venir |
| COU-05 | « Vu » : l'enseignant sait qui a ouvert un support ou une annonce | EC-8 | 3 | M | — | à faire |
| COU-06 | Export des notes d'un devoir | R-13 | 3 | S | COU-02 | à faire |
| COU-08 | Messagerie, si les règles de modération sont tranchées (Q-17) | EC-10 | 5 | L | Q-17 | conditionnel |
| COU-09 | LTI : ouvrir un outil extérieur dans l'espace de cours | EC-12 | — | L | — | reporté |
| COU-10 | Cours en ligne : modules, leçons (texte, vidéo, document), conditions d'accès, progression et achèvement par élève, attestation d'achèvement par DOC-01 | — | 4 | XL | COU-02, BIB-01 | à faire |
| COU-11 | Classe virtuelle : salle de visio créée avec la séance (outil libre hébergé, ou lien Meet, Zoom ou Teams), présence relevée, enregistrement seulement si l'école l'autorise | — | 4 | M | — | à faire |
| COU-12 | Annonces de l'école et de la classe. Envoi enseignant rallumé après revue. Un enseignant vise ses groupes de cours. L'administration et le responsable visent la classe, le niveau ou le rôle. L'accusé de lecture des annonces est déjà livré. COU-05 reste les supports. | — | libre | M | — | codé sur feat/cou-12-annonces-enseignants, à relire |
| COU-14 | Reprise des cours d'une école qui quitte Moodle (sauvegarde de cours, supports, devoirs, questions), sans copier de code de Moodle | — | libre | M | QJE-02 | plan d'étude demandé par le chef le 16 déc. |
| COU-15 | Envois programmés | — | libre | M | COU-12 | plan à confirmer |
| COU-16 | Le cours de l’étudiant : Flux, Travaux et devoirs, À faire ([plan](../../conception/espace-de-cours/cou-16-flux-du-cours.md)) | — | libre | L | COU-02 | fait (#723, #724, #725, migration 0135) |
| COU-13 | Cahier de textes et progression : contenu de chaque séance, travail à faire, progression prévue et réalisée par matière, rempli depuis la séance de l'emploi du temps | — | libre | M | — | à faire |
| COU-17 | Points à vérifier par l'étudiant avant de rendre sa copie, écrits par l'enseignant | — | libre | S | COU-02 | plan révisé et validé le 28 déc. (types et poids retirés) ; serveur écrit (`feat/cou-17-serveur`, migration 0138, éteint) ; téléphone écrit (`feat/cou-17-telephone`, éteint) ; site écrit (`feat/cou-17-site`, éteint), à relire |
| COU-18 | Valider un travail rendu sans mettre de note, une copie à la fois ou toutes les copies restantes | — | libre | S | COU-02 | plan validé le 29 déc. ; serveur fusionné (#754, sans migration) ; téléphone (`feat/cou-18-telephone`) et site (`feat/cou-18-site`) écrits ; recette des écrans à faire |
| COU-19 | Les formats d’une copie selon la nature du travail (rapport, présentation, travail à la main) | — | libre | S | COU-02 | plan validé par le chef le 31 déc. : [cou-19-nature-du-travail.md](../../conception/espace-de-cours/cou-19-nature-du-travail.md) ; serveur écrit (`feat/cou-19-serveur`, migration 0140) ; téléphone et site à faire |
| COU-20 | « Je suis perdu » pendant le cours et billet de sortie ([plan](../../conception/espace-de-cours/cou-20-perdu-et-billet.md)) | — | libre | M | QJE-19 (lot 1b) pour le billet | plan validé par le chef le 31 déc. ; étape 1 écrite (serveur et téléphone, `feat/cou-20-perdu`, migration 0141) ; site et billet à faire |

## Critères de « terminé »

- **COU-02** :
  - un fichier interdit est refusé ;
  - un étudiant ne voit que son rendu ;
  - le rendu tardif est marqué ;
  - l'enseignant voit combien d'étudiants ont rendu et combien en retard, l'étudiant quand il a rendu et de combien il est en retard (avenant du 27 déc., lot 1, au téléphone) ;
  - un parcours complet le prouve.
- **COU-04**. Un étudiant autorisé pose une question, un enseignant affecté répond et la classe retrouve le fil sur téléphone. Le responsable de filière traite le signalement en privé. Les tests couvrent aussi un groupe frère, une autre école et la reprise après une coupure. Le partage de questions de quiz entre enseignants relève de QUI.
- **COU-05** : le « vu » d'un support ne s'affiche qu'à l'enseignant de la classe, jamais aux autres élèves. L'accusé de lecture d'une annonce est déjà livré. La liste des lecteurs est réservée à l'auteur. COU-12 ne reprend pas COU-05.
- **Toute fonction qui fait télécharger un support ou un document** : le poids est affiché avant le téléchargement, et le téléchargement reprend après une coupure (N3, décision du chef du 21 nov. ; R10 de la [synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md)).
- **COU-10** : un élève reprend un cours là où il l'a laissé, sur le téléphone comme sur le site ; l'enseignant voit l'avancement de sa classe.
- **COU-13** : une séance reportée garde son contenu au cahier de textes ; l'élève absent voit le travail à faire.
- **COU-12** : les deux interrupteurs sont allumés ensemble. Un enseignant publie une annonce aux étudiants d'un de ses groupes de cours. Un étudiant du groupe la reçoit et peut la marquer lue. La vingt-et-unième annonce avec courriel du même jour civil répond 429, code `ANNONCES_EMAIL_QUOTA`. Une annonce sans courriel passe. L'administration et un responsable de filière ne sont pas plafonnés.

## Exigences produit

EP-6, EP-7.

## Conception et références

- [Conception d'EC-9](../../conception/espace-de-cours/conception-ec9-sondage.md)
- Archives : [espace de cours](../../archives/plans/espace-de-cours.md), [parité avec Moodle et Classroom](../../archives/plans/planner-multi-etablissements/14-parite-moodle-classroom.md), [espace enseignant](../../archives/plans/espace-enseignant.md)
