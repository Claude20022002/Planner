# MOB-22 · Fiche de l'enseignant et espace de cours plus complet

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec [PLA](../../plan/modules/PLA-plateforme.md) pour la migration et le site |
| Branches | `feat/mob-22-fiche-enseignant` (serveur et site), `feat/mob-22-cours` (téléphone) |
| Rédigé par | le coordinateur (session Claude), le 22 déc. 2026, après l'essai du chef sur son iPhone |
| Migration | 0128, réservée dans `suivi.md` le 22 déc. |
| **Validé** | par le chef, le 22 déc. 2026 à 22 h 17, avec la migration 0128 et les propositions de Q5 à Q9 |
| Avenant | Décisions du chef du 23 déc. à 0 h 14 et 0 h 52, transmises par le coordinateur. Commit du plan à faire avant le code. |

## 1. Objet et critère de « terminé »

Dans un cours, l'étudiant trouve les moyens de joindre son enseignant : e-mail de contact, LinkedIn, site, photo, présentation, bureau et heures de réception. Il peut télécharger le CV si l'enseignant en a déposé un. Seuls les champs remplis par l'enseignant s'affichent. L'espace de cours montre aussi tous les cours de l'emploi du temps, un en-tête utile et les annonces du cours.

C'est terminé quand :

- l'enseignant remplit sa fiche sur le site (Paramètres) et sur le téléphone (Compte) ;
- un étudiant d'un groupe de cet enseignant la lit dans l'onglet « À propos » du cours ;
- un étudiant d'un autre groupe reçoit un 403 pour la fiche et un 404 pour le CV ;
- l'enseignant peut déposer, remplacer et retirer un CV PDF de 5 Mo au plus. Seuls les étudiants qui ont cet enseignant dans ce cours peuvent télécharger le PDF ;
- « Mes cours » liste chaque cours de l'emploi du temps publié, même sans support ;
- l'en-tête du cours donne l'enseignant, la prochaine séance et le nombre de supports ;
- les annonces du groupe écrites par l'enseignant du cours apparaissent dans le Flux ;
- les tests du § 8 passent, et l'essai sur l'iPhone du chef réussit en Wi-Fi et en mode avion.

## 2. Ce qui existe

- **Liste des cours.** « Mes cours » ne liste que les classes qui ont un support publié ou des questions ouvertes (`backend/services/cours/supports.js`, `mesCours`). Un cours de l'emploi du temps sans support n'apparaît pas.
- **Espace d'un cours.** `mobile/src/app/cours/[classe].jsx` affiche le nom du cours, puis trois onglets : Flux, Supports et Questions. Il ne montre ni l'enseignant ni la prochaine séance.
- **Annonces.** Le Flux renvoie les annonces vers Alertes (`mobile/src/cours/PartieFlux.jsx:1`, question Q4 de `mob-ab-c-cours-et-supports.md`). Une annonce de portée « groupe » existe déjà (`backend/models/Annonce.js`, `portee`, `id_cible`), mais aucune colonne ne la relie à un cours.
- **Données de l'enseignant.**
  - `Users` porte `telephone` et `avatar_url`, la photo du compte en base64. L'enseignant les modifie lui-même dans Paramètres (`backend/controllers/userController.js:23`).
  - `Enseignant` porte `bureau`, rempli par l'administration.
  - Aucun champ n'existe pour un e-mail de contact, un lien, une présentation ou des heures de réception.
- **Signatures des annonces.** B2 de MOB-21 (migration 0126) ajoute une signature par service. Le Flux la reprend telle quelle.

## 3. Questions et réponses

| N° | Question | Réponse |
|---|---|---|
| Q1 | Quels champs ? | E-mail de contact, LinkedIn et site, photo et présentation, bureau et heures de réception (le chef, 22 déc.). |
| Q2 | Qui voit la fiche ? | Les étudiants de l'enseignant seulement : ceux d'un groupe où il a une séance publiée ou un espace de cours (le chef, 22 déc.). |
| Q3 | Qui la remplit ? | L'enseignant lui-même, sur le site et sur le téléphone (le chef, 22 déc.). |
| Q4 | Que change-t-on dans l'espace de cours ? | Tous les cours de l'emploi du temps, un en-tête, un onglet « À propos », les annonces dans le Flux (le chef, 22 déc.). |
| Q5 | Quel cours compte pour la liste ? | Proposition : chaque cours d'une séance publiée de l'année scolaire en cours. **Retenu par le chef le 22 déc.** |
| Q6 | Quelles annonces vont dans le Flux d'un cours ? | Proposition : les annonces de portée « groupe » adressées au groupe de l'étudiant, dont l'auteur enseigne ce cours à ce groupe. Une annonce d'un enseignant qui a deux cours avec le même groupe apparaît dans les deux. L'annonce reste aussi dans Alertes. La règle Q4 de `mob-ab-c` change. **Retenu par le chef le 22 déc.** |
| Q7 | Le bureau de l'administration s'affiche-t-il si l'enseignant n'a rien écrit ? | Proposition : non. La fiche ne montre que ce que l'enseignant a rempli. **Retenu par le chef le 22 déc.** |
| Q8 | Combien de temps garde-t-on la fiche ? | Proposition : tant que le compte est actif. L'enseignant vide un champ quand il veut. L'anonymisation du compte efface la fiche entière. **Retenu par le chef le 22 déc.** (protection-donnees, point 4). |
| Q9 | La photo ? | Proposition : la photo du compte (`avatar_url`), montrée seulement si l'enseignant coche « Montrer ma photo à mes étudiants ». La case n'est pas cochée par défaut. |
| Q10 | Le CV ? | L'enseignant peut déposer un PDF de 5 Mo au plus, le remplacer ou le retirer. Seuls ses étudiants dans le cours peuvent le télécharger (chef, 23 déc. à 0 h 14). |

## 4. Solution

### 4.1 Fiche de l'enseignant (serveur et site)

- **Modèle.** `FicheEnseignant`, une ligne par compte enseignant (§ 6).
- **Routes.**
  - `GET /api/moi/fiche-enseignant` et `PUT /api/moi/fiche-enseignant`, pour le rôle enseignant. Elles lisent et écrivent la fiche du compte connecté, jamais celle d'un autre compte.
  - `PUT /api/moi/fiche-enseignant/cv` dépose ou remplace le CV du compte enseignant connecté. Le corps contient les octets du PDF avec `Content-Type: application/pdf`, comme pour [le dépôt DOC-03](../../../backend/routes/demandeDocumentRoutes.js#L85). Aucun nom de fichier n'est demandé. `DELETE /api/moi/fiche-enseignant/cv` retire le fichier du compte connecté. `GET /api/moi/fiche-enseignant` indique uniquement `cv: { depose_le }` ou `cv: null` en plus des champs de la fiche.
  - `GET /api/etudiant/cours/:idCours/enseignants`. La route renvoie, pour chaque enseignant de ce cours dans les groupes de l'étudiant, son nom, son prénom et les champs remplis de sa fiche. `cv: true` apparaît seulement si l'enseignant a déposé un CV. Le serveur rend un 403 si l'étudiant n'a aucun groupe qui lui donne accès au cours.
  - `GET /api/etudiant/cours/:idCours/enseignants/:idUser/cv` réutilise le filtre de la fiche pour vérifier que l'enseignant demandé donne ce cours dans un des groupes de l'étudiant. La réponse contient le PDF en pièce jointe, avec `Cache-Control: no-store` et un `Content-Disposition` sans le nom d'origine. Un CV absent ou inaccessible donne un 404 après authentification, y compris pour un autre enseignant.
- **Stockage du CV.** Réutiliser le stockage privé MinIO des supports, appelé par [`documentsCours.js`, ligne 8](../../../backend/services/cours/documentsCours.js#L8). [`stockage.js`, lignes 73, 93, 121 et 132](../../../backend/services/bibliotheque/stockage.js#L73) fournit la clé par école, le dépôt, la suppression et la lecture côté serveur. Réserver un domaine aux CV et le protéger contre les liens signés, comme les justificatifs à la ligne 108. Le serveur relaie le PDF après contrôle des droits. Aucune dépendance nouvelle.
- **Ce que la route ne renvoie jamais.** Le téléphone, l'e-mail de connexion et l'identifiant d'un autre étudiant.
- **Contrôles.**
  - L'e-mail de contact a un format valide.
  - Les liens commencent par `https://`.
  - Le lien LinkedIn a pour hôte `linkedin.com` ou un sous-domaine.
  - La présentation fait 600 caractères au plus, les heures de réception 200 et le bureau 120.
  - Le serveur rejette le HTML et le texte s'affiche brut.
  - Le dépôt est limité à 5 × 1 024 × 1 024 octets, comme les pièces jointes privées. [`verifierFichier`](../../../backend/utils/fichiers.js#L56) vérifie le type et la signature PDF dans les octets. Le nom d'origine et le poids ne sont pas conservés.
  - Le serveur n'inclut `avatar_url` dans la réponse étudiante que si `photo_visible` est vrai et que l'image base64 enregistrée contient au plus 40 × 1 024 octets après décodage. Une photo absente, invalide ou trop lourde laisse la place aux initiales. Le site et le téléphone réduisent la photo au dépôt à 256 px et 40 Ko. Le serveur n'ajoute aucun traitement d'image ni dépendance (chef, 23 déc. à 0 h 52).
- **Site.** Dans Paramètres, une carte « Ma fiche pour mes étudiants » présente les champs, la case de la photo et un aperçu de ce que voit l'étudiant. Sous la présentation, une phrase dit : « Vos étudiants lisent ce texte. N'y écrivez aucune information de santé. »

### 4.2 Espace de cours (téléphone)

- **C1 · Tous les cours.** `mesCours` ajoute aux classes de l'espace de cours celles des séances publiées (Q5). Chaque carte garde le nombre de supports, qui peut être zéro. Le texte vide « dès qu'un enseignant partage un support » devient « Vos cours apparaissent dès que l'école publie votre emploi du temps. »
- **C2 · En-tête du cours.** Sous le nom du cours :
  - le nom de l'enseignant ; s'ils sont deux, les deux noms. Toucher le nom ouvre « À propos » ;
  - la prochaine séance : jour, heure et salle, tirés de l'emploi du temps publié ;
  - le nombre de supports et de questions ouvertes.
  Le serveur ajoute `enseignants` et `prochaine_seance` à la réponse de `mesCours`, pour que l'en-tête marche aussi hors ligne avec la copie.
- **C3 · Onglet « À propos ».** Quatrième onglet, après Questions. Une carte par enseignant contient :
  - la photo si elle est montrée, sinon les initiales, puis le nom et la présentation ;
  - une rangée d'actions : « Écrire », qui ouvre le courrier sur l'e-mail de contact, puis « LinkedIn » et « Site », qui ouvrent le navigateur ;
  - le téléchargement du CV si `cv: true` et que le téléphone est en ligne ;
  - le bureau et les heures de réception ;
  - les trois prochaines séances du cours.
  Si l'enseignant n'a rien rempli, la carte dit : « {nom} n'a pas encore rempli sa fiche. », avec le nom de l'enseignant. Le nom et les séances restent affichés.
- **C4 · Annonces dans le Flux.** Le Flux mêle les annonces de Q6 aux supports, par date, avec la signature de B2. Toucher une annonce ouvre `src/app/annonce/[id].jsx`. La note « les annonces restent dans Alertes » disparaît.
- **Fiche sur le téléphone.** Pour un compte enseignant, le Compte ouvre `src/app/compte/fiche-enseignant.jsx`, qui reprend les champs du site. L'écran s'appuie sur les composants de formulaire de `src/auth/Formulaire.jsx` et de `src/ui/`.

### 4.3 Brief de design (conception-mobile, § 2)

- **Contexte.** L'étudiant, dans un couloir ou dans le tram, une main libre, en Wi-Fi ou en 4G faible. Il veut savoir quand a lieu la prochaine séance et comment joindre son enseignant.
- **Ambiance.** Calme, net, scolaire.
- **Références.** On reprend une idée, jamais un écran.
  - Google Classroom, en-tête d'un cours : la hiérarchie du nom du cours, de l'enseignant et de l'action suivante.
  - Contacts d'iOS, fiche d'un contact : la rangée d'actions ronde sous le nom, une action par moyen de contact.
  - Material 3, onglets principaux : quatre onglets courts sur une ligne, sans défilement à 320 px.
  - Slack, détails d'un canal : un onglet de faits stables, séparé du fil.
- **Effets nommés.**
  - Retour d'appui en réduction à 97 %, en 120 ms, sur les cartes et les actions.
  - Fondu de 200 ms au changement d'onglet.
  - Squelette de l'en-tête et de la fiche entre 1 et 10 s d'attente ; rien sous 1 s.
  - Aucun mouvement quand le mouvement réduit est demandé (`useReducedMotion`).
- **Charte.** Jetons de `shared/charte/jetons.json`, icônes Lucide, boutons en pilule, champs à 8 px. Les actions de la fiche utilisent les icônes `mail`, `linkedin` (ou `link` si l'icône manque), `globe` et `map-pin`.
- **Contraintes.** 320 px de large, texte à 200 %, droite à gauche, hors ligne avec l'heure de la copie.
- **Ce qu'on ne veut pas.** Pas de bannière photo décorative ni de dégradé. Pas de statut « en ligne » de l'enseignant, pas de numéro de téléphone, pas de compteur de vues de la fiche.

### 4.4 Audit des écrans actuels (conception-mobile, § 6)

| Écran | Mouvement et retours | Typographie et espace | Système | Corrections |
|---|---|---|---|---|
| « Mes cours » (`app/cours/index.jsx`, `cours/CarteCours.jsx`) | 2 : appui par `Appui`, pas de squelette | 2 : une carte claire, mais seul le nombre de supports la distingue | 3 : jetons et `lineColor` | C1 ; ajouter l'enseignant et la prochaine séance au sous-titre de la carte |
| Espace d'un cours (`app/cours/[classe].jsx`) | 1 : changement d'onglet sans transition, pas de squelette de l'en-tête | 1 : le titre « Cours » de la barre répète le nom du cours ; sous le nom, rien ne dit qui enseigne ni quand | 2 : `Parties` et `EtatsEcran` réutilisés | C2, C3, fondu de 200 ms, squelette |
| Flux (`cours/PartieFlux.jsx`) | 2 | 2 : une ligne renvoie vers Alertes au lieu de montrer les annonces | 3 | C4 |

La grille des 14 questions de `docs/plan/regles-interface.md`, § 9, est cochée dans chaque PR du téléphone.

## 5. Fichiers créés ou modifiés (prévus)

| Fichier | Rôle |
|---|---|
| `backend/migrations/0128-fiche-enseignant.js` (créé) | table `FicheEnseignant` |
| `backend/models/FicheEnseignant.js` (créé), `backend/models/index.js` | modèle et liens |
| `backend/services/enseignants/fiche.js` (créé), service de CV dans `backend/services/enseignants/` | lecture, contrôles, écriture, droit de lecture d'un étudiant, dépôt et retrait du CV |
| `backend/services/bibliotheque/stockage.js` | domaine de stockage privé des CV |
| `backend/routes/moiRoutes.js` ou fichier existant de `/moi`, `backend/routes/espaceCoursRoutes.js` | routes du § 4.1 |
| `backend/services/cours/supports.js` | C1, `enseignants` et `prochaine_seance` |
| `backend/services/annonces/annonces.js` | annonces d'un cours pour un étudiant (C4) |
| `backend/services/desactivation/anonymisation.js` | efface le CV puis la fiche |
| `frontend/src/pages/Parametres.jsx`, `frontend/src/components/parametres/FicheEnseignant.jsx` (créé) | fiche sur le site |
| `mobile/src/app/cours/[classe].jsx`, `mobile/src/cours/EnteteCours.jsx` (créé), `mobile/src/cours/PartieAPropos.jsx` (créé), `mobile/src/cours/CarteEnseignant.jsx` (créé), `mobile/src/cours/PartieFlux.jsx`, `mobile/src/cours/donneesCours.js`, `mobile/src/cours/textes.js` | C2, C3, C4 |
| `mobile/src/app/compte/fiche-enseignant.jsx` (créé), `mobile/src/app/(onglets)/compte.jsx` | fiche sur le téléphone |
| `docs/conformite/registre-traitements.md` | traitement T-25, CV compris, et ligne du modèle |
| `docs/plan/modules/MOB-application.md`, `docs/plan/modules/PLA-plateforme.md` | état des modules |

## 6. Données et migration

La migration 0128 crée `FicheEnseignant` :

| Colonne | Type | Remarque |
|---|---|---|
| `id_user` | INTEGER, clé primaire, clé étrangère vers `Users`, suppression en cascade | une fiche par compte |
| `email_contact` | VARCHAR(254), nul permis | |
| `lien_linkedin` | VARCHAR(300), nul permis | |
| `lien_site` | VARCHAR(300), nul permis | |
| `presentation` | VARCHAR(600), nul permis | texte brut |
| `bureau` | VARCHAR(120), nul permis | distinct de `Enseignant.bureau` (Q7) |
| `horaires_reception` | VARCHAR(200), nul permis | texte libre court, par exemple « mardi 14 h à 16 h » |
| `photo_visible` | BOOLEAN, non nul, faux par défaut | Q9 |
| `cv_cle` | VARCHAR(500), nul permis | clé de l'objet privé. Même longueur que [`DocumentBibliotheque.cle_fichier`](../../../backend/models/bibliotheque.js#L35) |
| `cv_depose_le` | DATETIME NULL | date du dernier dépôt réussi, vidée au retrait |
| `createdAt`, `updatedAt` | DATETIME | |

La migration est idempotente et a son `down`. Elle tourne dans chaque base d'école, comme les autres. Comme 0128 attend la fusion, l'avenant ajoute les deux colonnes à cette migration. Sur une base d'essai qui a déjà joué la première version de 0128, rejouer la migration corrigée après un retour arrière sur une base jetable.

## 7. Sécurité et protection des données

- **Droits** (skill securite-droits).
  - Seul le compte connecté écrit sa fiche ; aucune route ne prend d'identifiant d'enseignant pour écrire.
  - La lecture par un étudiant vérifie le lien groupe, cours et enseignant sur le serveur, jamais sur le téléphone.
  - Un test croise deux écoles : la fiche d'une école ne se lit pas depuis l'autre.
  - Le CV suit le même contrôle d'accès que la fiche et reste dans le préfixe MinIO de son école. La clé privée ne figure dans aucune réponse.
- **Liens.** Le téléphone n'ouvre que les liens `https://` et `mailto:` validés par le serveur.
- **Registre** (skill protection-donnees). Nouveau traitement T-25, « Fiche de contact de l'enseignant ».
  - Finalité : permettre aux étudiants de joindre leur enseignant et de consulter le CV qu'il choisit de partager.
  - Personnes : enseignants.
  - Données de l'avenant : contenu du CV choisi par l'enseignant et date du dépôt. Le serveur conserve la clé privée du PDF pour le retrouver et l'effacer.
  - Base proposée : consentement, retirable sans perte (loi 09-08, art. 4 ; RGPD, art. 6-1-a), à confirmer par l'école.
  - Destinataires : les étudiants de ses groupes.
  - Durée : Q8.
- **Minimisation.** Aucun champ n'est obligatoire. Le téléphone et l'e-mail de connexion ne sont jamais exposés. La photo suit les conditions du § 4.1. Le CV est facultatif et retirable à tout moment.
- **Champs libres.** `presentation` et `horaires_reception` sont des champs libres nouveaux, demandés par le chef. L'écran avertit de ne pas y écrire de santé. C'est un point pour le juriste (`docs/plan/conformite.md`, § 1).
- **Effacement.** Le retrait efface le PDF. L'anonymisation efface le PDF puis la fiche, dans l'ordre et avec la reprise décrits au § 10. Les tests d'intégration couvrent l'effacement.
- **Export.** La fiche fait partie de l'export de l'enseignant quand EP-12 sera codé.
- **Journaux.** Rien de la fiche n'entre dans un journal.
- **Envois sortants.** Aucun : le navigateur du téléphone de l'étudiant ouvre LinkedIn ou le site, pas l'installation.
- **Copie sur le téléphone.** La fiche est copiée avec le cours pour la lecture hors ligne, et `purgerTelephone` l'efface à la déconnexion. Le téléchargement du PDF passe par la route en ligne et ne fait pas partie de cette copie.
- **Mineurs.** La fiche décrit un adulte. Un élève mineur la lit, mais ne donne rien.

## 7 ter. EP-18 et EP-19

- **Hors ligne.** L'en-tête, « À propos » et le Flux s'affichent depuis la copie, avec l'heure de la copie.
- **Poids.** Le site et le téléphone réduisent la photo au dépôt. Le serveur limite la photo intégrée à 40 Ko d'image après décodage. Le PDF est téléchargé sur demande.
- **Site.** La carte de Paramètres ne charge rien de plus sur les autres pages.

## 8. Tests

| Test | Ce qu'il prouve |
|---|---|
| `backend/tests/integration/ficheEnseignant.test.js` | écriture de sa fiche ; refus des liens `http://` et d'un hôte LinkedIn faux ; lecture par un étudiant du groupe ; 403 pour un autre groupe ; deux écoles |
| `backend/tests/integration/ficheEnseignant.test.js` (avenant) | dépôt, remplacement et retrait du CV ; lecture PDF par un étudiant du groupe avec les en-têtes prévus ; 404 hors groupe et pour un autre enseignant ; effacement de l'objet et de la fiche à l'anonymisation |
| `backend/tests/integration/desactivation.test.js` | la fiche disparaît à l'anonymisation |
| Unitaires photo et CV (avenant) | photo de 39 Ko incluse, photo de 41 Ko omise, photo masquée si la case est décochée ; PDF valide accepté, type discordant et fichier trop lourd refusés |
| `backend/tests/unit/mesCoursEmploiDuTemps.test.js` | un cours de l'emploi du temps publié, sans support, apparaît ; un mois non publié n'en fait rien apparaître |
| `backend/tests/unit/annoncesDuCours.test.js` | Q6 : l'annonce du groupe par l'enseignant du cours apparaît ; celle d'un autre enseignant non |
| `frontend/src/components/parametres/FicheEnseignant.test.js` | champs, aperçu, erreurs du serveur |
| `mobile/__tests__/cours-a-propos.test.js` | champs vides cachés, actions, carte sans fiche, copie hors ligne |
| `mobile/__tests__/cours-entete-flux.test.js` | prochaine séance, annonces dans le Flux avec leur signature |

Chaque correctif garde son test de régression. On prouve qu'un test mord en cassant le code à la main une fois.

## 9. Étapes de livraison

1. Visa du chef, puis réservation de 0128 dans `suivi.md`.
2. **Codex**, serveur : migration, modèle, routes, `mesCours`, annonces du cours, anonymisation, registre. Ce lot passe après B2 et B3 de MOB-21.
3. **Agent de Cursor**, site puis téléphone : carte de Paramètres, puis C1 à C4 et la fiche du Compte. Ce lot passe après A1 et A4 de MOB-21 et le correctif du mot de passe. Il peut commencer avec un serveur simulé dès que le contrat du § 4.1 est figé.
4. Relecture par le coordinateur (relecture-branche, protection-donnees), puis essai sur l'iPhone du chef avec le compte enseignant fictif.

Pour l'avenant, le coordinateur commite d'abord le plan seul. Codex livre ensuite le serveur et le registre. Le coordinateur rejoue les tests MySQL et transmet le contrat à Cursor.

## 10. Risques et retour arrière

- **Doublon de cours.** La liste mêle deux sources et pourrait afficher un cours deux fois. La clé reste `id_cours` et `id_groupe`, comme aujourd'hui ; un test le couvre.
- **Retrait et anonymisation.** Sous le verrou du compte, effacer l'objet avant de vider `cv_cle` et `cv_depose_le` ou de supprimer la fiche. En cas d'échec du stockage, la clé reste en base et l'anonymisation s'arrête avant la suppression de la fiche. Si l'objet a disparu mais que la transaction SQL échoue, la tentative suivante reprend avec la même clé. La suppression d'un objet déjà absent réussit. Le dépôt et le remplacement prennent le même verrou et revérifient que le compte est actif.
- **Remplacement, proposition technique à relire.** Réutiliser la clé en place pour que le nouveau PDF remplace le précédent sans garder d'ancien objet. Mettre à jour la date dans la transaction une fois le dépôt effectué. Si le premier dépôt réussit et que la transaction échoue, effacer l'objet créé après confirmation de l'annulation SQL. Si un remplacement réussit dans le stockage mais que la transaction échoue, le PDF reste à la même clé et une nouvelle tentative remet à jour la date. Vérifier ce compromis avant de coder.
- **Retour arrière.** Le `down` de 0128 supprime la table. Avant un retour arrière sur une base contenant des CV, retirer les objets privés avec leurs clés encore disponibles. Le téléphone ignore les champs absents.

## 11. Hors périmètre

- Une messagerie entre l'étudiant et l'enseignant.
- Un rendez-vous réservé en ligne aux heures de réception.
- La fiche d'un intervenant extérieur sans compte enseignant.
