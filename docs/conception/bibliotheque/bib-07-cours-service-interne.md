# BIB-07a · Supports de cours sur le service interne de la Bibliothèque

| | |
|---|---|
| Module | [BIB](../../plan/modules/BIB-bibliotheque.md) · lot B5, voie B autorisée le 21 novembre |
| Branche | `feat/bib-07-cours-interne` |
| Rédigé par | Codex, le 2026-12-11, depuis `origin/main` (`b0bf708a`) |
| **Validé** | Claude20022002, 11 déc., questions 1, 5, 6 et 7 comme proposé |

## 1. Objet et critère de « terminé »

Sur une installation neuve, sans StudyLib ni historique de supports, un enseignant autorisé dépose un fichier et un étudiant de sa classe l’ouvre. Le cours peut rechercher un document publié de la Bibliothèque, l’épingler, publier un support et le retirer selon les droits applicables. Le parcours utilise le stockage de la Bibliothèque sous le préfixe de l’école. La recette vérifie les deux routes de dépôt, les clients livrés, les droits de classe et l’isolation entre deux écoles. En mode natif, le cours n’appelle pas StudyLib, y compris pour connaître le poids du fichier.

## 2. Ce qui existe

| Référence | Comportement constaté |
|---|---|
| [`espaceCoursRoutes.js:46 et :80`](../../../backend/routes/espaceCoursRoutes.js#L46) | Les deux dépôts authentifiés et limités en débit transmettent le multipart. Les routes d’ouverture rendent `{ url }`, en GET et en POST avec suivi. |
| [`supports.js:29–85 et :112–151`](../../../backend/services/cours/supports.js#L29) et [`studylib.js`](../../../backend/services/cours/studylib.js) | Le premier vérifie la classe, crée la référence et journalise des actions. Le second transmet le dépôt, gère les jetons et appelle StudyLib pour les opérations sur les documents. |
| [`droits.js:26–44`](../../../backend/services/cours/droits.js#L26) et [`ouverture.js`](../../../backend/services/cours/ouverture.js) | L’administration et les enseignants habilités gèrent la classe. Un étudiant du groupe ou d’un sous-groupe lit les supports dont la section et le support sont ouverts. L’écriture sur le support vérifie aussi son auteur. |
| [`SupportCours.js:12–22`](../../../backend/models/SupportCours.js#L12) et [`bibliotheque.js:18–40`](../../../backend/models/bibliotheque.js#L18) | La référence du support est un UUID dans `id_document CHAR(36)`. Dans `DocumentsBibliotheque`, son équivalent est `uid`. La colonne `id_document` de cette dernière table est un entier interne. `portee` distingue classe et école. `origine` identifie une reprise de façon unique. |
| [`documents.js:30–66`](../../../backend/services/bibliotheque/documents.js#L30), [`visibilite.js:27–38`](../../../backend/services/bibliotheque/visibilite.js#L27) et [`stockage.js:55–101`](../../../backend/services/bibliotheque/stockage.js#L55) | Le service interne enregistre le document et trouve son UUID. L’API de la Bibliothèque exclut les documents de classe. Le stockage choisit l’école du contexte, contrôle le préfixe et signe le GET pour cinq minutes. |
| [`depotFichier.js`](../../../backend/utils/depotFichier.js), [`fichiers.js`](../../../backend/services/bibliotheque/fichiers.js) et [`bibliothequeRoutes.js:70`](../../../backend/routes/bibliothequeRoutes.js#L70) | S6 borne la lecture avec `lireDepot`. Le validateur de documents appelle `verifierFichier` pour contrôler le type, les octets et le plafond. La route Bibliothèque lit un fichier brut. |
| [`frontend/src/services/espaceCours.js:49–75`](../../../frontend/src/services/espaceCours.js#L49) | Le web dépose via XHR avec `title` et `file` en `multipart/form-data`, un cookie et le jeton CSRF. Il affiche la progression et renouvelle une fois la session après 401. |
| [`mobile/src/api/donnees.js:98`](../../../mobile/src/api/donnees.js#L98), [`client.js:83–86`](../../../mobile/src/api/client.js#L83) et [`documents/fichiers.js`](../../../mobile/src/documents/fichiers.js) | Le client mobile sait envoyer un `FormData` en général. L’écran de cours livré aux étudiants lit les sections et obtient `{ url }` par `/ouvrir`. La recherche dans `mobile/src` ne trouve aucun appel de dépôt de support. Le téléchargement sait reprendre par `Range`. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel contrat de dépôt doit couvrir la recette web et mobile ? | Garder les deux routes multipart, les champs `title` et `file`, le statut 201 et la forme actuelle du support. Couvrir le web en dépôt, le client mobile livré en liste et ouverture, et le multipart authentifié par Bearer au niveau API. Signaler au coordinateur tout client distribué qui emploie un autre contrat. | Retenue le 11 déc. Les deux routes et leurs réponses sont conservées. Recette du dépôt web, de la lecture mobile et du multipart Bearer. | Levé |
| 5 | Quand activer le chemin natif et que fait la désactivation de la Bibliothèque pour l’espace de cours ? | Activer le chemin natif par un réglage explicite d’installation après la vérification du § 6. Une fois ce mode activé, les fichiers de portée `classe` restent déposables et lisibles aux ayants droit si le stockage objet est configuré. La recherche, l’épinglage et la publication vers la Bibliothèque suivent l’activation de l’école. Les épingles existantes restent lisibles par la classe si le document est encore publié. | Retenue le 11 déc. Activation par installation. StudyLib reste le chemin par défaut là où des supports StudyLib existent. Le dépôt et l’ouverture de portée classe restent possibles avec le stockage configuré quand la Bibliothèque de l’école est éteinte. | Levé |
| 6 | Peut-on supprimer de la Bibliothèque un fichier encore épinglé ? | Répondre 409 au propriétaire ou à l’administration tant qu’un support le référence. L’auteur du support ou l’administration peut détacher le support via le parcours de cours. La Bibliothèque peut ensuite retirer le fichier selon ses droits habituels. | Retenue le 11 déc. Réponse 409 tant que le fichier est épinglé. Le détachement passe par les droits de la classe. | Levé |
| 7 | Quel niveau de reprise apporter au navigateur ? | Vérifier d’abord la reprise avec le gestionnaire de téléchargement du navigateur sur MinIO. Si sa reprise échoue après expiration du lien, faire valider le renouvellement de l’URL côté web et son périmètre avant de déclarer N3 satisfait. L’application mobile réutilise le renouvellement et les plages déjà présents. | Retenue le 11 déc. Essai sur MinIO avant de déclarer N3 satisfait. Si l’expiration empêche la reprise, soumettre le renouvellement côté web avant de le coder. | Recette N3 |
| 8 | Faut-il borner les dépôts natifs simultanés ? Chaque envoi garde jusqu'à 21 Mo pendant le transfert, puis le décodage ajoute environ 67 Mo. La limite de 30 par heure et par compte ne borne pas la simultanéité. | Borner les dépôts natifs en cours pour tout le serveur, avec 429 au-delà, avant d'activer le chemin natif. | Retenue le 12 déc. : **2 dépôts natifs en cours au plus** pour tout le serveur, 429 au-delà. | Activation |

### Avenant de la question 8 : borne des dépôts natifs en cours

**Visé par le coordinateur le 12 déc.** Il précise la décision du chef du même jour : au plus 2 dépôts natifs en cours, 429 au-delà.

- **Où et quand.** La borne est tenue dans `backend/services/cours/depotSupport.js`. La place se prend dans `preparerDepot`, après le droit, la longueur et la forme du corps, et avant la lecture du corps (`lireCorpsNatif`). Elle se rend une seule fois : à la fin de la réponse ou à la coupure du client (événements `finish` et `close` de la réponse). Elle se rend aussi si une erreur survient entre la prise de la place et la réponse, y compris une erreur passée par `next(err)`.
- **Chemin natif seulement** (`stockageNatif()`). Le chemin historique, par StudyLib, ne prend aucune place et ne reçoit jamais ce 429.
1. **Réponse.** 429 au format commun : `{ message: "Trop de dépôts en cours sur le serveur : réessayez dans une minute.", code: "DEPOTS_EN_COURS" }`. Rien ne change sur le site, qui affiche déjà le message du serveur.
2. **Sans `Retry-After`**, car le moment où une place se libère n'est pas connu.
3. **Compteur en mémoire du processus**, sans migration. La borne vaut pour une instance du serveur, ce que disent le contrat et `DEPLOIEMENT.md`. Avec deux instances, il faudrait revoir ce point.
4. **Le limiteur des 30 dépôts par heure reste devant**, contre l'abus. Un 429 « serveur occupé » compte donc dans les 30. Le contrat le dit.
5. **Une constante, 2**, sans variable d'environnement.

**Tests**, dans `espaceCoursNatif.test.js`, à prouver mordants en retirant la borne :

- un troisième dépôt pendant que deux corps sont en cours de lecture reçoit 429, sans rien écrire ;
- la place se rend après un succès, un refus 400, un refus 413, une coupure du client et une erreur passée par `next(err)` ;
- en chemin historique, aucun 429 de cette borne.

## 4. Solution

### Choisir le service de stockage du cours

Le réglage d’installation choisit un seul chemin pour toutes les opérations du cours, y compris le calcul du poids dans `poidsSupport.js`. Le chemin natif résout les documents dans la base de l’école et appelle uniquement la Bibliothèque interne. Une référence native absente est traitée comme indisponible, sans appel de secours à StudyLib. Le service historique reste disponible pour les installations en attente de BIB-07b.

### Déposer et ouvrir un fichier

1. Après authentification, limite de débit et résolution de l’école, vérifier le droit de gestion et la cible avant de lire le corps. Le cours vient de la classe ou de la section. Créer « Général » au moment d’enregistrer un dépôt réussi si la classe n’en a pas.
2. Utiliser `lireDepot` pour borner le corps multipart à 21 Mio, enveloppe comprise, comme le relais existant. Un adaptateur du cours lit un seul champ `title` et un seul `file` avec le lecteur multipart de Node, après cette borne. Vérifier la longueur annoncée et la limite réellement lue. Refuser les corps malformés, champs dupliqués et encodages compressés. Confirmer les statuts d’erreur dans le contrat avant de coder. Le fichier est validé par `verifierDocument`, qui délègue à `verifierFichier` et applique le plafond de 20 Mio et les formats PDF, Word ou PowerPoint.
3. Enregistrer un document natif de type `cours`, `portee = classe`, avec le cours issu de la cible et la taille vérifiée. Utiliser `services/bibliotheque/documents.js` et son domaine S3 `bibliotheque`, sous `ecoles/<école>/bibliotheque/<uid>`. Créer le document et le `SupportCours` dans une même transaction SQL après l’écriture S3. En cas d’échec SQL, compenser avec la suppression de l’objet créé par ce dépôt. Si la compensation échoue, consigner la clé pour une reprise par l’exploitant. Tester la concurrence sur « Général » et le coût mémoire du décodage avant la recette.
4. Pour l’ouverture, charger le support dans la base de l’école et appliquer `classeAutorisee` puis les règles d’ouverture du support et de la section. Résoudre son UUID dans la même base. Pour un document de portée `classe`, vérifier que le cours enregistré correspond à celui du support. Pour un document épinglé de portée `ecole`, exiger `publie`. Signer seulement ensuite avec `lienSigne` et rendre `{ url }` avec `Cache-Control: no-store`. La taille vient du fichier enregistré. Le suivi de l’ouverture reste associé au support et au POST.

```mermaid
sequenceDiagram
    participant Client
    participant Cours as Service de cours
    participant Base as Base de l’école
    participant MinIO
    Client->>Cours: Déposer dans une classe ou section
    Cours->>Base: Résoudre la cible et vérifier les droits
    Cours->>Cours: Lire le multipart borné et vérifier le fichier
    Cours->>MinIO: Écrire sous le préfixe de l’école
    Cours->>Base: Créer le document et son support dans une transaction
    Cours-->>Client: 201 et support
    Client->>Cours: Ouvrir le support
    Cours->>Base: Vérifier la classe, l’ouverture et l’UUID
    Cours-->>Client: URL GET signée pour une clé
    Client->>MinIO: Lire le fichier, éventuellement par plages
```

### Rechercher, épingler, publier et retirer

La recherche du cours réutilise les filtres de la Bibliothèque. Elle renvoie au maximum 20 documents publiés de l’école pour une recherche de 2 à 80 caractères. Sa vue conserve les champs attendus par le web, avec `id` égal à `uid`. À l’épinglage, revalider la portée et le statut du document dans la base de l’école après avoir vérifié la gestion de la classe. Le support et le document partagent le même fichier, même si l’épingle cite un autre cours de l’école.

La publication d’un dépôt privé passe par `supportModifiable` et rend le document publiable à l’école selon le visa de la question 5. Elle change la portée du document et marque les supports qui le référencent dans une transaction. Le retrait d’une épingle retire la référence. Le dernier retrait d’un support privé peut supprimer son fichier. Sérialiser l’épinglage, la publication et le retrait sur la ligne du document dans la base de l’école. Vérifier dans la même transaction les références résiduelles avant d’autoriser la suppression, y compris depuis l’API Bibliothèque selon la question 6.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/routes/espaceCoursRoutes.js` | Modifié | Deux dépôts, paramètres de cible et ouverture | < 200 lignes |
| `backend/services/cours/supports.js`, `poidsSupport.js`, `depotSupport.js`, `documentsCours.js` | Modifiés et créations proposées | Choix du service, cycle des supports, poids, multipart et appels natifs | < 300 lignes chacun |
| `backend/services/cours/studylib.js` | Conservé pour le chemin historique | Relais du cours jusqu’à BIB-07b pour les installations concernées | — |
| `backend/services/bibliotheque/documents.js`, `consultation.js` | Modifiés | Transaction du dépôt et garde au retrait | < 300 lignes chacun |
| Tests d’intégration `espaceCours*` et faux S3 de Bibliothèque | Modifiés ou complétés | Contrat, erreurs, modes de stockage, droits, deux écoles et téléchargement | < 300 lignes chacun |
| `docs/api/espace-cours.md` | Contrat à écrire | Entrées et réponses des clients, erreurs et cycle du document | Une page |

Toute modification web nécessaire à la question 7 sera nommée après validation de son périmètre.

## 6. Données et migration

COU reste propriétaire de `SectionsCours` et `SupportsCours`. BIB reste propriétaire de `DocumentsBibliotheque` et des objets S3. BIB-07a utilise le schéma existant et écrit les nouveaux supports avec l’UUID du document natif. Le lot ne reprend aucune donnée, ne modifie aucun support historique et ne demande aucune migration SQL.

Le mode historique est la valeur par défaut. Le chef active explicitement le mode natif sur une installation neuve après avoir vérifié l’absence de supports StudyLib dans toutes les écoles de l’installation, y compris dans les sections masquées et les années archivées, avant le premier dépôt natif. Une installation qui contient des supports StudyLib garde le chemin historique pour les dépôts, les lectures et les autres opérations jusqu’à BIB-07b. Si StudyLib y est déjà arrêté, le lot ne le redéploie pas et ne change pas le comportement historique en cas d’indisponibilité. Le réglage de stockage des cours est distinct de l’interrupteur de la Bibliothèque de chaque école.

## 7. Sécurité, isolation et exigences produit

- La base et le préfixe viennent du contexte d’établissement (D-01). `SupportCours`, sa section et le document sont lus dans cette base, même si des numéros de support ou des UUID coïncident entre deux écoles. Une tentative hors classe ou hors école produit 404 avant toute signature. Les autorités de gestion sont celles de `droits.js`, et l’écriture du support exige son auteur ou l’administration après contrôle de la classe.
- En mode natif, le cours ne demande ni jeton ni fichier à StudyLib (canaux I-4 et I-5 de [l’audit](../plateforme/18-audit-isolation.md)). Le fichier vient du seau privé sous le préfixe de l’école. L’URL signée donne accès à ce fichier pour sa durée de vie. Les journaux gardent l’événement métier et ses identifiants, sans URL signée ni octets du fichier.
- EP-4 et EP-15 guident les refus exploitables par les clients et l’authentification systématique. EP-18 et EP-19 couvrent poids et réseau. Le contrat garde le lien court et le champ `taille` exact avant toute ouverture.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R10 et N3 | [Registre des études](../../etude-marche/14-reprendre-et-depasser.md) | Appliquées | Le poids est connu avant d’ouvrir. La vérification couvre les plages et le renouvellement après expiration, avec mesure en connexion lente. |
| M2 et M4 | Même registre | Appliquées | Messages de dépôt reliés à la règle refusée. Tests pour chaque route authentifiée et absence de signature après refus. |
| N1 | Même registre | Appliquée si le web change | Mesurer le premier chargement si la question 7 entraîne un changement de client web. Mesurer l’écran de cours sur le profil EP-18. |

Cette fonction sert d’abord les étudiants et enseignants du supérieur. Les rattachements et les dates proviennent de l’école, avec la même logique pour un autre public.

## 7 ter. EP-18, tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un élève sans appareil** | L’enseignant peut télécharger le support sur l’appareil de l’école et le remettre imprimé. | Ouvrir et imprimer un PDF en session enseignant, puis vérifier qu’il est complet. |
| **B. Connexion lente ou coupée** | Le poids s’affiche dans le cours avant téléchargement. Le mobile lit sa copie locale si elle est déjà téléchargée et reprend ses octets au retour du réseau. Pour un fichier à découvrir pendant la coupure, utiliser la copie distribuée ou attendre la reconnexion. Le dépôt web indique l’interruption et permet de relancer l’envoi. | Sous 400 kbit/s et 400 ms, relever les octets de l’écran hors fichier. Couper un transfert, expirer le lien et vérifier le résultat contre la source. Vérifier la reprise navigateur prévue à la question 7. |
| **C1. Ordinateur et projecteur, C2. Salle sans équipement** | L’enseignant projette un support ouvert sur l’appareil de l’école ou distribue une impression préparée avant le cours. | Parcours d’ouverture d’un PDF d’enseignant puis projection et impression depuis le fichier local. |

## 8. Tests

- Contrat des deux routes de dépôt avec le multipart XHR du web et une requête Bearer. Contrôler `201`, taille exacte et progression web. Tester corps absent ou tronqué, mauvaise enveloppe, doublon, taille excessive, MIME et octets incompatibles. Un échec de lecture ou de stockage ne crée ni support ni document.
- Droits pour enseignant de la classe, responsable habilité, administration, coenseignant, étudiant inscrit ou de sous-groupe et étudiant hors classe. Tester sections et supports masqués ou hors dates. Avec deux écoles, faire coïncider des identifiants numériques et éventuellement un UUID sur des fichiers différents. Vérifier les refus avant signature, les préfixes distincts et l’absence de lecture ou de mutation ailleurs.
- Déposer et ouvrir sans configuration StudyLib sur MinIO. Tester `classe` invisible dans la Bibliothèque, document publié épinglable, publication unique, retrait de l’épingle avec fichier conservé, retrait final privé et concurrence entre épinglage et suppression. Simuler une erreur SQL après dépôt et un refus de S3. Vérifier la portée et le statut sur chaque entrée de partage.
- Recetter les deux modes. Sur une installation neuve sans configuration StudyLib, prouver que les opérations natives, poids compris, n’appellent pas le relais. En mode historique, vérifier avec un faux StudyLib qu’un support ancien en section masquée ou année archivée conserve sa référence et son chemin de lecture. Vérifier le réglage par défaut et l’absence de bascule de cette installation.
- Recette de téléchargement sur MinIO réel avec liens neufs et expirés, `Range`, taille et empreinte après reprise. Jouer le parcours web et mobile, puis les trois lots d’intégration du backend.

## 9. Étapes de livraison

1. Soumettre le plan de BIB-07a et les questions 1, 5, 6 et 7 au chef. Après son visa, écrire et tester le contrat des deux dépôts et de l’ouverture.
2. Mettre en place le choix de stockage et le parcours natif. Recetter le mode historique, les deux écoles, les droits de classe, le cycle des documents et la reprise de téléchargement.
3. Recetter l’installation neuve sans StudyLib. Le chef valide son activation avec les résultats de cette recette.

## 9 bis. Avenant de la question 7 : reprise du téléchargement sur le site

Proposé le 11 décembre, après la recette N3 sur MinIO. Le chef a répondu à la question 7 : le site redemande `/ouvrir` quand un téléchargement échoue, puis relance avec le lien neuf ; le lien reste à 5 minutes. **Visé par le coordinateur le 11 décembre**, avec quatre précisions. (1) Le visa est inscrit ici. (2) Nom du fichier : `Content-Disposition` n'est lisible derrière CORS que si MinIO l'expose ; MinIO l'expose (mesuré le 11 déc.). À défaut, le nom vient du titre du support et de l'extension de son type ; les deux cas sont testés. (3) L'adresse du `Blob` est libérée après l'enregistrement, avec un test. (4) Le chef accepte `OPTIONS` sur la seule règle de lecture de l'hôte des fichiers, dans `deploy/Caddyfile` et `deploy/vps/Caddyfile.vps`, dans un commit à part ; il l'applique au serveur au déploiement.

**Constat.** Le site passe aujourd'hui l'adresse au navigateur (`window.open`, [`useEspaceCours.js`](../../../frontend/src/hooks/useEspaceCours.js)). Le gestionnaire de téléchargement du navigateur reprend avec la même adresse, et MinIO répond 403 une fois le lien expiré. La page ne voit pas l'échec et ne peut pas redemander de lien. Pour suivre la réponse du chef, la page doit télécharger elle-même.

**Comportement.**

1. Un support de type lien s'ouvre comme aujourd'hui.
2. Pour un document, la page demande `GET /ouvrir`, puis lit le fichier par `fetch`. Après une coupure réseau ou un refus de MinIO (403), elle redemande `GET /ouvrir` et reprend avec `Range: bytes=<octets reçus>-`. Elle s'arrête après trois liens neufs, avec un message qui invite à réessayer.
3. Le total reçu doit égaler le total annoncé par `Content-Range` ou `Content-Length`, et le champ `taille` du support. Sinon, aucun fichier n'est enregistré.
4. Le fichier complet est enregistré sous son nom d'origine, lu dans `Content-Disposition`, par un lien de téléchargement local (`Blob`). La page garde le fichier en mémoire, 20 Mo au plus.
5. Repli : si le premier `fetch` échoue avant le premier octet (CORS fermé, ancien navigateur), la page passe l'adresse au navigateur comme aujourd'hui. Le comportement actuel reste donc le minimum garanti.
6. Le suivi des ouvertures (COU-05) ne change pas : le site emploie GET, comme aujourd'hui. Un lien renouvelé ne compte pas une ouverture de plus.

**Fichiers du site.**

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `frontend/src/services/telechargementSupport.js` | Créé | Téléchargement par plages, renouvellement du lien et contrôle de la taille, sans dépendance au navigateur hors `fetch` (testable) |
| `frontend/src/hooks/useEspaceCours.js` | Modifié | `ouvrir` : lien comme avant, document par le nouveau service, puis enregistrement ou repli |
| `frontend/src/i18n/fr.js`, `en.js` et les autres langues de `espaceCours` | Modifiés | Messages « téléchargement interrompu, réessayez » et « fichier incomplet » |

**Test.** `frontend/src/services/telechargementSupport.test.js` (`npm run test:unit`), avec un faux `fetch` et un faux `/ouvrir`. Il couvre :

- coupure après N octets, ancien lien en 403, lien neuf, puis fichier identique octet pour octet ;
- trois échecs, puis erreur et aucun fichier ;
- total différent de `taille`, puis erreur ;
- premier `fetch` refusé, puis repli sur l'adresse.

La recette sur MinIO réel rejoue la coupure et l'expiration depuis un navigateur.

**Préalable du serveur, à décider par le chef.** MinIO répond à la requête préalable CORS (`OPTIONS`, en-tête `Range`) et expose `Content-Range` (mesuré le 11 déc. : 204, puis 206). Mais l'hôte des fichiers, dans `deploy/Caddyfile` et `deploy/vps/Caddyfile.vps`, ne laisse passer que GET et HEAD : une requête `OPTIONS` y reçoit 405. Les navigateurs récents ne font pas de requête préalable pour une seule plage `bytes=N-`, les plus anciens si. Proposition : ajouter `OPTIONS` à la règle de lecture de l'hôte des fichiers, sans autre changement. Sans cet ajout, ces navigateurs passent par le repli du point 5.

**N1.** Mesurer le premier chargement du site avant et après, puisque le client web change.

## 9 ter. Avenant du 12 décembre : le repli rouvre un onglet

Proposé le 12 décembre, après l'échec du parcours `espaceCours` sur la PR #498 (run 48907819339). **Visé par le coordinateur le 12 décembre** (fonction S, sans migration ni enjeu de sécurité), avec trois précisions :

1. **Message de l'onglet bloqué.** Le lien signé ne vit que 5 minutes. Le message reste affiché sans fermeture automatique, 4 minutes au plus, et il se ferme au clavier. Il ne remet pas en service un lien expiré. Le lien « Ouvrir le document » a un nom lisible par le lecteur d'écran, avec le titre du support. Un test vérifie que le message porte l'adresse, `target="_blank"` et `rel="noopener"`.
2. Le parcours vérifie aussi que l'onglet ouvert n'a pas d'`opener` (`window.opener === null`).
3. **Accordé :** le parcours devient rejouable, dans un commit à part, dans `espaceCours.spec.cjs` seulement (retrait du support créé en fin de test, ou classe propre à l'essai). Aucun autre fichier.

Ensuite, le parcours `espaceCours` est joué en entier deux fois de suite, pour prouver qu'il est rejouable, ainsi que les tests unitaires du site.

**Constat.** Le point 5 du § 9 bis promet « comme aujourd'hui », mais le code ne le tient pas. Avant, la page ouvrait un onglet au clic, puis y chargeait le lien. Depuis `ff08521a`, le repli fait `window.location.assign(url)` dans l'onglet du cours. Un fichier servi « en ligne », comme celui de la fausse Bibliothèque, remplace alors la page, et l'étudiant quitte son cours. Le parcours attendait un onglet ; il a dépassé 180 s.

**Mesure sur la fausse Bibliothèque des parcours** (12 déc.). Le fichier « signé » répond 200 en `text/plain`, sans `Access-Control-Allow-Origin`, sans `Content-Length` ni `Content-Disposition`. Il ignore `Range` (200) et répond 200 à `OPTIONS`, sans en-tête CORS. Le navigateur refuse donc le `fetch` avant le premier octet, et la page passe par le repli.

**Décision proposée.**

1. **Le repli rouvre un onglet.** Après l'échec du premier `fetch`, la page fait comme le chemin des liens : `window.open('', '_blank')`, puis `opener = null`, puis l'adresse. Le navigateur autorise cette fenêtre tant que le clic est récent. Chromium et Firefox comptent 5 s ; le repli arrive vite, puisque le refus CORS précède le premier octet.
2. **Si le navigateur bloque la fenêtre** (`window.open` rend `null`, Safari en particulier), la page reste sur le cours. Un message affiche un lien « Ouvrir le document » (`target="_blank"`, `rel="noopener"`) : le clic sur ce lien est un nouveau geste, et le navigateur ne le bloque pas. La page ne fait plus jamais `window.location.assign` sur un document.
3. **Option écartée :** ouvrir un onglet vide au clic, puis le fermer si le téléchargement aboutit. Sur un téléphone, cet onglet prend l'écran pendant tout le téléchargement, jusqu'à 20 Mo sur une connexion lente, puis se ferme. Il clignote aussi à chaque téléchargement réussi, c'est-à-dire dans le cas normal.
4. **`fetch` reste sur les deux chemins.** En production, les liens de StudyLib (`MINIO_TEMPORARY_URL`) et ceux du chemin natif (`S3_ADRESSE_PUBLIQUE`) visent le même hôte des fichiers, `https://${FICHIERS_ADDRESS}`, devant le même MinIO. Ce MinIO règle CORS pour tout le serveur (`MINIO_API_CORS_ALLOW_ORIGIN`, toutes les origines par défaut), et `docker-compose.yml` ne change pas ce réglage. Les deux chemins ont donc les mêmes en-têtes, et la reprise sert aussi au chemin historique. Le site ne sait d'ailleurs pas quel chemin est actif : il faudrait changer la réponse de `/ouvrir`, alors que la question 1 la garde inchangée. Seule la fausse Bibliothèque, qui n'envoie pas d'en-tête CORS, mène au repli.

**Fichiers.**

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `frontend/src/services/telechargementSupport.js` | Modifié | `ouvrirDansOnglet(url, { ouvrir })` : ouvre l'onglet sans lien vers la page et rend `false` si le navigateur le bloque (testable sans navigateur) |
| `frontend/src/hooks/useEspaceCours.js` | Modifié | Le repli appelle `ouvrirDansOnglet`, puis le message avec lien si l'onglet est bloqué ; plus de `location.assign` pour un document |
| `frontend/src/i18n/fr.js`, `en.js` | Modifiés | « Votre navigateur a bloqué l'ouverture du document. » et « Ouvrir le document » |
| `frontend/src/services/telechargementSupport.test.js` | Modifié | Onglet ouvert, `opener` coupé et adresse posée ; onglet bloqué, `false` rendu, rien d'autre |
| `frontend/tests/parcours/espaceCours.spec.cjs` | Modifié | Garde l'attente de l'onglet, qui joue ici le repli (commentaire), et vérifie que la page de l'étudiant reste sur le cours |

Le chemin principal (téléchargement par `fetch`, reprise, nom du fichier) reste couvert par les tests unitaires du § 9 bis et par la recette dans Chromium du 11 décembre. Le parcours couvre le repli, qui est le cas de la fausse Bibliothèque.

**Hors périmètre, signalé.** Le parcours n'est pas rejouable : le premier essai laisse son support, et l'essai repris ne trouve plus « Aucun support dans cette classe ». Ce défaut vient de l'écriture du parcours, pas de BIB-07a.

**Vérification.** Tests unitaires du site, ESLint sur les fichiers touchés, puis le parcours `espaceCours` en entier en local, et toute la suite des parcours si le poste le permet.

## 10. Risques et retour arrière

Vérifier le réglage avant le premier dépôt natif. Tant qu’aucun support natif n’a été créé, le chef peut revenir au mode historique. Après des écritures natives, revenir au mode historique rendrait ces UUID illisibles. Le chef conserve alors les données Planner et MinIO et valide une procédure qui permet de relire les nouveaux supports avant de changer de mode ou de version.

## 11. Hors périmètre

La reprise des supports existants relève de BIB-07b avec BIB-08. Les écrans du catalogue web et mobile relèvent de BIB-09 et BIB-10. L’import de nouveaux dossiers relève de BIB-11.

## 12. BIB-07b, plus tard avec BIB-08

Cette section conserve les propositions de reprise pour leur instruction avec BIB-08. Elles restent à valider. Le chef lance la reprise et décide de la bascule école par école.

COU est propriétaire de `SectionsCours` et `SupportsCours`. BIB est propriétaire de `DocumentsBibliotheque` et des objets S3. Le schéma existant de `0087` sait conserver l’UUID source. La proposition est une reprise de données sans DDL. Aucun numéro de migration n’a été attribué.

1. Sur une copie autorisée, inventorier par école chaque support documentaire avec son identifiant, son UUID, sa section, son cours, sa portée attendue et son état. Identifier séparément liens et références nulles ou invalides. Comparer avec la base et le seau restaurés selon [l’étude StudyLib, § 3](etude-studylib-pile.md#3-la-reprise-des-données-de-lécole-pilote). Résoudre le compte par `users.planner_id` et le cours par la paire filière et module du référentiel de l’école. Utiliser les autres champs de source et le support pour lever un écart de portée. Un conflit fait partie du rapport et suspend la bascule.
2. Pour chaque UUID attendu, traiter une seule copie et poser `origine = studylib:<uuid>`. Un document déjà repris est réutilisé après concordance de l’origine, de l’UUID, de la portée, du cours et du fichier. Une autre ligne avec le même UUID ou une identité incertaine suspend la reprise. Copier les octets sous le préfixe de l’école, vérifier le SHA-256 sur l’objet cible, puis enregistrer les métadonnées, l’auteur rapproché et le statut source. Renseigner le poids et le MIME des supports depuis ce document vérifié. Conserver les identifiants des supports, des sections et des documents, leurs titres, leur ordre et leurs dates. Un nouveau passage reconnaît les mêmes objets et contrôle leur intégrité.
3. Le rapport de recette donne les totaux par école et portée, le nombre de supports par UUID, les empreintes vérifiées, les UUID copiés ou déjà présents, les anomalies et le total de références résolues. Une deuxième exécution démontre l’idempotence. La bascule d’une école avec historique exige zéro référence non résolue et la validation du chef. Utiliser le même registre et la même convention d’origine pour BIB-08. Le chef lance la reprise réelle à partir d’une sauvegarde et ouvre les écritures natives après contrôle.

| N° | Question reportée | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 2 | Quelle source fait foi pour les supports déjà présents ? | Le chef désigne la sauvegarde Planner et la paire base et seau StudyLib du même point de restauration. Réutiliser la reprise BIB-08 pour les documents référencés. Sur une école peuplée, le passage en lecture native dépend du rapport de cette reprise. | À valider | Oui, pour la reprise |
| 3 | Que faire d’un UUID ambigu, d’un fichier manquant ou altéré ou d’un document historique hors format ? | Bloquer la bascule de l’école et rendre un relevé nominatif hors du dépôt. Chercher la copie exacte et sa provenance avant une seconde vérification. Le chef tranche chaque exception de conservation, y compris une référence à une suppression historique. | À valider | Oui, si le contrôle en trouve |
| 4 | Faut-il ajouter une contrainte SQL sur la référence ? | Garder `SupportsCours.id_document` et le rattacher par convention à `DocumentsBibliotheque.uid`. Faire la reprise avec l’outil de BIB-08 et les garde-fous transactionnels du service. Si l’inventaire ou le visa impose une migration SQL, demander au coordinateur de réserver un numéro et soumettre le plan complété au chef. | À valider | Oui, avant tout changement de schéma |

## 13. Délai de lecture des dépôts natifs (proposition du 12 déc.)

### Durée à retenir

À 400 kbit/s (50 000 octets/s, profil lent EP-18), un fichier de 20 Mio met environ **419 s** à arriver. Le maximum de 21 Mio, enveloppe comprise, prend environ **440 s**. Un délai total de 120 s ne laisse passer que **6 Mo** (5,7 Mio) et demande **1,40 Mbit/s** pour 20 Mio. Un délai de 120 s **sans nouvel octet**, démarré dès la prise en charge de la lecture, protège les deux places contre les transferts à l'arrêt et laisse un transfert lent progresser. Sans plafond absolu, un flux qui progresse par à-coups peut occuper une place longtemps.

Proposition pour ce lot : **120 s sans progression**, avec la borne de durée HTTP existante. Le serveur démarre via `app.listen` sans régler `requestTimeout`. Node 22 mesuré localement donne **300 s** par défaut pour recevoir une requête complète. À 400 kbit/s, cela représente environ **15 Mo** avant prise en compte des intermédiaires. Un plafond applicatif de **600 s** permettrait de recevoir 21 Mio à ce débit si le serveur HTTP et le proxy le permettent. Le vérifier sur le trajet réel avant l'activation. L'extension de la durée HTTP relève d'une décision du chef et d'un périmètre distinct.

### Lecture et réponse

- La route garde l'ordre existant. `preparerDepot` vérifie le droit et les en-têtes, puis prend une place. Dans `lireCorpsNatif`, seul le chemin natif active l'option de délai de `lireDepot`. Armer le délai avant la lecture, le réarmer à chaque arrivée d'octets non vide, puis le neutraliser dès la fin de la lecture, une erreur ou la fermeture. Garder les contrôles de taille, de longueur et d'encodage de la lecture actuelle.
- À l'expiration, arrêter la lecture utile, écarter le corps partiel et bloquer tout passage au décodage. Envoyer **408** avec `{ message: "L’envoi du support s’est interrompu. Réessayez quand la connexion est stable.", code: "DELAI_LECTURE_DEPOT" }` et fermer la connexion HTTP après l'envoi de la réponse. Si le client est déjà parti, terminer le nettoyage. Le chemin de fin de lecture et celui d'expiration se neutralisent mutuellement, avec nettoyage du minuteur et des écouteurs dans les deux cas. Le retour d'une place reste géré par `prendrePlace` via `finish` et `close`, avec son garde existant contre le double retour.
- Le site affiche le champ `message` via le traitement XHR en place. Vérifier la réception effective du 408 avant fermeture, puis l'affichage dans la zone de dépôt à travers le proxy de recette. Inscrire le délai, la réponse et la borne HTTP dans le [contrat](../../api/espace-cours.md) et dans [DEPLOIEMENT.md](../../../DEPLOIEMENT.md) après validation.

### Tests prévus

1. Sur un serveur HTTP local de test avec un délai injecté et court, envoyer le début d'un multipart puis s'arrêter. Recevoir le 408 et le code JSON, constater la fermeture, l'absence de document et la place rendue. Réussir un dépôt derrière et vérifier que le compteur revient à zéro. Avec le délai retiré, l'attente bornée du test échoue.
2. Terminer normalement un dépôt qui dépasse la durée d'inactivité en temps total, avec des morceaux qui arrivent avant chaque échéance. Attendre 201 et vérifier le contenu du fichier. Simuler aussi une coupure du client avant l'échéance et vérifier le retour unique de la place et l'absence d'écriture.
3. Rejouer les contrôles existants de taille, d'encodage et de concurrence. Vérifier un dépôt StudyLib et un appel à `lireDepot` sans l'option, avec les résultats habituels.

| N° | Question au chef | Proposition |
|---|---|---|
| 1 | Quel délai et quel message valider pour la lecture native ? | 120 s depuis le dernier octet reçu, réponse 408 et message ci-dessus. |
| 2 | Le fichier maximal doit-il passer à 400 kbit/s dès l'activation ? | Si oui, autoriser l'étude du chemin HTTP complet et viser un plafond total de 600 s pour la lecture native. D'ici là, conserver la limite HTTP existante et garder le chemin natif éteint. |
