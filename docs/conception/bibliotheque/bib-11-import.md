# BIB-11 · Import générique d'un dossier de documents — conception

| | |
|---|---|
| Statut | **validé** par le coordinateur le 2026-12-05 (commentaire sur la PR #372) : cinq réponses, toutes « oui, ta proposition », et trois remarques reprises aux § 5, 6.3, 6.4 et 10 |
| Fiche | [bib-11-import](../../plan/missions/bib-11-import.md) · lot B8 de [l'étude StudyLib](etude-studylib-pile.md) |
| Branche | `feat/bib-11-import`, partie de `origin/main` (`0d06663a`) ; à recouper de `main` quand BIB-06 est fusionnée |
| Taille | M : import de fichiers en masse, contrôles, droits de l'administration |
| Écrit le | 5 décembre 2026 |

## 1. Objet et critère de « terminé »

L'administration dépose **une archive ZIP** de documents ; chaque document entre dans la Bibliothèque
**par le service de BIB-05** (`enregistrerDocument`), avec ses règles : PDF, Word ou PowerPoint,
20 Mo au plus, publication directe pour l'administration. Le rangement par filière, puis par module,
suit une règle écrite ici ; un fichier qui ne la suit pas est **refusé avec un motif lisible**, et
la liste des refus est rendue. Rejouer le même import ne crée aucun doublon. Aucun appel à Google ni
à un autre service extérieur. 404 hors de l'école, test à deux écoles, test d'un import qui porte des
erreurs volontaires.

D'après la fiche, le plan tranche deux questions (la forme de l'import, la règle de rangement) ; il
en ajoute trois, plus petites, que je ne veux pas trancher seul (§ 5).

## 2. Ce qui existe

| Élément | Fichier | Ce qu'il donne à BIB-11 |
|---|---|---|
| Service de dépôt | `backend/services/bibliotheque/documents.js` | `enregistrerDocument(auteur, fichier, donnees)` : vérifie le fichier, dépose l'objet, écrit la ligne, efface l'objet si l'écriture échoue. `donnees.id_cours` **obligatoire** |
| Vérification du fichier | `backend/services/bibliotheque/fichiers.js` | `verifierDocument` (signature du contenu, 20 Mo, `nomSur`) ; `empreinte` SHA-256 |
| Stockage | `backend/services/bibliotheque/stockage.js` | `deposerObjet`, clé `ecoles/<école>/bibliotheque/<uid>`, préfixe pris du contexte, jamais du client |
| Table | `backend/models/bibliotheque.js` | `DocumentBibliotheque` ; **`origine` VARCHAR(191) unique**, commentée « `import:<référence>` (BIB-11) : un import rejoué ne double rien » |
| Référentiel | `backend/models/Cours.js`, `backend/models/Filiere.js` | `Cours.code_cours` unique, `Cours.id_filiere` non nul ; `Filiere.code_filiere` unique |
| Archive | `backend/package.json` | `jszip ^3.10.2` **déjà présent** (extraction des supports du Studio) : aucune dépendance nouvelle |
| Corps brut | `backend/routes/annonceRoutes.js` (l. 79) | le motif d'un envoi binaire : `express.raw({ type, limit })`, 413 traduit avant toute lecture |
| Tests | `backend/tests/integration/bibliothequeDeuxEcoles.test.js`, `backend/tests/helpers/fauxS3.js` | le motif à deux écoles (`creerEtablissement`, `dansEtablissement`) et le faux S3 (`installerFauxS3`, `configurerS3DeTest`) |
| Reprise de StudyLib | étude, § 1.5 | `studylib:import-drive`, 482 lignes, par un compte de service : c'est ce que BIB-11 remplace |

Il n'existe aujourd'hui **aucune route ni aucun contrôleur de Bibliothèque** sur `main` : BIB-06 les
apporte. BIB-11 n'a pas besoin d'attendre son contrat d'API pour être conçue : il appelle
`enregistrerDocument`, qui est sur `main` depuis BIB-05.

## 3. Ce que disent les études

- Étude StudyLib, § 1.5 : l'import actuel lit un dossier Google Drive par compte de service, nomme
  l'école pilote (§ 1.7) et n'a aucune règle de rangement lisible.
- § 2.2, lot B8 : « import générique de dossier par l'administration (Q11), remplace
  `studylib:import-drive` ».
- Q11 (chef, 21 nov.) : un import générique, **valable pour toute école**.
- BIB-05, § 8 : `origine` unique est prévue pour `studylib:<uuid>` (BIB-08) et `import:<référence>`
  (BIB-11) ; `id_user_auteur` est **nul pour un document importé**.
- BIB-05, § 9 : l'isolation tient à deux barrières, la base de l'école (D-01) et le préfixe de la clé.

## 4. EP-18 : s'adapter à tous les contextes

- **Sans téléphone de l'élève** : l'import est un geste d'administration, au poste de l'école.
- **Peu ou pas de connexion** : l'archive est préparée sur le poste, déposée une fois ; aucun accès à
  un service de fichiers en ligne. Un import interrompu se rejoue sans doublon (§ 6.3).
- **Ce qu'a l'école** : aucun matériel particulier ; un fichier ZIP se prépare avec l'outil du poste.
- **Aucun pays supposé** : aucun nom d'école ni de pays dans le code ; le préfixe vient du contexte.
- **Une seule école par import** : les codes de filière et de module sont ceux de l'école courante.

## 5. Questions, et réponses

| N° | Question | Réponse retenue, le 2026-12-05 |
|---|---|---|
| 1 | La forme de l'import : archive ZIP déposée, ou dossier du serveur | **Archive ZIP déposée** (`POST /api/bibliotheque/import`, corps brut). Un dossier du serveur supposerait un accès au système de fichiers du serveur, donc un chemin fourni par le client : refusé (EP-5, et rien n'écrit sur disque) |
| 2 | La règle de rangement | **`<code filière>/<code module>/[<type>/]<fichier>`** : deux niveaux obligatoires, nommés par les codes du référentiel ; le troisième, facultatif, donne le type du document (§ 6.2) |
| 3 | Le troisième niveau (type) n'est pas dans la fiche | il est **facultatif** et retombe sur un `type` donné une fois pour l'import (`?type=cours`) : sans lui, la règle de la fiche ne dit pas si un fichier est un cours, un TD ou un examen |
| 4 | La référence d'idempotence | **`import:<sha256 du contenu>`** : rejouer l'archive ne crée rien, même si les fichiers ont été réordonnés ou rezippés ; un contenu modifié est un document **nouveau**, ce qu'un opérateur attend d'une mise à jour |
| 5 | L'auteur des lignes importées | **nul**, comme BIB-05 l'a prévu. La trace est la ligne de journal du serveur (compte de l'administrateur, nombre de documents, horodatage) |

Les cinq réponses sont **« oui, ta proposition »**, recopiées du commentaire de validation. Trois
précisions y sont ajoutées, et le plan les suit :

- le troisième niveau `type/` est facultatif, `?type=` en repli ; **les valeurs acceptées sont celles
  de `TYPES_DOCUMENT`** (`backend/models/bibliotheque.js`), lues dans le modèle, **jamais recopiées**
  dans le service d'import ;
- l'auteur reste **nul** ; la ligne de journal porte le compte administrateur, le nombre de documents
  et l'horodatage, **jamais les noms de fichiers** ;
- l'idempotence par contenu laisse un cas connu : un document **déposé à la main** puis importé sera
  en double, puisque la clé ne le voit pas. Il est écrit au § 6.3 et **n'est pas traité dans ce lot**.

Le coordinateur signale aussi que cette PR ouvre une surface de dépôt d'archives : la **relecture de la
section 9 revient au chef**, qui la recevra résumée par le coordinateur (§ 9).

## 6. Solution

### 6.1 La route

```text
POST /api/bibliotheque/import?type=cours&annee=2025
  Content-Type: application/zip        corps : l'archive
  session obligatoire, rôle admin     413 si l'archive dépasse 20 Mo
```

Réponse `200`, succès partiel compris :

```json
{
  "message": "Import terminé : 42 documents ajoutés, 3 déjà présents, 5 refusés",
  "crees": 42,
  "deja_presents": 3,
  "refus": [{ "chemin": "filiere-a/module-1/td/exo1.pdf", "motif": "Type de fichier non accepté : .txt" }]
}
```

Un refus ne défait pas les autres : un opérateur veut le maximum de documents utiles, et la liste des
refus est faite pour être corrigée puis rejouée (§ 6.3). `400` si l'archive est illisible ou vide,
`401` sans session, `403` hors du rôle, `413` au-delà de 20 Mo, `503` si le stockage n'est pas configuré.

### 6.2 La règle de rangement

```text
<code filière>/<code module>/td/exo1.pdf              → filière, module, type td
<code filière>/<code module>/examen-2025.pdf          → type du paramètre (?type=…)
<code filière>/exo1.pdf                               → refusé : le module manque
<code inconnu>/<code module>/exo1.pdf                 → refusé : filière inconnue
<code filière>/<module d'une autre filière>/exo1.pdf  → refusé
```

Les codes sont ceux du référentiel de l'école : deux colonnes uniques, `Filiere.code_filiere` et
`Cours.code_cours`. Aucun nom de filière ni de module n'est écrit dans le code.

- Niveau 1 : `Filiere.code_filiere`, insensible à la casse.
- Niveau 2 : `Cours.code_cours` **de cette filière** (un même code de module n'existe qu'une fois,
  `code_cours` est unique ; la filière est vérifiée quand même, pour le message).
- Niveau 3, facultatif : le type. Les valeurs sont **lues dans `TYPES_DOCUMENT`**
  (`backend/models/bibliotheque.js`) et jamais recopiées : `cours`, `td`, `tp`, `examen`, `exercice`,
  `article`. Absent, il vient du paramètre `type` ; s'il manque des deux côtés, le fichier est refusé
  avec son motif.
- Le reste du chemin est le nom du fichier ; le titre est le nom sans extension (200 caractères au
  plus, comme la colonne).
- Ignorés sans refus : les dossiers, `__MACOSX/`, `.DS_Store`, `Thumbs.db`, les noms qui commencent
  par un point, les entrées vides.
- Profondeur : 3 ou 4 niveaux. Plus profond, refusé.
- Extensions : `.pdf`, `.doc`, `.docx`, `.ppt`, `.pptx`, et rien d'autre ; c'est `verifierDocument`
  qui confirme ensuite la signature du contenu (un `.pdf` qui n'en est pas un est refusé).

Chaque chemin est **une étiquette**, jamais un chemin de fichier : rien n'est écrit sur disque, et
toute remontée `../` d'une entrée ne désigne que du texte.

### 6.3 Idempotence

`origine = "import:" + empreinte` (71 caractères). Avant de déposer, l'import cherche une ligne qui
porte déjà cette `origine` ; si elle existe, le fichier est compté « déjà présent » et aucun objet
n'est déposé. L'index unique de `origine` reste la seconde barrière : si deux imports courent en même
temps, l'écriture perdante échoue, l'objet qu'elle vient de déposer est effacé par
`enregistrerDocument`, et le fichier est compté « déjà présent ».

Conséquence écrite : **le même contenu ne peut exister qu'une fois dans l'école**, même rangé sous
deux modules. Le second est refusé avec « déjà importé (même contenu) ». C'est ce que fait déjà
`origine` dans BIB-05, et c'est la règle la plus simple à expliquer à un opérateur.

**Cas connu, écrit et non traité dans ce lot** (demandé par le coordinateur) : un document **déposé à
la main** a une `origine` nulle. Importé ensuite depuis une archive, il donne **deux lignes** pour le
même contenu, puisque la clé ne voit pas ce qu'elle n'a pas écrit, et que BIB-05 n'impose aucune
unicité sur `empreinte_sha256`. Le doublon se retire par l'écran de BIB-09 ; une clé par contenu pour
tous les dépôts serait un changement de BIB-05, hors de ce lot (§ 13).

### 6.4 Bornes

| Borne | Valeur | Pourquoi |
|---|---|---|
| Archive | 20 Mo | égale au plafond d'un document, et **sous le `client_max_body_size 25m`** que le nginx du site applique à `/api/` (`frontend/nginx.conf`) : une archive plus grosse est refusée en amont, avant la route |
| Entrées | 300 | un import d'école tient dans une session de travail ; borne le temps de la requête |
| Par entrée, lue **en flux** | 20 Mo | `TAILLE_MAX_DOCUMENT` ; la lecture s'arrête dès le 20 Mo dépassé, et **la taille annoncée dans l'en-tête de l'archive n'est jamais crue** (elle peut mentir) |
| Décompressé, cumulé | 500 Mo | une bombe ZIP est refusée en cours de lecture, avec le nombre de fichiers déjà lus |
| Fichier | 20 Mo | la règle de BIB-05, re-vérifiée par `verifierDocument` |

**Lecture en flux, entrée par entrée** (remarque du coordinateur) : `async("nodebuffer")` de JSZip
décompresse l'entrée entière avant tout contrôle — une seule entrée peut donc occuper des Go avant que
la borne ne joue. Chaque entrée est donc lue par `nodeStream`, **octet par octet comptés**, et le flux
est détruit dès que le compteur dépasse 20 Mo : l'entrée est refusée avec son motif, et l'import
continue avec les autres. **Chaque entrée est ensuite rangée et déposée avant que la suivante ne soit
lue** : `parcourirArchive` ne rend pas la liste des contenus, elle appelle le dépôt au fil de la
lecture, et le tampon de l'entrée est relâché. La mémoire d'un import ne dépasse donc jamais l'archive
(20 Mo) plus une entrée (20 Mo), jamais la somme des entrées — les 500 Mo cumulés ne sont plus qu'une
borne de travail et de durée.

**Délai du mandataire** : `DEPLOIEMENT.md` ne fixe aucun délai ; le saut qui proxifie `/api/` est le
nginx du site (`frontend/nginx.conf`), sans `proxy_read_timeout`, donc au **défaut de nginx, 60 s** —
Caddy, en amont, n'en pose pas non plus. C'est la valeur à ne pas approcher : la durée réelle d'un
import de 300 fichiers est mesurée au § 10, et si elle s'en approche, la borne d'entrées baisse.

L'import est **synchrone** dans la requête : 300 fichiers au plus, donc un temps borné. Une file de
tâches serait la bonne réponse au-delà ; elle n'est pas de ce lot (§ 13).

### 6.5 Déroulé

```text
route (raw, 20 Mo, admin)
  └─ importerArchive(archive, { type, annee }, user)
       ├─ parcourirArchive : JSZip, entrées filtrées ; contrôles en bloc (vide, illisible,
       │    20 Mo, 300 entrées) avant la première lecture (§ 6.4)
       └─ pour chaque entrée, en série, l'une après l'autre :
            ├─ lue en flux, arrêt à 20 Mo ; 500 Mo cumulés → import refusé (§ 6.4)
            ├─ chemin → { filiere, cours, type }      (§ 6.2)
            ├─ déjà là ? (origine = sha256)           → « déjà présent »
            ├─ enregistrerDocument({ id_user: null, role: "admin" }, fichier,
            │      { id_cours, type, titre, annee_concernee, origine })
            ├─ échec de ce fichier → un refus de plus, on continue
            └─ tampon relâché : la suivante n'est lue qu'après ce dépôt
       └─ { crees, deja_presents, refus[] }
```

En série, et non en parallèle : chaque dépôt ouvre une écriture et un envoi S3, et un import lent
reste préférable à une rafale de 300 envois simultanés.

### 6.6 Diagramme

```mermaid
sequenceDiagram
    participant A as Administration (site)
    participant R as Route d'import (admin)
    participant S as services/bibliotheque/import
    participant D as enregistrerDocument (BIB-05)
    participant M as MinIO
    A->>R: POST archive.zip (corps brut, 20 Mo au plus)
    R->>S: importerArchive(buffer, { type, annee }, user)
    S->>S: lister les entrées, filtrer ; chaque entrée en flux, 20 Mo au plus
    loop chaque fichier, en série
        S->>S: chemin → filière, module, type
        S->>S: origine déjà connue ? → « déjà présent »
        S->>D: enregistrerDocument(auteur nul, fichier, données)
        D->>M: PutObject ecoles/<école>/bibliotheque/<uid>
        D-->>S: la ligne écrite, ou une erreur (refus, déjà importé)
    end
    S-->>R: { crees, deja_presents, refus }
    R-->>A: 200 avec la liste des refus
```

## 7. Fichiers créés ou modifiés

| Fichier | État | Contenu |
|---|---|---|
| `backend/services/bibliotheque/import/chemin.js` | créé | le chemin → `{ filiere, cours, type }`, les refus, les entrées ignorées |
| `backend/services/bibliotheque/import/archive.js` | créé | parcours JSZip entrée par entrée : `parcourirArchive` confie chaque entrée au dépôt **avant** de lire la suivante, lecture en flux (`nodeStream`), octets comptés, bornes |
| `backend/services/bibliotheque/import/importer.js` | créé | l'orchestration, l'idempotence, le compte des refus |
| `backend/routes/importBibliothequeRoutes.js` | créé | `POST /`, corps brut, 413, `authenticateToken`, rôle admin |
| `backend/controllers/importBibliothequeController.js` | créé | la réponse et ses messages, rien de plus |
| `backend/app.js` | modifié, **ajouts seulement** | une ligne d'import, une ligne de montage |
| `backend/tests/utils/importChemin.test.js` | créé | la règle de rangement, cas par cas |
| `backend/tests/utils/importArchive.test.js` | créé | la mémoire : lecture et dépôt observés, l'alternance entrée par entrée |
| `backend/tests/helpers/zipMenteur.js` | créé | une archive dont une entrée **annonce 1 Ko et en contient 25 Mo** (tailles de l'en-tête falsifiées), pour la preuve des bornes |
| `backend/tests/integration/importBibliotheque.test.js` | créé | les huit cas de § 10 |
| cette page | créé | le plan |

Aucun autre fichier. En particulier, **rien** dans `backend/services/bibliotheque/` hors du dossier
`import/` : BIB-05 est tenue par la session « BIB », et un besoin du service se demande.

Pas d'écran : BIB-09 tient `frontend/src/pages/bibliotheque/`. La route suffit à BIB-09, qui l'appellera,
et à un opérateur qui dépose une archive avec l'outil de son poste.

## 8. Données et migration

**Aucune migration.** La table de BIB-05 porte déjà tout : `origine` (unique), `titre`,
`annee_concernee`, `type`, et `id_user_auteur` nul permis pour un document importé. Aucune colonne
nouvelle, aucun index nouveau, aucun réglage.

## 9. Sécurité, isolation, exigences produit

- **Droits** : session obligatoire, rôle `admin` seulement ; la route est refusée aux enseignants et
  aux étudiants, même responsables de filière (l'import écrit dans toute la Bibliothèque de l'école).
- **CSRF** : la route est modifiante ; la protection globale s'applique, et l'écran de BIB-09 devra
  envoyer l'en-tête comme les autres. Le corps brut n'y change rien.
- **Isolation (PLA-04)** : deux barrières, la base de l'école (D-01) et le préfixe `ecoles/<école>/`
  de BIB-05. Un cours d'une autre école est introuvable, donc refusé ; aucune clé n'est construite
  depuis une donnée du client.
- **Archive hostile** : type de contenu imposé, bornes (§ 6.4), rien sur disque, aucune exécution,
  aucune archive dans l'archive (extension refusée). Chaque entrée est **lue en flux et comptée**, et
  **la taille annoncée dans l'en-tête n'est jamais crue** : une bombe ZIP est arrêtée à 20 Mo par
  entrée, ou à 500 Mo cumulés, avant d'occuper la mémoire du serveur. Un contenu qui ne porte pas la
  signature de son extension est refusé par `verifierDocument`.
- **Relecture** : ce lot ouvre une surface de dépôt d'archives ; le coordinateur l'a dit, la
  **relecture de cette section revient au chef**, qui la reçoit résumée par le coordinateur.
- **EP-5, neutralité** : aucun nom d'école, de pays ni de domaine dans le code ; le préfixe vient du
  contexte.
- **EP-13, envois sortants** : **aucun envoi nouveau**. MinIO est dans l'installation. Donc
  `docs/envois-sortants.md` n'est pas touché, et le plan le dit au lieu de le laisser deviner.
- **EP-16** : tous les messages (refus compris) sont des chaînes du serveur ; les écrans de BIB-09 les
  traduiront. Aucun texte d'écran dans ce lot.

## 10. Tests

| Cas | Ce qui est prouvé |
|---|---|
| Rangement, cas par cas (`tests/utils`) | un chemin par filière et module ; module d'une autre filière ; profondeur ; entrées ignorées ; type absent |
| Import nominal, une école | trois documents écrits, trois objets sous `ecoles/<école>/bibliotheque/`, statut `publie`, auteur nul, titre sans extension |
| **Deux écoles** | l'import dans A ne crée rien dans B ; le même chemin et le même contenu dans B est un document **de B** |
| Rejeu | deuxième envoi de la même archive : `crees` 0, `deja_presents` 3, **aucun objet déposé de plus** (le faux S3 compte les appels) |
| Erreurs volontaires | archive mêlant un `.txt`, un `.pdf` au contenu faux, un module inconnu, un fichier de 21 Mo et deux fichiers valides : deux créés, quatre refus nommés, rien d'autre écrit |
| Bornes | archive de plus de 20 Mo → 413 sans lecture ; 301 entrées → 400 avec le motif |
| **Bombe ZIP** | une entrée dont l'en-tête annonce 1 Ko et qui en contient 25 Mo (helper `zipMenteur.js`) : refusée en cours de lecture, motif « Fichier trop volumineux », l'import continue avec les autres entrées et la mémoire ne dépasse pas une entrée |
| **Mémoire** | trois entrées, lecture et dépôt observés (`tests/utils/importArchive.test.js`) : la deuxième entrée n'est lue qu'après le dépôt de la première, et au dépôt de chaque entrée le total lu ne couvre que les entrées déjà déposées |
| **Durée** | un import de 300 petits fichiers sur le faux S3, chronométré : la durée est écrite dans la PR et comparée aux 60 s du mandataire (§ 6.4) ; si elle s'en approche, la borne d'entrées baisse |
| Droits | sans session → 401 ; étudiant ou enseignant → 403 ; stockage non configuré → 503 sans ligne écrite |

Les tests de `backend/tests/integration/` suivent le motif de `bibliothequeDeuxEcoles.test.js` :
`creerEtablissement`, `dansEtablissement`, `configurerS3DeTest`, `installerFauxS3`. L'archive de test
est construite avec JSZip dans le test, comme `tests/helpers/supports.js` le fait déjà.

Aucun test existant n'est modifié.

## 11. Étapes de livraison

1. **Ce plan**, commité seul, au coordinateur.
2. Après accord : `chemin.js` et ses tests (la règle, sans archive).
3. `archive.js` et ses tests (JSZip entrée par entrée en flux, bornes, bombe ZIP, entrées ignorées).
4. `importer.js` (orchestration, idempotence) et le test d'intégration nominal, avec la **mesure de
   durée** de 300 petits fichiers, écrite dans la PR.
5. Route, contrôleur, une ligne dans `app.js` ; les tests de droits, de bornes et de deux écoles.
6. Recoupement de `main` quand BIB-06 est fusionnée, puis PR ; la ligne BIB-11 du module BIB et la
   fiche de session dans la même PR.

## 12. Risques et retour arrière

| Risque | Réponse |
|---|---|
| Mémoire d'une grande archive | 20 Mo d'archive au plus, **une entrée à la fois lue en flux** (20 Mo) et 500 Mo cumulés (§ 6.4) : la mémoire ne suit pas la taille annoncée |
| Bombe ZIP | l'en-tête peut mentir ; le compteur d'octets du flux, jamais l'en-tête, arrête l'entrée (§ 6.4), avec un test dédié (§ 10) |
| Requête longue (300 dépôts S3) | import en série, borne d'entrées mesurée (§ 10) et comparée aux 60 s du mandataire ; au-delà, une file de tâches, hors de ce lot |
| Le même contenu servi dans deux modules | refusé, et écrit (§ 6.3) : la règle est simple, sa limite est dite |
| Un import à moitié fait | sans gravité : le rejeu ne double rien et reprend les refus |
| BIB-06 pas encore fusionnée | BIB-11 ne dépend que de BIB-05, sur `main` ; seule la PR attend, pour ne pas se mêler à l'API |

Retour arrière : une route, un contrôleur, un dossier de service, une ligne dans `app.js`, les tests.
Rien en base. Les documents déjà importés restent ; ils se suppriment par l'écran de BIB-09.

## 13. Hors périmètre

- L'écran d'import (BIB-09), les droits fins par filière, la modération.
- La reprise de StudyLib (BIB-08) : elle a sa propre référence `studylib:<uuid>`.
- La mise à jour d'un document déjà importé : c'est un nouveau document (§ 6.3), et le retrait de
  l'ancien reste un geste de BIB-09.
- Une file de tâches, un journal d'import en base, la reprise d'un import interrompu.
- Le doublon entre un document **déposé à la main** et le même contenu importé (§ 6.3) : il faudrait
  une clé par contenu pour tous les dépôts, donc un changement de BIB-05.
- Tout autre format d'archive (`tar`, `7z`) et tout accès réseau à un dossier en ligne.
