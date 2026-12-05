# STA-03 · Avis de stage et idées de projet — conception

| | |
|---|---|
| Statut | plan, **pour le chef** (données, consentement, IA) ; aucun code avant sa validation |
| Fiche | [sta-avis-idees](../../plan/missions/sta-avis-idees.md) · suite de STA-01 (#230) |
| Branche | `feat/sta-03-avis-idees`, partie de `origin/main` (`0d06663a`) ; `main` recoupée dessus après la fusion de #230, avant le code |
| Taille | M : deux tables, une troisième pour la trace de l'IA, une migration, deux écrans, un appel d'IA |
| Écrit le | 5 décembre 2026 |

## 1. Objet et critère de « terminé »

Les **avis de stage** (entreprise, poste, note, photo, consentement) et les **idées de projet**, dont
trois proposées par l'IA, passent de StudyLib à Planner, dans l'espace Carrière. Un étudiant publie un
avis et le retire ; un avis ne paraît qu'avec un **consentement daté**. Les idées de l'IA passent par
`backend/services/ia/` ; **rien d'identifiant** ne lui est envoyé, et aucun nom d'école n'apparaît
dans le prompt ni dans le code (EP-5). `docs/envois-sortants.md` est mis à jour dans la même PR
(EP-13). La photo d'un avis va dans le stockage de BIB-05, rangée par école. 404 hors de l'école, test
à deux écoles. La part mobile vient après BIB-10.

Trois questions restent au chef (§ 5) : la reprise des avis de l'école pilote, qui voit un avis, et
l'auteur nommé ou non.

## 2. Ce qui existe

| Élément | Fichier | Ce qu'il donne à STA-03 |
|---|---|---|
| Offres de stage | `backend/services/stages/offres.js`, `backend/models/OffreStage.js`, `backend/routes/offreStageRoutes.js` | le motif à suivre : `ErreurMetier`, 404 indistinguables, `filieresDuResponsable`, `planification`, router qui applique `authenticateToken` |
| Migration de STA-01 | `backend/migrations/0083-offres-stage.js` | le style des migrations ; la dernière écrite est `0100-marge-capacite-salles.js` |
| Service d'IA | `backend/services/ia/client.js` | `estConfigure()`, `genererJson({ systeme, utilisateur, temperature, maxJetons })`, `definirClientIa` pour les tests, erreurs 502/503/504, **aucun envoi implicite** |
| Fichiers | `backend/utils/fichiers.js` | `verifierFichier` (type + signature + taille), `SIGNATURES` (png, jpeg, webp), `nomSur` |
| Stockage | `backend/services/bibliotheque/stockage.js` | `deposerObjet(domaine, uid, { contenu, type_mime, empreinte })`, `lienSigne`, préfixe de l'école. **Lu, jamais modifié** |
| Faux S3 | `backend/tests/helpers/fauxS3.js` | `configurerS3DeTest`, `installerFauxS3` |
| Deux écoles | `backend/tests/integration/bibliothequeDeuxEcoles.test.js` | `creerEtablissement`, `dansEtablissement` : le motif de PLA-04 |
| Application mobile | `mobile/src/api/donnees.js`, `mobile/src/bibliotheque/CarteStage.jsx`, `CarteIdee.jsx` | les onze appels d'aujourd'hui vers StudyLib, et **les noms de champs déjà affichés** : `company`, `position`, `rating`, `is_paid`, `year_done`, `city`, `filiere`, `has_photo`, `title`, `level`, `estimated_weeks`, `difficulty` |

Sur `main`, **aucun code serveur d'avis de stage ni d'idée de projet** : le mobile lit encore StudyLib
(`/internship-reviews/recent`, `/internship-reviews/:id/photo`, `/project-ideas/mobile`). STA-03 crée
tout.

## 3. Ce que disent les études

- Étude StudyLib, § 1.2 : « Avis de stage : entreprise, poste, note, photo, consentement »
  (`/internship-reviews`, 287 + 421 lignes) ; « Idées de projet, dont trois proposées par l'IA »
  (`/project-ideas`, 277 + 392).
- § 1.5 : l'IA actuelle est un appel à Claude dont le **prompt nomme l'école pilote**
  (`ProjectIdeaService.php`, l. 100) ; il envoie la filière, le niveau et les centres d'intérêt, sans
  identité ; les demandes sont gardées **90 jours**.
- § 1.7 : ce prompt est l'un des quatre endroits qui ne sont pas neutres. Il ne sera pas repris tel quel.
- § 3.3 : « les avis de stage partent vers STA, avec leur consentement (`consent_at`). Leur reprise se
  décide dans le plan de STA. »
- § 2.2 : la voie B remplace StudyLib ; Q5 et Q6 (21 nov.) : les stages vont tous dans STA.

## 4. EP-18 : s'adapter à tous les contextes

- **Sans téléphone de l'élève** : les deux fonctions ont un **écran web** ; publier un avis, demander
  des idées et les lire se font au poste de l'école, sans compte sur un téléphone.
- **Peu ou pas de connexion** : le texte passe avant la photo ; une liste d'avis sans photo tient en
  quelques dizaines de kilooctets, et les photos ne sont chargées qu'à l'ouverture d'une carte
  (`loading="lazy"`). L'IA est la seule partie qui exige Internet et un réglage : sans l'un ou l'autre,
  `estConfigure()` est faux, la réponse est 503 et **rien ne part** ; le reste de l'écran marche.
- **Ce qu'a l'école** : rien de particulier. Une photo est facultative partout : un avis sans photo est
  un avis complet.
- **Aucun pays supposé** : ni nom d'école, ni devise, ni outil d'État dans ces écrans.
- **Une langue à la fois** : tous les textes passent par `i18n` (EP-16), comme STA-01.

## 5. Questions, et réponses proposées

| N° | Question | Proposition de ce plan |
|---|---|---|
| 1 | Reprendre les avis de l'école pilote | **Oui, seulement ceux qui portent un consentement daté** ; le script est **celui de BIB-08**, lancé par le chef, après BIB-08. Les avis sans consentement ne sont pas importés et sont comptés dans le rapport du script. Hors de ce lot |
| 2 | Qui voit un avis : l'école entière, ou la filière de l'auteur | **L'école entière**, étudiants et personnel. La filière seule rendrait l'auteur devinable dans une petite promotion, alors que l'avis est anonyme par défaut |
| 3 | L'auteur d'un avis est-il nommé | **Anonyme par défaut** ; l'auteur choisit en cochant « afficher mon nom », et l'affichage est alors « prénom + initiale » (`Amina B.`), jamais le nom complet : l'avis se lit, la personne ne se retrouve pas |
| 4 | La photo, dans le stockage de BIB-05 | **Domaine `bibliotheque`**, uid = UUID, aucune modification de BIB-05. Un domaine `stages` serait plus propre : c'est une ligne dans `DOMAINES`, tenue par la session « BIB ». Question posée au coordinateur, sans bloquer le lot |
| 5 | Qui modère un avis | Personne au dépôt : il est publié directement, comme dans StudyLib. L'auteur peut le retirer à tout moment, **l'administration aussi** (un avis injurieux ne doit pas attendre son auteur) |

## 6. Solution

### 6.1 Le modèle de données (une migration, trois tables)

Numéro **proposé : 0101** (la dernière écrite est `0100`), **à réserver auprès du coordinateur** avant
de l'écrire. Aucune table existante n'est modifiée.

**`AvisStage`**

| Colonne | Type | Règle |
|---|---|---|
| `id_avis_stage` | INTEGER, clé | |
| `id_user_auteur` | INTEGER, FK `Users`, `CASCADE` | l'auteur, seul à pouvoir retirer son avis (l'administration en plus) |
| `entreprise` | STRING(150), non nul | 2 à 150 caractères |
| `ville` | STRING(100), nul | |
| `poste` | STRING(150), nul | |
| `description` | TEXT, non nul | 20 à 3 000 caractères, texte brut |
| `note` | TINYINT, non nul | 1 à 5 |
| `remunere` | BOOLEAN, non nul, faux | |
| `annee` | SMALLINT, nul | l'année du stage (`year_done`), 2000 à l'année courante |
| `id_filiere` | INTEGER, FK `Filiere`, `SET NULL` | **figée au dépôt** : un avis garde la filière de l'époque du stage |
| `consentement_le` | DATE, non nul | l'horodatage du consentement, posé par le serveur ; un avis sans consentement ne peut pas exister |
| `auteur_nomme` | BOOLEAN, non nul, faux | le choix de l'auteur (§ 5, question 3) |
| `cle_photo` | STRING(191), nul | la clé de BIB-05, `ecoles/<école>/bibliotheque/<uid>` |
| `photo_type_mime`, `photo_taille` | STRING(100), INTEGER UNSIGNED, nuls | servent le lien signé |
| `publie_le` | DATE, non nul | |
| `retire_le` | DATE, nul | retiré : absent des listes, 404 par identifiant, jamais effacé (la photo reste tant que la ligne existe) |

Index : `publie_le`, `id_filiere`, `id_user_auteur`.

**`IdeeProjet`**

| Colonne | Type | Règle |
|---|---|---|
| `id_idee_projet` | INTEGER, clé | |
| `titre` | STRING(150), non nul | 5 à 150 |
| `description` | TEXT, non nul | 30 à 2 000 |
| `id_filiere` | INTEGER, FK `Filiere`, `SET NULL` | |
| `niveau` | STRING(50), nul | 2A, 3A, licence 3… |
| `semaines` | SMALLINT UNSIGNED, nul | 2 à 52 |
| `difficulte` | ENUM(`facile`, `moyen`, `difficile`), nul | |
| `origine` | ENUM(`etudiant`, `ia`), non nul | c'est le seul champ qui distingue une idée proposée par l'IA |
| `id_user_auteur` | INTEGER, FK `Users`, `SET NULL` | celui qui l'a proposée, ou qui a demandé la génération |
| `id_demande` | INTEGER, FK `DemandeIdeeProjet`, `SET NULL` | pour une idée d'IA |
| `publiee_le` | DATE, non nul | |
| `retire_le` | DATE, nul | retirée par l'auteur ou l'administration |

**`DemandeIdeeProjet`** — la trace de ce qui est parti à l'IA, pour EP-13 et pour la relecture :

| Colonne | Type | Règle |
|---|---|---|
| `id_demande` | INTEGER, clé | |
| `id_user_demandeur` | INTEGER, FK `Users`, `CASCADE` | |
| `id_filiere` | INTEGER, FK `Filiere`, `SET NULL` | |
| `niveau` | STRING(50), nul | |
| `centres_interet` | STRING(500), nul | le texte libre saisi, tel qu'il est parti |
| `demandee_le` | DATE, non nul | |
| `idees_recues` | TINYINT, non nul, 0 | 0 à 3 |
| `modele` | STRING(100), nul | le modèle réglé, jamais la clé ni l'adresse |
| `motif_echec` | STRING(191), nul | « non configurée », « injoignable »… |

Les demandes ne sont **pas** gardées 90 jours comme dans StudyLib : elles restent le temps de la trace
d'un envoi (EP-13), et une purge est hors de ce lot. La table ne garde **aucune** donnée d'identité
au-delà de l'identifiant interne du demandeur, comme le reste de Planner.

### 6.2 Les routes

```text
GET    /api/avis-stage?page=1            les avis publiés de l'école, 12 par page
POST   /api/avis-stage                   { company_name, company_city, position, description,
                                           rating, is_paid, year_done, auteur_nomme, consent }
PUT    /api/avis-stage/:id/photo         corps brut : png, jpeg ou webp, 2 Mo au plus
GET    /api/avis-stage/:id/photo         lien signé de 5 minutes, ou 404
POST   /api/avis-stage/:id/retrait       l'auteur, ou l'administration
GET    /api/idees-projet?q=&page=1       les idées publiées, 12 par page
POST   /api/idees-projet                 { titre, description, id_filiere, niveau, semaines, difficulte }
POST   /api/idees-projet/ia              { id_filiere, niveau, centres_interet }
POST   /api/idees-projet/:id/retrait     l'auteur, ou l'administration
GET    /api/idees-projet/credits         les générations restantes aujourd'hui
```

Deux routers, `avisStageRoutes.js` et `ideeProjetRoutes.js`, montés dans `app.js` **en ajouts
seulement**, chacun derrière `authenticateToken` et `planification`, comme `offreStageRoutes.js`.

**Les noms de champs restent ceux du mobile** (`company_name` à l'envoi ; `company`, `position`,
`rating`, `is_paid`, `year_done`, `city`, `filiere`, `has_photo`, `title`, `level`,
`estimated_weeks`, `difficulty` à la lecture), et le service les traduit vers les colonnes françaises.
C'est une décision, pas un détail : la part mobile de BIB-10 n'aura qu'à changer d'adresse, sans
toucher une carte ni un formulaire, et les deux applications afficheront la même chose.

### 6.3 Le consentement et le retrait

- `consent: true` exigé ; faux ou absent, **400** « L'avis ne peut être publié sans votre accord ».
  Le serveur pose lui-même `consentement_le` : la date ne vient jamais du client.
- Publier deux fois ne crée pas deux avis : **un avis par auteur** (index unique sur `id_user_auteur`
  où `retire_le` est nul n'est pas exprimable simplement en MySQL ; la règle est dans le service, et
  un second dépôt **modifie** l'avis existant). C'est ce qu'attend un étudiant qui corrige une faute.
- Retrait : `retire_le` reçoit l'heure. L'avis disparaît des listes, `GET /:id` répond 404, la photo
  n'est plus signée. La ligne reste : un avis publié puis retiré ne doit pas se « réécrire » sous le
  même identifiant.

### 6.4 L'IA

```js
// backend/services/stages/idees.js
if (!estConfigure()) throw new ErreurMetier("Les idées par IA ne sont pas configurées sur ce serveur", 503);
await genererJson({
    systeme: PROMPT,              // aucune école, aucun pays, aucune personne
    utilisateur: `Filière : ${filiere.code_filiere} · Niveau : ${niveau ?? "non précisé"} · ` +
                 `Centres d'intérêt : ${centresInteret ?? "aucun"}`,
    temperature: 0.8,
    maxJetons: 1_200,
});
```

- **Ce qui part** : le code et le nom de la filière, le niveau, le texte des centres d'intérêt (500
  caractères au plus, saisis par l'étudiant). **Rien d'autre** : ni nom, ni adresse, ni identifiant, ni
  nom d'école. Le test d'intégration le prouve en capturant ce que reçoit le faux client (§ 9).
- **Ce qui revient** : un JSON `{ idees: [{ titre, description, semaines, difficulte }] }`, au plus
  trois entrées, chacune validée (bornes de § 6.1) ; celles qui ne passent pas sont écartées, pas
  devinées. Zéro idée reçue = 502 avec un message clair, et `motif_echec` renseigné.
- **Ce qui est gardé** : les idées reçues sont écrites en `IdeeProjet` avec `origine = "ia"` et sont
  visibles de l'école, comme celles des étudiants : une idée utile ne reste pas dans un téléphone.
- **Le débit** : trois générations par étudiant et par jour, comptées sur `DemandeIdeeProjet` (index
  sur `id_user_demandeur` et `demandee_le`) ; au-delà, 429 avec le nombre d'heures restantes. C'est la
  protection de la clé de l'exploitant, et la réponse de `GET /credits`.
- **Sans réglage** : `estConfigure()` faux, 503, **aucun envoi**. Le bouton de l'écran l'affiche avant
  le clic.

### 6.5 La photo

- Reçue en corps brut ou en base64 dans le JSON ? **Corps brut**, un envoi séparé
  (`PUT /api/avis-stage/:id/photo`), comme les pièces jointes d'annonces : le JSON reste du JSON, et
  le limiteur de taille est propre au fichier.
- Vérifiée par `verifierFichier` de `utils/fichiers.js` avec les types `image/png`, `image/jpeg`,
  `image/webp`, **2 Mo** (la limite du téléphone, `PHOTO_MAX_OCTETS`), signature du contenu comprise.
- Déposée par `deposerObjet("bibliotheque", uuid, { contenu, type_mime, empreinte })` : la clé est
  `ecoles/<école>/bibliotheque/<uuid>`, construite par BIB-05 depuis le contexte. `empreinte` est le
  SHA-256 du contenu, calculé par le service (quatre lignes), comme BIB-05 le fait.
- Servie par `lienSigne(cle, { nom, type_mime })` : **5 minutes**, jamais d'adresse publique. BIB-05
  pose `Content-Disposition: attachment` ; un navigateur l'ignore pour une balise `img`, mais un
  accès direct télécharge l'image. Si le chef veut une route qui sert l'image en ligne, il faut un
  `lireObjet` dans BIB-05 : hors de ce lot, et à demander par le coordinateur.
- Un avis sans photo est complet : le champ est facultatif, et `has_photo` le dit à l'affichage.
- Suppression d'un avis : hors de ce lot (le retrait ne supprime rien). La photo d'un avis retiré
  n'est plus signée, donc plus lisible.

### 6.6 Les écrans

| Écran | Fichier | Contenu |
|---|---|---|
| Avis de stage | `frontend/src/pages/avis-stage/AvisStage.jsx` | liste paginée, carte dépliée, formulaire de dépôt dans un panneau, bouton de retrait sur son propre avis |
| Idées de projet | `frontend/src/pages/avis-stage/IdeesProjet.jsx` | liste paginée avec recherche, dépôt d'une idée, bouton « trois idées par l'IA » avec le reste du quota |
| Textes | `frontend/src/i18n/avisStage.fr.js`, `.en.js`, `.ar.js` | tout le texte, y compris les messages du serveur |
| Entrée | `navigation.jsx` (ajout), `App.jsx` (deux routes) | espace Carrière, à côté des offres de STA-01 |

La charte vient de `components` existants ; aucune couleur en dur. `services/api.js` reçoit les
appels (ajouts seulement).

## 7. Fichiers créés ou modifiés

| Fichier | État | Contenu |
|---|---|---|
| `backend/migrations/0101-avis-idees.js` | créé | les trois tables, index compris (numéro **à réserver**) |
| `backend/models/stages.js` | créé | `AvisStage`, `IdeeProjet`, `DemandeIdeeProjet`, `relierStages(...)` ; les modèles ne vont pas dans `definitions.js`, qui fait 727 lignes (règle de BIB-05) |
| `backend/models/definitions.js`, `models/index.js` | ajouts | un import, un appel, trois relations, trois résolveurs |
| `backend/services/stages/avis.js` | créé | dépôt, liste, détail, retrait, consentement |
| `backend/services/stages/idees.js` | créé | dépôt, liste, recherche, appel d'IA, quota |
| `backend/services/stages/photos.js` | créé | vérification, dépôt, lien signé |
| `backend/routes/avisStageRoutes.js`, `routes/ideeProjetRoutes.js` | créés | les routes de § 6.2, corps brut pour la photo |
| `backend/app.js` | ajouts | deux imports, deux montages |
| `shared/avisStage.js` | créé | bornes et `verifierAvis`, partagés serveur, site et mobile, comme `shared/offresStage.js` pour STA-01 |
| `frontend/src/pages/avis-stage/*` | créés | les deux écrans, leurs cartes, le formulaire |
| `frontend/src/i18n/avisStage.{fr,en,ar}.js` | créés | trois langues |
| `frontend/src/App.jsx`, `navigation.jsx`, `services/api.js` | ajouts | deux routes, une entrée, les appels |
| `backend/tests/utils/avisStage.test.js` | créé | la vérification partagée |
| `backend/tests/integration/avisStage.test.js`, `ideesProjet.test.js` | créés | § 9 |
| `docs/envois-sortants.md` | modifié | la ligne « Idées de projet par l'IA » (§ 8) |
| `docs/conception/stages/sta-03-avis-idees.md` | créé | ce plan |

Aucun autre fichier. En particulier : **rien** dans `backend/services/bibliotheque/` (lu seulement),
rien dans `backend/services/ia/` (appelé seulement), rien dans `mobile/src/` avant BIB-10.

## 8. Données, migration, envois sortants

- **Une** migration, trois tables, aucune modification d'une table existante ; retour arrière par
  `drop` des trois tables, qui ne sont référencées par rien d'autre.
- **Envois sortants (EP-13)** : un seul envoi nouveau, l'appel à l'IA des idées. `docs/envois-sortants.md`
  reçoit une sous-section « Idées de projet proposées par l'IA », sur le modèle des questions de quiz :

  | | |
  |---|---|
  | Déclenché par | un étudiant qui demande trois idées de projet |
  | Actif | seulement si `IA_CLE`, `IA_MODELE` et `IA_URL` sont réglés ; sinon 503 et rien ne part |
  | Destinataire | `IA_URL` (ou `api.anthropic.com` si `IA_FOURNISSEUR=anthropic`) |
  | Données | code et nom de la filière, niveau, centres d'intérêt saisis par l'étudiant ; **aucune donnée identifiante** |
  | Ne part pas | nom, adresse, identifiant, nom d'école, note, avis |
  | Raison | proposer trois idées, que l'étudiant et l'école peuvent réutiliser |
  | Pour l'éteindre | laisser `IA_CLE` vide |
  | Code | `backend/services/ia/client.js`, `backend/services/stages/idees.js` |

  Le résumé des envois au démarrage (`services/envois/resumeEnvois.js`) ne change pas : c'est le même
  canal d'IA, déjà annoncé. À vérifier à l'écriture du code, et à corriger dans la même PR si besoin.

## 9. Sécurité, isolation, exigences produit

- **Droits** : session obligatoire. Publier un avis ou une idée : tout compte de l'école. Retirer :
  l'auteur, ou l'administration. Demander des idées à l'IA : les étudiants et le personnel, dans la
  limite du quota ; un compte qui n'est pas de l'école n'existe pas ici (base par école).
- **404 hors de l'école (PLA-04)** : un avis d'une autre école est introuvable, une photo d'une autre
  école aussi (`estDeLEcole` de BIB-05 lève 404 sur la clé). Test à deux écoles, avec le motif de
  `bibliothequeDeuxEcoles.test.js`.
- **Consentement** : posé par le serveur, daté, non modifiable ; sans lui, aucune publication. C'est
  la seule condition d'existence d'un avis.
- **Données d'élèves** : un avis contient un texte libre écrit par un étudiant. Rien n'en sort
  (EP-13), rien n'est envoyé à l'IA, et l'affichage est anonyme par défaut. La note et le texte sont
  rendus en texte brut, jamais interprétés en HTML.
- **Photo** : type et signature vérifiés, 2 Mo, clé construite par le serveur, lien de 5 minutes.
- **EP-5** : aucun nom d'école dans le code, le prompt ou les clés. Le préfixe de stockage vient du
  contexte.
- **EP-16** : tout texte passe par `i18n`, messages du serveur compris (ils sont traduits côté écran).

## 10. Tests

| Cas | Ce qui est prouvé |
|---|---|
| Vérification partagée (`tests/utils`) | note hors 1 à 5, description trop courte, année dans le futur, nom de champ inconnu |
| Publication | un avis avec `consent: true` : 201, `consentement_le` posé par le serveur, visible dans la liste ; sans consentement : 400 et aucune ligne |
| Retrait | l'auteur retire : absent de la liste, 404 par identifiant, la photo n'est plus signée ; un autre étudiant ne peut pas retirer (404) ; l'administration peut |
| Second dépôt | le même auteur republie : l'avis est modifié, pas dupliqué |
| **Deux écoles** | un avis de A n'apparaît pas dans la liste de B ; `GET /photo` de A depuis B : 404 |
| Photo | un JPEG à la bonne signature : déposé sous `ecoles/<A>/bibliotheque/`, lien signé rendu ; un `.pdf` déguisé en `.jpg` : 415 ; 3 Mo : 413 |
| **IA, rien d'identifiant** | avec `definirClientIa`, le faux client capture sa charge : la filière et le niveau y sont, **le nom, l'adresse, l'identifiant de l'étudiant et le nom de l'école n'y sont pas** |
| IA, sortie | trois idées valides écrites avec `origine = "ia"` ; une idée hors bornes écartée ; zéro idée reçue : 502 et `motif_echec` |
| IA, sans réglage | `IA_CLE` vide : 503, aucune demande écrite, **aucun appel réseau** |
| Quota | quatrième demande du même jour : 429 ; `GET /credits` dit 0 |
| Droits | sans session : 401 sur les deux routers |

Aucun test existant n'est modifié. Les tests d'intégration suivent `offresStage.test.js` et
`bibliothequeDeuxEcoles.test.js`.

## 11. Étapes de livraison

1. **Ce plan**, commité seul, au chef ; les cinq questions de § 5 avec lui.
2. Après sa validation : numéro de migration réservé auprès du coordinateur, puis la migration et les
   modèles, avec `shared/avisStage.js` et ses tests.
3. `services/stages/avis.js` et `photos.js`, route, puis les tests d'avis et de photo (deux écoles).
4. `services/stages/idees.js` avec l'IA et le quota, route, tests, `docs/envois-sortants.md`.
5. Les deux écrans et les trois dictionnaires ; la CI doit rester verte.
6. La ligne STA-03 du module STA et la fiche de session dans la même PR ; **PR après la fusion de
   #230**, avec `main` recoupée dessus.
7. Après BIB-10 seulement : la part mobile (les cartes existantes, l'appel vers Planner).

## 12. Risques et retour arrière

| Risque | Réponse |
|---|---|
| Un avis blessant ou diffamatoire | retrait par l'auteur **et** par l'administration ; anonymat par défaut, jamais le nom complet |
| L'IA reçoit une donnée d'identité par inadvertance | le test capture la charge exacte (§ 10) ; le prompt est une constante du code, relue en PR |
| Coût de l'IA | quota de trois par jour et par étudiant, 503 sans réglage, `IA_CLE` vide pour tout couper |
| Photo lourde ou piégée | signature vérifiée, 2 Mo, clé du serveur, lien court |
| Deux avis pour un auteur | la règle est dans le service (§ 6.3), avec un test |
| Le mobile casse avant BIB-10 | le mobile n'est pas touché : il continue de lire StudyLib jusqu'à BIB-10 |
| #230 pas encore fusionnée | le plan ne dépend pas du code de STA-01 : seule la PR attend, `main` recoupée dessus |

Retour arrière : deux routers, deux services, un dossier d'écrans, une migration de trois tables. Rien
d'existant n'est modifié, donc `drop` des trois tables suffit.

## 13. Hors périmètre

- La part mobile (après BIB-10) et la reprise des avis de l'école pilote (BIB-08, lancée par le chef).
- La suppression définitive d'un avis et de sa photo ; la purge des demandes d'IA.
- Un fil de commentaires, des « j'aime », une note sur les idées, un partage public d'un avis.
- Un prompt d'IA réglable par école, plusieurs fournisseurs par nature, la génération d'images.
- Les conventions de stage et le tuteur (STA-02, reportée).
