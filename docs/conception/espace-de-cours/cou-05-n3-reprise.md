# COU-05-N3 · Reprise des téléchargements des supports — conception

<!-- Plan court du correctif préalable à l'activation de COU-05. Aucun code avant la ligne « Validé ». -->

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · chantier COU, indiqué ouvert dans les fiches du 5 déc. ; `suivi.md` de cette branche ne le liste pas encore et laisse COU-05 « à faire » |
| Branche | `fix/cou-05-n3-reprise` |
| Rédigé par | agent de Cursor, le 2026-12-05 |
| **Validé** | **Le 5 déc. 2026, vers 23 h** : questions 3 et 6 **par le chef** (outil de questions, propositions retenues) ; questions 1, 2, 4, 5 et 7 et le reste du plan **par le coordinateur** (S, sans migration ni route nouvelle), sous la condition du § 4 bis |

Plan parent visé : [COU-05 · « Vu »](cou-05-vu.md), réponse 11 du chef le 5 décembre. Constat de Codex : [fiche du 5 décembre](../../sessions/2026-12-05-feat-cou-05-vu-2.md).

## 1. Objet et critère de « terminé »

N3 (décision du chef du 21 novembre) : le poids est affiché avant le téléchargement, et le téléchargement reprend après une coupure. Ce lot est le prérequis S demandé par la réponse 11, avant l'activation du « Vu ».

À la fin de ce correctif, pour un support déposé et pour un support épinglé :

- l'application garde le morceau déjà reçu à part de la copie lisible ;
- après une coupure, elle redemande une adresse par la route d'ouverture déjà en place ;
- elle ajoute ce morceau à la suite seulement si la réponse est `206` et que `Content-Range` commence à l'octet gardé, et seulement si la version connue du fichier est la même ;
- sinon elle efface le morceau et réécrit le fichier depuis zéro, sans jamais coller deux morceaux ;
- elle ne propose la lecture que si la taille finale correspond à la taille annoncée quand on la connaît, et au total de `Content-Range` quand il est numérique ;
- le site ne fabrique pas son propre téléchargement : le navigateur garde la main, et une adresse expirée fait repartir du début au clic suivant.

Ce document ne fait pas ce travail. Il le décrit. Le code attend la validation.

## 2. Ce qui existe

Le dépôt de cette branche est `expo` 57.0.27 et `expo-file-system` 57.0.7 (`mobile/package-lock.json`). Le paquet n'est pas installé dans ce dossier. Son code a été lu sur une copie déjà installée, dont `package.json` porte la version 57.0.7.

| | |
|---|---|
| Mobile, copie lisible | [fichiers.js](../../../mobile/src/documents/fichiers.js#L45-L55) nomme le fichier `${id}-${taille}.extension`. `dejaTelecharge` le rend dès qu'il existe et que sa taille est supérieure à 0. Un morceau écrit à ce chemin serait donc proposé à la lecture. |
| Mobile, coupure | [fichiers.js](../../../mobile/src/documents/fichiers.js#L66-L92) crée un `DownloadTask` vers ce même fichier. En cas d'erreur, il l'efface. [document/[id].jsx](../../../mobile/src/app/document/%5Bid%5D.jsx#L77-L93) affiche alors l'erreur générique. Le deuxième essai redemande une adresse, puis repart de 0. C'est le constat de Codex : 1 048 576 octets écrits, puis 0. |
| Mobile, poids | [formatTaille](../../../mobile/src/documents/fichiers.js#L34-L36) rend une chaîne vide quand la taille manque. La fiche n'affiche alors pas la ligne. |
| Web | [useEspaceCours.js](../../../frontend/src/hooks/useEspaceCours.js#L49-L62) ouvre un onglet et y place l'adresse reçue. Planner ne voit plus les octets. Un nouveau clic redemande une adresse. |
| Route | [espaceCoursRoutes.js](../../../backend/routes/espaceCoursRoutes.js#L99-L102) : `GET /api/supports-cours/:id/ouvrir` renvoie `{ url }` avec `Cache-Control: no-store`. L'application l'appelle par [lienSupport](../../../mobile/src/api/donnees.js#L86). |
| Lien | [lienDocument](../../../backend/services/cours/studylib.js#L102-L108) décrit un lien signé de 5 minutes. Planner ne proxyfie pas le fichier. |
| Taille en base | [deposerFichier](../../../backend/services/cours/supports.js#L39-L45) et [epinglerDocument](../../../backend/services/cours/supports.js#L77-L84) enregistrent `file_size` seulement quand c'est un entier. Sinon `taille` reste `null`. La colonne l'autorise déjà ([SupportCours](../../../backend/models/SupportCours.js#L18)). [versSupport](../../../backend/services/cours/sections.js#L23-L29) transmet cette valeur telle quelle. Rien ne la complète plus tard. |
| Affichage web | [tailleCourte](../../../frontend/src/components/espaceCours/iconeSupport.js#L24-L27) rend `null` si la taille n'est pas un entier positif. La ligne omet alors le poids. |

`createDownloadResumable` et `savable()`, sur ce SDK :

- depuis l'entrée `expo-file-system`, `createDownloadResumable` lève une erreur à l'exécution (`legacyWarnings.ts`, la fonction est marquée pour `expo-file-system/legacy`) ;
- `expo-file-system/legacy` expose encore `createDownloadResumable`, `DownloadResumable.savable()` et `resumeAsync()` ;
- le `DownloadTask` déjà importé par l'application expose aussi `pauseAsync`, `resumeAsync`, `savable()` et `fromSavable()` (`NetworkTasks.ts`).

Ces reprises ne donnent pas le contrat de ce lot.

- `savable()` n'existe qu'après une pause demandée. Une coupure réseau rejette la promesse. Elle ne produit pas cet objet.
- Sur iOS, `resume` reconstruit la tâche avec les données de reprise d'`URLSession`. L'adresse passée en argument n'est pas celle qui est rappelée (`FileSystemDownloadTask.swift`). Une adresse signée neuve ne remplace donc pas l'ancienne. Le fichier de destination n'est posé qu'à la fin : une coupure n'y laisse pas le morceau.
- Sur Android, `resume` envoie `Range: bytes=<octets>-` vers l'adresse fournie, donc une adresse neuve peut servir. Un `200` (le serveur a ignoré la plage) tronque le fichier et réécrit le corps entier, sans collage. Un `206` est ajouté à la suite sans lire `Content-Range` ni comparer une version.
- La variante legacy Android ouvre le fichier en ajout dès que des données de reprise existent, sans regarder le statut. Un `200` serait alors collé au morceau.
- Aucune de ces API ne rend au JavaScript le statut, `Content-Range` et `ETag` dont le contrat a besoin. `savable()` enregistrerait aussi l'adresse signée. Ce lot ne la garde pas sur le téléphone.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelle reprise sur le téléphone ? | Écrire nous-mêmes le morceau, à part. N'ajouter la suite que sur un `206` dont `Content-Range` commence à l'octet gardé. Ne pas s'appuyer sur `createDownloadResumable` ni sur `savable()`. | Retenue (coordinateur) | Oui |
| 2 | Que fait « Annuler » ? | « Annuler » efface le morceau. Une coupure, une erreur réseau ou la fermeture de l'application le garde. Le même bouton « Télécharger » reprend ensuite. | Retenue (coordinateur) | Oui |
| 3 | Que fait le site, et quelle phrase montrer ? | Planner ne reprend pas le transfert du navigateur. Pas de nouvelle phrase : après l'expiration, l'étudiant rouvre le support et le fichier repart du début. Une phrase demanderait le site, hors du périmètre d'écriture, et la grille du § 9. | **Retenue par le chef** (5 déc.) : le site repart du début après expiration, aucune phrase nouvelle | Oui |
| 4 | Comment savoir que c'est le même fichier ? | Garder l'`ETag` de la première réponse, s'il existe. S'il diffère, ou s'il manque alors qu'on en avait un, effacer le morceau et recommencer. Sans `ETag` des deux côtés, la plage et la taille finale suffisent, et la fiche de recette le dit. | Retenue (coordinateur) | Oui |
| 5 | La même fonction sert aussi la Bibliothèque. La reprise s'y applique-t-elle ? | Oui. `telecharger` est commun. N3 vaut aussi pour BIB. La recette de ce lot reste les deux supports de classe. Pas d'écran Bibliothèque modifié. | Retenue (coordinateur) : la Bibliothèque en profite, sans écran modifié | Oui |
| 6 | Si StudyLib ou MinIO ne renvoie pas `206`, N3 est-il tenu par un fichier entier recommencé, sans collage ? | Le code fait les deux : reprise à l'octet quand la plage est la bonne, fichier entier sinon. N3 n'est coché que si la recette sur téléphone montre un vrai `206` pour un support déposé et un support épinglé. Le repli évite un fichier corrompu. Il ne remplace pas la reprise. | **Retenue par le chef** (5 déc.) : l'activation de COU-05 attend un vrai `206` vu sur téléphone | Non pour écrire le repli. Oui pour cocher N3. |
| 7 | Un deuxième appel à `ouvrir`, pour une adresse neuve, crée-t-il un second « Vu » ? | Non. La réponse 2 du plan visé garde la première ouverture de la période. Ce lot n'ajoute pas de route. À confirmer sur le code de l'étape 3, que Codex écrit, avant la recette. | Retenue (coordinateur) ; vérifiée par le coordinateur à la relecture de l'étape 3 | Non pour ce plan. Oui avant la recette du « Vu ». |

## 4. Solution

Le téléphone télécharge par `fetch`, en écrivant chaque morceau reçu avec `File.write` et `append: true` (API publique du même paquet 57.0.7). Le fichier lisible n'est créé qu'une fois la taille vérifiée. Ce transfert n'utilise pas `DownloadTask` : sur iOS, cette classe ne laisse pas un morceau qu'on puisse mesurer.

Le morceau s'appelle `${id}.part`, dans le même dossier de cache. Une fiche `${id}.reprise.json` garde le nombre d'octets, l'`ETag` s'il existe, et la taille annoncée. Elle ne contient pas l'adresse signée. `dejaTelecharge` ne regarde que la copie lisible. Un `.part` n'est jamais ouvert.

Décision, fonction pure, sans Expo, pour que le test tourne dans Node :

| Réponse | `Content-Range` et version | Action |
|---|---|---|
| `206` | `bytes <gardé>-<fin>/<total>`, et `ETag` identique si on en avait un | Ajouter le corps à la suite du `.part` |
| `200` | corps entier | Effacer le `.part`, écrire ce corps depuis zéro |
| `206` avec un début différent, `416`, `ETag` différent, ou total impossible à connaître | | Effacer le `.part`, ignorer ce corps, redemander le fichier sans en-tête `Range` |

Le total attendu est le nombre de `Content-Range` quand il est numérique. S'il contredit `file_size`, on efface tout et on affiche l'erreur déjà traduite. La copie lisible, déplacée depuis le `.part`, n'existe qu'à cette condition. Une coupure au milieu d'une suite laisse le `.part` en place. La barre repart du pourcentage déjà gardé, avec la phrase déjà affichée (« Téléchargement… {{pourcent}} % »).

Le site. Le navigateur peut reprendre un téléchargement de la même adresse tant qu'elle répond et que le stockage accepte les plages. Il ne recolle pas un morceau de l'ancienne adresse sur une adresse neuve. Au-delà des 5 minutes annoncées par le client StudyLib, le clic suivant demande une adresse neuve et le fichier repart du début. Planner n'a pas de moyen propre d'intercaler une reprise : il ne voit pas le transfert, et un téléchargement par `fetch` dans la page exigerait le site, plus les en-têtes CORS du stockage. Ce lot n'écrit donc rien dans `frontend/`.

Le serveur, décrit ici, codé plus tard, après la relecture de l'étape 3 de Codex. Il touche `supports.js` et `sections.js`, que cette étape modifie.

- Poids absent. Pour un document dont `taille` est `null`, relire la fiche StudyLib (`lireDocument`). Si `file_size` est un entier, l'enregistrer. S'il manque encore, un `HEAD` serveur sur le lien signé peut lire `Content-Length` et l'enregistrer. Pas de migration : la colonne est déjà nulle. Jusque-là, les deux clients continuent d'omettre le poids, comme aujourd'hui.
- Plages. Ce dépôt ne prouve pas que StudyLib ni MinIO renvoient `Accept-Ranges`, `206`, `Content-Range` ou `ETag`. Aucune route de Planner n'envoie `Range`. Le faux StudyLib des parcours ne traite pas les plages (fiche de Codex). La recette doit le mesurer sur un lien neuf et sur un lien plus vieux que sa signature, pour un fichier déposé et un fichier épinglé. MinIO, en usage ordinaire d'un `GetObject`, sait répondre `206`. Ce n'est pas une preuve pour le déploiement de l'école.

```mermaid
sequenceDiagram
    participant App as Application
    participant Planner
    participant Partiel as Fichier .part
    participant Stock as Adresse signée
    App->>Planner: GET ouvrir, route déjà en place
    Planner-->>App: adresse neuve
    alt un .part existe
        App->>Stock: Range bytes égal aux octets gardés
    else premier essai
        App->>Stock: GET sans Range
    end
    alt 206 et Content-Range commence au bon octet
        Stock-->>App: suite
        App->>Partiel: ajoute la suite
    else autre réponse
        App->>Partiel: efface le morceau
        App->>Stock: GET entier, sans Range
        Stock-->>App: fichier complet
        App->>Partiel: écrit depuis zéro
    end
    App->>App: taille conforme, puis seulement la copie lisible
```

Textes visibles. Ce lot n'ajoute aucun écran, aucun bouton et aucune phrase. La fiche a déjà une action principale, la barre, et « Annuler ». La grille du § 9 de `regles-interface.md` (lue sur la copie locale de `doc/etude-planificateurs`) ne s'applique donc pas à une PR de ce lot. Si la question 3 était tranchée par une phrase, elle irait dans le site, en français, anglais et arabe, et la grille serait collée dans cette PR. Le périmètre d'écriture actuel ne comprend pas `frontend/`.

## 4 bis. Condition de validation (coordinateur)

Le `fetch` de React Native rend souvent le corps **en une fois**, à la fin. Dans ce cas, un `.part` ne se remplit jamais, et un gros fichier tient tout entier en mémoire (§ 10). Le transfert doit donc avancer **par morceaux bornés**, au choix :

- **`expo/fetch`**, s'il est présent dans le SDK installé et s'il rend `response.body` en flux. Chaque morceau lu est écrit tout de suite. Cite dans la fiche la ligne du paquet qui le prouve.
- Sinon, **des requêtes `Range` successives d'au plus 1 Mio**, chacune ajoutée au `.part` après contrôle de son `Content-Range`. Une adresse expirée (`403`) fait redemander `ouvrir`, puis la suite reprend à l'octet gardé. Un `200` au premier morceau dit que le stockage ignore les plages : on prend le repli « fichier entier », en flux si c'est possible.

Dans les deux cas, la mémoire ne garde jamais plus d'un morceau. Cite aussi la ligne du paquet qui prouve l'écriture en ajout (`File.write` avec ajout, ou `FileHandle` avec décalage). Le test de la décision couvre le `403` en cours de route.

## 4 ter. Serveur

Propositions du 6 décembre. **Validé** : le chef, 6 déc., vers 10 h (volet serveur et sécurité : `HEAD` puis un seul `GET` d'un octet, origine exacte, sans redirection, 1 s de budget, adresse signée jamais écrite) ; le coordinateur (rattrapage à la création puis à l'ouverture, aucun appel à la lecture de l'espace, poids d'un ancien support visible après sa première ouverture). La relecture de l'étape 3 du « Vu » est faite (#390). Les deux ouvertures existantes restent les seuls points d'entrée pour obtenir un lien de document.

### 1. Quand rattraper le poids ?

**Proposition.** Renseigner le poids dès le dépôt ou l'épinglage. Reprendre le `file_size` fourni par le dépôt ou par `lireDocument` lors de l'épinglage. Si le dépôt ne fournit pas un poids utilisable, relire la fiche une fois avec le jeton de l'enseignant, après le contrôle du module. Si la fiche ne fournit toujours rien, demander un lien et tenter la mesure décrite ci-dessous. Pour un épinglage, la fiche a déjà été lue. Après le contrôle `visibility === "school"`, demander directement le lien si le poids manque.

Pour un support déjà en base avec `taille = null`, tenter la mesure lors d'une ouverture autorisée, après les contrôles de classe et de publication. Réutiliser le lien que cette ouverture a obtenu. Le jeton de lecture de la fiche n'est pas passé à `ouvrirSupport`, et un étudiant peut ouvrir un dépôt dont il n'est pas propriétaire. Cette ouverture s'appuie donc sur le lien du service, sans étendre ses droits. Le poids d'un support ancien reste absent avant sa première ouverture réussie et apparaît à la lecture suivante de l'espace.

| Requête | Appels supplémentaires à l'API StudyLib | Appels au stockage pour le poids |
|---|---|---|
| Lecture de l'espace (`lireEspace`) | 0 | 0 |
| Dépôt | 2 au plus (fiche, puis lien) | 2 au plus (`HEAD`, puis éventuellement un `GET` borné) |
| Épinglage | 1 au plus (lien, après la fiche requise pour épingler) | 2 au plus |
| Ouverture | 0 (réutilise le lien de la requête) | 2 au plus, uniquement pour un document sans poids |

Proposer un budget réseau total de **1 000 ms par requête** pour les appels supplémentaires, délai partagé depuis le premier appel jusqu'aux derniers en-têtes ou à la fin de la lecture de la fiche. Chaque appel reprend le temps restant, sans nouvel essai automatique. Le délai normal du dépôt et de la signature d'ouverture reste celui de l'API existante. L'échec du rattrapage laisse le dépôt, l'épinglage ou l'ouverture continuer. La lecture de l'espace se limite à la base. Aucun balayage ni tâche de fond à planifier.

### 2. Que faire si `HEAD` ne donne pas le poids ?

**Proposition.** Sur le seul lien rendu par StudyLib, exiger HTTPS et l'origine exacte de `S3_ADRESSE_PUBLIQUE`, déjà configurée sur la même origine que `MINIO_TEMPORARY_URL` dans Compose. Refuser les identifiants intégrés à l'URL et les redirections. Transmettre la chaîne signée telle qu'elle a été reçue. Ne joindre ni cookie ni jeton Planner. Une origine absente ou un lien hors de cette origine laisse la taille inconnue.

Accepter `Content-Length` sur un `HEAD` `200` avec une représentation non compressée et sans `Content-Range`. La valeur doit être un unique entier décimal strictement positif, au plus **2 147 483 647 octets**, limite du `INTEGER` signé existant. Écarter notamment un en-tête vide, multiple, nul, négatif, fractionnaire, hors borne ou associé à une réponse partielle. Demander `Accept-Encoding: identity`.

Caddy autorise déjà `HEAD`, mais une signature de `GET` peut être refusée pour `HEAD`. Si `HEAD` renvoie `403`, `405`, `501` ou un `200` dont le poids est inexploitable, proposer un seul `GET` avec `Range: bytes=0-0` dans le budget restant. Lire seulement les en-têtes et fermer le corps aussitôt. Accepter le total uniquement sur un `206` non compressé, avec `Content-Range: bytes 0-0/<total>` et un total dans les mêmes bornes. Si un `Content-Length` accompagne ce `206`, il doit valoir `1`. Sur un `200` qui ignore la plage, fermer le corps dès les en-têtes. Après une redirection, un autre statut, une expiration du délai ou des en-têtes incohérents, garder `taille = null` si aucune mesure valide n'a été obtenue.

Le lien signé vit dans la requête qui le détient. Aucun log ni trace Planner ne doit recevoir l'URL, les en-têtes de requête, le corps d'erreur ou l'exception réseau brute. Si un diagnostic est utile, il se limite à l'étape et à une catégorie d'échec fixe. Avant la recette, vérifier avec le chef que le proxy et le stockage ne journalisent pas la chaîne de requête signée. La vérification couvre le chemin réellement déployé.

### 3. Qu'écrire pour les deux types de support ?

**Proposition.** Appliquer la même validation du poids au `file_size` et au total mesuré. Au dépôt et à l'épinglage, écrire la valeur dans `SupportsCours.taille` lors de la création si elle est connue. Sur un support ancien, compléter uniquement `taille` par une mise à jour conditionnée au support, au même `id_document`, au type `document` et à `taille IS NULL`, dans l'établissement de la requête, sans tenir de transaction pendant le réseau. Une réponse tardive ne doit ni écraser un poids déjà rempli ni recréer un support supprimé. Un poids connu ne déclenche aucun appel de mesure. Pour un lien ordinaire, `url` garde son usage actuel.

Le support déposé conserve sa référence au document de classe. Le support épinglé conserve sa référence au document de Bibliothèque, sans copie et sans modification dans StudyLib. Pour ces deux documents, l'URL signée, l'`ETag`, les en-têtes et les octets du fichier ne vont ni en base ni dans un cache Planner. `lireEspace` expose la colonne déjà prévue. La mesure ne déclenche aucune ouverture « Vu » supplémentaire. La proposition utilise la colonne et les routes existantes, sans migration.

### 4. Comment le chef prouve-t-il les plages sur le serveur ?

**Proposition.** Prévoir `scripts/recette-plages-cou-05.mjs`. Le chef l'exécute sur le serveur avec un compte de recette autorisé, un support déposé et un support épinglé d'au moins deux octets. Invocation prévue, une fois le script écrit (`17` et `23` sont des exemples à remplacer) :

```bash
node scripts/recette-plages-cou-05.mjs --planner https://planner.example --depose 17 --epingle 23
```

Le script demande le jeton du compte sans écho, appelle `GET /api/supports-cours/:id/ouvrir` et ne transmet le jeton qu'à Planner. Il garde les liens signés en mémoire et ne suit aucune redirection. Il réalise les mêmes trois mesures pour chaque support :

1. Sur le lien neuf, relever le statut du `HEAD` puis envoyer `GET` avec `Range: bytes=0-0`. Vérifier `206`, `Content-Range: bytes 0-0/<total>` avec un total d'au moins 2, et lire un seul octet.
2. Sur ce même lien, attendre l'échéance de la signature puis une marge de 5 s. Lire l'échéance depuis `X-Amz-Date` et `X-Amz-Expires` en mémoire. Sans échéance vérifiable, la preuve d'expiration reste indéterminée. Envoyer `GET` avec `Range: bytes=1-1`. Attendre un refus `401` ou `403` et fermer la réponse sans lire le corps.
3. Redemander un lien puis envoyer `GET` avec `Range: bytes=1-1`. Vérifier `206`, `Content-Range: bytes 1-1/<même total>`, puis lire un seul octet. Relever `Accept-Ranges` et `ETag` sur les deux `206`, y compris si ces en-têtes manquent. Si un `ETag` était présent au premier essai, il doit être identique au second pour cette fixture stable.

Le script n'ouvre le corps que pour une plage d'un octet validée. Il ferme la réponse dès cet octet lu ou dès les en-têtes en cas de réponse inattendue, notamment `200`. Cela donne au plus deux octets lus par support. Il affiche uniquement le type de support, l'essai, le statut, le nombre d'octets lus et les en-têtes sous forme contrôlée : plages `bytes`, `none`, absentes ou inattendues, bornes et total numériques, `ETag` présent ou absent et résultat de la comparaison. Ni adresse signée, ni jeton, ni corps d'erreur, ni fichier de sortie. La recette établit le comportement de StudyLib, du proxy et du stockage. L'activation attend toujours la preuve du vrai `206` sur téléphone exigée par la réponse 6.

### 5. Quels tests et quelles contre-épreuves ?

**Proposition.** Les tests unitaires injectent un faux StudyLib et un faux stockage. Ils couvrent le `file_size` valide, la fiche du dépôt relue une seule fois, le `HEAD` valide, les longueurs rejetées, le repli `206`, le `200` qui ignore la plage, les redirections et l'origine refusée, le délai total partagé et l'absence d'adresse dans les diagnostics. Le faux stockage compte les appels et vérifie que les corps sont fermés. Les délais se testent sur une horloge contrôlée.

Le test d'intégration à écrire pour le coordinateur reprend les fixtures de `backend/tests/integration/espaceCours.test.js` sur MySQL jetable. Il crée un dépôt et un épinglage sans poids, vérifie leur rattrapage à la création ou à une ouverture autorisée, puis relit l'espace et les lignes MySQL. Il vérifie aussi qu'une liste de documents sans poids ne cause aucun appel réseau, qu'un support fermé ou hors classe ne déclenche aucun appel, qu'un poids déjà connu reste stable, et que deux ouvertures avec mesures terminant dans l'ordre inverse ne s'écrasent pas. Rejouer le cas de deux établissements avec des identifiants locaux identiques et vérifier la base de chacun. Rejouer les suites des ouvertures « Vu » pour vérifier leur conservation.

| Contre-épreuve sur une copie | Test qui doit échouer |
|---|---|
| Appeler StudyLib depuis la lecture de l'espace | L'espace d'une classe contenant plusieurs tailles nulles fait zéro appel |
| Renouveler le délai à chaque appel ou suivre une redirection | Le budget cumulé coupe le dernier appel, et aucun second hôte n'est contacté |
| Accepter un `200` après `Range` ou un faux total | Le poids reste nul et le corps est fermé sans lecture |
| Lancer la mesure avant les droits ou retirer `taille IS NULL` | L'ouverture interdite ne touche pas StudyLib, et la mesure tardive n'écrase pas la première |
| Journaliser l'exception brute ou écrire le lien dans le support | L'adresse factice marquée n'apparaît dans aucun diagnostic ni champ persistant |

Périmètre de l'étape 2 après visa : `backend/services/cours/{supports,sections,studylib}.js`, leurs tests, et le script de recette. Le code, l'intégration MySQL et la preuve serveur restent à faire.

## 5. Fichiers créés ou modifiés

Ce commit ne contient que le présent document. Après validation, et pas avant :

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/documents/reprise.js` | Créé | Décision pure : ajouter, remplacer, ou recommencer | 80 lignes |
| `mobile/src/documents/fichiers.js` | Modifié | Écrire le `.part`, le tenir à l'écart de la copie lisible, vérifier la taille | 220 lignes, sous 300 |
| `mobile/src/app/document/[id].jsx` | Modifié | Relancer le même bouton ; « Annuler » efface, une coupure garde | 240 lignes, sous 300 |
| `mobile/__tests__/repriseTelechargement.test.js` | Créé | Régression du correctif, sans Expo | 150 lignes |

Aucune traduction : les phrases existantes suffisent. `backend/`, `frontend/`, l'affichage du « Vu » et `suivi.md` ne sont pas dans ce lot.

## 6. Données et migration

Aucune. Le `.part` et sa fiche restent dans le cache de l'application. L'adresse signée n'y est pas écrite. Le rattrapage de `taille` réutiliserait la colonne nulle de `SupportsCours`, table de COU. Il n'est pas dans ce lot, et il ne demande pas de numéro de migration.

## 7. Sécurité, isolation et exigences produit

L'adresse neuve passe par la route déjà contrôlée. Le morceau n'est pas un document lisible. Rien n'est envoyé de plus qu'aujourd'hui : le `GET` du fichier, avec un en-tête `Range` quand un morceau existe. Pas de donnée d'élève dans la fiche de reprise.

EP-18 : un élève sans appareil n'est pas concerné par la reprise. EP-19 : aucune page du site ne change de poids. Le fichier lui-même reste un média demandé par l'étudiant.

## 7 bis. Ce que disent les études

Le public est l'étudiant qui télécharge un support de sa classe, au supérieur comme dans les autres établissements. Le comportement ne contient aucun pays, aucune devise, aucun fuseau.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| N3 | [Registre](../../etude-marche/14-reprendre-et-depasser.md) | Appliquée | Poids déjà affiché quand la taille est connue. Reprise à l'octet sur le téléphone, avec repli sans collage. Le site repart du début après expiration du lien. |
| R10 | Même registre | Appliquée | Même critère, pour les supports de cours. La Bibliothèque suit par la fonction commune (question 5). |
| Réponse 11 de COU-05 | Plan visé | Appliquée | Ce correctif est le prérequis, livré à part, avant l'activation. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Il ne télécharge pas. L'enseignant continue de projeter ou d'imprimer le support, comme dans le plan du « Vu ». | Sans objet pour la reprise. Le parcours papier du plan parent ne change pas. |
| **B. Connexion lente (Slow 3G : 400 kbit/s, 400 ms) ou coupée** | Le poids connu s'affiche avant l'action. Une coupure garde le `.part`. Au retour, le même bouton reprend à l'octet gardé si la plage répond, sinon le fichier entier est réécrit. La copie locale déjà complète se lit hors ligne. | Test unitaire de la décision. Recette sur téléphone : couper, laisser l'adresse expirer, reprendre, comparer la taille. |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | L'ordinateur suit le chemin du site : le navigateur reprend tant que l'adresse vit, puis repart du début. Rien dans la salle : pas de téléchargement. | Recette web, un support déposé et un épinglé. C2 sans objet. |

Aucun pays supposé : aucune devise, aucun fuseau, aucun férié, aucun format de téléphone ni aucun outil de l'État écrit en dur.

## 8. Tests

Unitaire, dans Node, sur la fonction pure. C'est la régression du correctif.

- Morceau de 3 octets, puis `206` avec `bytes 3-4/5` et le même `ETag` : le fichier fait 5 octets, la suite est bien ajoutée.
- Morceau de 3 octets, puis `200` dont le corps fait 2 octets : le résultat est exactement ce corps de 2 octets.
- `206` dont le début n'est pas l'octet gardé, ou `ETag` différent : le morceau est effacé, le corps n'est pas ajouté.
- Taille finale différente de `file_size` ou du total annoncé : rien n'est lisible.
- `dejaTelecharge` ignore un `.part` non vide.
- « Annuler » efface. Une erreur réseau garde le `.part`.

Ces cas ne prouvent pas le réseau réel. La recette, pour le chef ou pour Whissy, sur un téléphone et sur le site, pour un support déposé et un support épinglé :

1. Afficher le poids avant le premier octet, quand la taille est connue. Noter le cas où elle manque.
2. Lancer un transfert lent, le couper vers le quart, constater que la copie lisible n'apparaît pas.
3. Attendre que l'adresse ait expiré (5 minutes annoncées, ou une expiration forcée si le serveur de test le permet).
4. Reprendre. Noter le statut, `Content-Range`, `ETag` et `Accept-Ranges` de la deuxième réponse.
5. Ouvrir le fichier obtenu et comparer sa taille à la taille annoncée.
6. Refaire les étapes 2 à 5 après une annulation voulue : le téléphone doit repartir de zéro.
7. Sur le site, couper le téléchargement du navigateur, puis rouvrir le support après expiration : le fichier doit repartir du début, entier, sans mélange avec le premier essai.

Le « Vu » ne doit pas gagner une deuxième trace à la reprise. Cette vérification attend le code de l'étape 3. Elle ne se fait pas dans les tests unitaires du téléphone.

## 9. Étapes de livraison

1. Ce plan, seul dans son commit. Arrêt. Pas de code.
2. Après validation : `reprise.js` et son test, puis le branchement dans `fichiers.js` et la fiche document.
3. Lancer le test unitaire du mobile et en rapporter le chiffre.
4. Recette téléphone et site, par le chef ou Whissy. Le chiffre de N3 se coche seulement si le `206` a été vu.
5. Le rattrapage des tailles manquantes et la preuve `Range` côté serveur : après la relecture de l'étape 3 de Codex, dans une mission qui nomme ces fichiers. Pas dans ce lot.

## 10. Risques et retour arrière

- Si `fetch` ne rend les octets qu'à la fin sur un des deux téléphones, le `.part` reste vide jusqu'au succès et la reprise réelle n'a pas lieu. La recette le dira. Le repli reste un fichier entier, jamais un collage.
- Le cache de l'application peut être vidé par le système. Le morceau disparaît, le prochain essai repart de zéro.
- Retour arrière : revenir au `DownloadTask` qui efface le fichier en erreur. Aucune donnée de base à défaire.

## 11. Hors périmètre

L'affichage et le comptage du « Vu » (étape 4 de COU-05, et l'étape 3 serveur en cours chez Codex). Le site, le serveur, une route nouvelle, une phrase nouvelle, un écran nouveau, une empreinte du fichier en base, `suivi.md`.
