# Bibliothèque — contrat d'API des documents (BIB-06, lot B3)

## Liens de l'école (S3)

Toutes les opérations demandent une session de l'école. La consultation affiche les liens actifs de toute l'école et ceux des publics correspondant aux rôles métier actifs du compte. Le public enseignants inclut les intervenants. La Bibliothèque éteinte répond 503 aux comptes autorisés. Les réponses sont privées et ne sont pas mises en cache.

| Opération | Succès | Accès |
|---|---|---|
| `GET /api/bibliotheque/liens` | 200 et liste paginée des liens actifs du public | Compte connecté |
| `GET /api/bibliotheque/gestion/liens` | 200 et liste paginée de tous les liens de l'école | Droit `bibliotheque.liens.ecrire` |
| `POST /api/bibliotheque/gestion/liens` | 201 et lien créé, publié | Même droit et CSRF web |
| `PATCH /api/bibliotheque/gestion/liens/:uid` | 200 et lien mis à jour | Même droit et CSRF web |

Les listes trient par titre, puis par `uid`. `page` et `limit` sont des entiers positifs. La première page contient jusqu'à 25 éléments par défaut, avec un maximum de 50 par page. La réponse contient `data` et `pagination` (`page`, `limit`, `total`, `totalPages`, `hasNext`, `hasPrev`). Le total de consultation tient compte du public.

La consultation expose `uid`, `titre`, `adresse`, `description` et `public_vise`. La gestion ajoute `actif`, `cree_le` et `modifie_le`. Le POST attend un titre (200 caractères au plus), une adresse HTTPS absolue (2 048 caractères au plus) et le public `tous`, `etudiants` ou `enseignants`. La description est facultative (2 000 caractères au plus). Le PATCH modifie les champs fournis et accepte aussi `actif` (booléen) pour retirer ou réactiver un lien.

Une entrée invalide répond 400, une session absente ou expirée 401, et un droit manquant 403. Un `uid` absent de la base courante répond 404. L'école provient de la session et du contexte de la requête. Le client affiche le domaine et ouvre l'adresse à la demande.

**Objet** : l'API HTTP des documents de la Bibliothèque. Le contrat est écrit **avant** le serveur, comme l'impose la règle « le contrat d'abord » ([plan/README.md](../plan/README.md), § 5) : les écrans web (BIB-09), l'application (BIB-10) et l'import (BIB-11) écrivent contre ce document, pas contre le code.

**État** : BIB-05 (fusionné) a livré les trois tables (`DocumentsBibliotheque`, `NotesDocuments`, `TelechargementsDocuments`), les modèles de `backend/models/bibliotheque.js` et le stockage MinIO par école (`backend/services/bibliotheque/`). BIB-06 apporte le routeur `backend/routes/bibliothequeRoutes.js`, monté sur `/api/bibliotheque`, et les règles de droits. **Aucune migration** : le modèle de BIB-05 porte déjà le statut de modération (`statut`, `id_user_moderateur`, `modere_le`, `motif_refus`) et la note agrégée (`note_moyenne`, `nombre_notes`) ; le numéro 0107 réservé n'est pas employé.

**Fiche du module** : [BIB · Bibliothèque](../plan/modules/BIB-bibliotheque.md), fonctions BIB-06, critère de « terminé » et exigence N3.

## 1. Conventions

- **Base** : `/api/bibliotheque`. Toutes les routes demandent un compte Planner connecté (`authenticateToken`), cookie ou `Authorization: Bearer`. Sans compte : 401.
- **CSRF** : les méthodes modifiantes (POST, PUT, DELETE) exigent l'en-tête `X-CSRF-Token` de la session, comme le reste de l'API.
- **Erreurs** : format commun de [ERREURS.md](ERREURS.md) — `{ message, code, violations? }`. Aucun code nouveau n'est introduit : les cas de ce contrat prennent le code de leur statut (`REQUETE_INVALIDE`, `INTROUVABLE`, `CONFLIT`, `TROP_VOLUMINEUX`, `INTERDIT`, `INDISPONIBLE`, `SERVICE_EXTERNE`, `TROP_DE_REQUETES`).
- **École** : une école = une base et un préfixe de stockage (D-01). Une route ne prend **jamais** l'école en paramètre. Un document d'une autre école **n'existe pas** : 404, jamais 403 — un 403 dirait qu'il existe.
- **Identifiant** : seul l'`uid` (UUID, 36 caractères) sort de l'API. Les numéros internes (`id_document`) ne sont jamais exposés ; un `uid` mal formé répond 404 comme un `uid` inconnu.
- **Pagination** : `page` (≥ 1, défaut 1) et `limit` (1 à 50, défaut **12**, la valeur du mobile). Toute liste rend `{ data: [...], pagination: { page, limit, total, totalPages, hasNext, hasPrev } }`.
- **Poids** : `fichier.taille` est en **octets**, présent dans la liste comme dans le détail. L'écran affiche le poids à partir de là, **avant** tout téléchargement (N3).
- **Portée** : cette API ne sert que la Bibliothèque de l'école (`portee = "ecole"`). Les documents déposés depuis l'espace de cours (`portee = "classe"`) n'y apparaissent et n'y répondent jamais : BIB-07 les sert sur le service interne.

## 2. Droits par rôle

Trois rôles existent en base : `admin`, `enseignant`, `etudiant`.

| Action | etudiant | enseignant | admin |
|---|---|---|---|
| Lister, filtrer, rechercher, lire un document **publié** | oui | oui | oui |
| Lire un document **en attente** ou **refusé** | le sien | oui | oui |
| Déposer un document | oui → `en_attente` | oui → `publie` | oui → `publie` |
| Voir ses dépôts (tous statuts) | oui | oui | oui |
| Retirer un document | le sien | le sien | tout document de l'école |
| File de modération et décision | non (403) | oui | oui |
| Noter de 1 à 5 | oui | oui | oui |
| Télécharger | oui | oui | oui |

Deux règles s'ajoutent :

- **On ne note pas son propre document** (409), ni un document qui n'est pas publié (409).
- **Un document non lisible par vous est un 404**, jamais un 403 : c'est la même réponse que pour un document d'une autre école, et elle n'apprend rien.

La modération est ouverte à **tous les enseignants de l'école**, pas seulement à l'enseignant du cours : les dépôts en attente sont ceux des étudiants, et une file réservée au titulaire du cours resterait sans personne dès qu'un cours n'a pas d'enseignant affecté. L'administration peut tout décider. Cette règle est propre à BIB-06 et se resserrera si le chef le demande.

## 3. Les neuf routes

| Méthode | Chemin | Rôle | Objet |
|---|---|---|---|
| GET | `/api/bibliotheque/documents` | tous | liste, filtres, recherche, tri |
| GET | `/api/bibliotheque/documents/:uid` | tous | détail d'un document lisible |
| GET | `/api/bibliotheque/documents/:uid/telechargement` | tous | lien signé, poids, empreinte |
| POST | `/api/bibliotheque/documents` | admin, enseignant, etudiant | dépôt, corps binaire |
| GET | `/api/bibliotheque/mes-depots` | tous | ses propres dépôts, tous statuts |
| DELETE | `/api/bibliotheque/documents/:uid` | auteur, admin | retrait définitif |
| GET | `/api/bibliotheque/moderation` | admin, enseignant | file d'attente |
| POST | `/api/bibliotheque/documents/:uid/moderation` | admin, enseignant | publier ou refuser |
| PUT | `/api/bibliotheque/documents/:uid/note` | tous | noter de 1 à 5 |

## 4. La vue d'un document

Toutes les routes qui rendent un document rendent cette vue, sans exception :

```json
{
  "uid": "3f1d6a52-8f1b-4c2e-9d47-0f3a6c5b8e21",
  "titre": "Chapitre 2 : les arbres binaires",
  "description": "Cours et exercices corrigés.",
  "type": "cours",
  "annee_concernee": 2026,
  "statut": "publie",
  "portee": "ecole",
  "cours": { "id_cours": 12, "code_cours": "INF-201", "nom_cours": "Algorithmique", "id_filiere": 3, "nom_filiere": "Filière A" },
  "auteur": { "id_user": 41, "nom": "Bennani", "prenom": "Amina" },
  "fichier": {
    "nom": "arbres.pdf",
    "type_mime": "application/pdf",
    "taille": 184320,
    "empreinte_sha256": "9f2c0b1e5d7a4c3f8b6e2d1a0c9f7e4b3a5d8c6f1e2b4a7d9c0f3e5b7a1d2c4e"
  },
  "note": { "moyenne": 4.2, "nombre": 7, "ma_note": 4 },
  "telechargements": 23,
  "mine": false,
  "depose_le": "2026-12-01T09:12:00.000Z",
  "modifie_le": "2026-12-01T09:12:00.000Z",
  "modere_le": null,
  "motif_refus": null
}
```

- `auteur` est `null` pour un document importé sans auteur (reprise BIB-08, import BIB-11).
- `note.ma_note` est `null` si le compte n'a pas noté ; `note.moyenne` vaut `0` tant qu'aucune note n'existe, `note.nombre` vaut `0`.
- `motif_refus` n'est rempli que pour un document refusé.
- `mine` dit si le compte connecté est l'auteur — l'écran s'en sert pour proposer « Retirer ».

## 5. Liste et recherche

```http
GET /api/bibliotheque/documents?q=arbres&type=cours&id_cours=12&annee=2026&tri=note&page=2
```

Seuls les documents **publiés** de l'école sont listés (`statut = "publie"`, `portee = "ecole"`).

| Paramètre | Valeurs | Effet |
|---|---|---|
| `q` | 2 à 100 caractères | titre **ou** description contient le texte (insensible à la casse) |
| `type` | `cours`, `td`, `tp`, `examen`, `exercice`, `article` | filtre sur le type |
| `id_cours` | entier | filtre sur le cours |
| `id_filiere` | entier | filtre sur la filière du cours |
| `annee` | entier, 2000 à 2100 | filtre sur `annee_concernee` |
| `tri` | `recent` (défaut), `note`, `telechargements`, `titre` | `recent` : dépôt le plus récent d'abord ; `note` : meilleure moyenne d'abord, puis nombre de notes ; `telechargements` : le plus téléchargé d'abord ; `titre` : ordre alphabétique |
| `page`, `limit` | voir § 1 | pagination |

Un paramètre inconnu est ignoré ; une valeur hors de la table est une 400 `REQUETE_INVALIDE` (un filtre mal orthographié renverrait sinon toute la Bibliothèque sans le dire).

```json
{ "data": [ /* vues */ ], "pagination": { "page": 2, "limit": 12, "total": 31, "totalPages": 3, "hasNext": true, "hasPrev": true } }
```

## 6. Détail

```http
GET /api/bibliotheque/documents/3f1d6a52-8f1b-4c2e-9d47-0f3a6c5b8e21
```

200 avec la vue, ou 404 si le document est absent, d'une autre école, d'une portée `classe`, ou non lisible par le compte (en attente ou refusé d'un autre auteur, pour un étudiant).

## 7. Dépôt

```http
POST /api/bibliotheque/documents?nom=arbres.pdf&titre=Chapitre%202&type=cours&id_cours=12&annee_concernee=2026
Content-Type: application/pdf
X-CSRF-Token: …
<octets du fichier>
```

Le corps est **le fichier seul**. Planner n'a pas de lecteur multipart : les métadonnées passent par la chaîne de requête, comme la pièce jointe d'une annonce (`PUT /api/annonces/:id/piece-jointe`). Le routeur lit le corps par `express.raw({ type, limit })`, jamais par `multer` ; au-delà de la limite, la réponse est **413 avant toute lecture en base**.

| Paramètre | Obligatoire | Règle |
|---|---|---|
| `nom` | oui | nom d'origine du fichier, normalisé par `utils/fichiers.js` (`nomSur`) |
| `titre` | oui | 1 à 200 caractères après suppression des espaces de bord |
| `type` | oui | `cours`, `td`, `tp`, `examen`, `exercice`, `article` |
| `id_cours` | oui | un cours **de l'école** ; sinon 400 « Choisissez un cours de l'école » |
| `description` | non | 2 000 caractères au plus |
| `annee_concernee` | non | entier de 2000 à 2100 |

- **Type de fichier** : PDF, Word (`.doc`, `.docx`) ou PowerPoint (`.ppt`, `.pptx`), reconnu par le `Content-Type` **et** par la signature des premiers octets. Un autre type, ou un contenu qui ne correspond pas au type annoncé : 415.
- **Taille** : 20 Mo au plus (règle de StudyLib). Au-delà de 20 Mo + 1 Ko, `express.raw` répond 413 « Document : 20 Mo au plus » ; entre 20 Mo et 20 Mo + 1 Ko, la vérification du fichier répond le même 413. Message identique dans les deux cas.
- **Statut** : `publie` pour l'administration et l'enseignant, `en_attente` pour l'étudiant (modération).
- **Portée** : toujours `ecole`. Un paramètre `portee` est ignoré ; le dépôt d'une classe passe par l'espace de cours (BIB-07).
- **Débit** : 30 dépôts par heure et par compte, puis 429.
- **Réponse** : 201 avec la vue du document créé.

## 8. Mes dépôts

```http
GET /api/bibliotheque/mes-depots?statut=en_attente&page=1
```

Les documents dont le compte est l'auteur, **tous statuts**, du plus récent au plus ancien. Filtre `statut` facultatif : `en_attente`, `publie`, `refuse`. Mêmes objets de pagination que la liste. L'administration voit ici **ses** dépôts, pas ceux de l'école : la vue d'ensemble est la liste, la modération a sa file.

## 9. Retrait

```http
DELETE /api/bibliotheque/documents/3f1d6a52-…
```

204 sans corps. L'auteur retire son document ; l'administration retire n'importe lequel. Le retrait est **définitif** : la ligne, ses notes et ses téléchargements partent (cascade en base), puis le fichier du stockage. Si le stockage refuse la suppression, rien n'est supprimé et la réponse est 502.

Un autre enseignant, ou un étudiant sur le document d'un autre : **404**, comme un document inexistant.

## 10. Modération

```http
GET  /api/bibliotheque/moderation?page=1
POST /api/bibliotheque/documents/3f1d6a52-…/moderation
{ "decision": "publier" }
```

- La file rend les documents `en_attente` de l'école, **du plus ancien au plus récent** (une file se traite dans l'ordre d'arrivée), avec la vue complète et l'auteur.
- `decision` vaut `publier` ou `refuser`. Pour un refus, `motif` est obligatoire (3 à 500 caractères) : il sera lu par l'auteur.
- La décision pose `statut`, `id_user_moderateur` et `modere_le` ; un refus pose aussi `motif_refus`. Une nouvelle décision sur le même document remplace la précédente tant qu'il est `en_attente`.
- Un document qui n'est plus `en_attente` (déjà publié ou refusé) : 409 `CONFLIT` « Ce document n'attend pas de décision ».
- Réponse : 200 avec la vue du document décidé.
- Un étudiant sur ces deux routes : 403 `INTERDIT` (le rôle, pas l'existence, est en cause ; il n'apprend rien d'un document précis).

## 11. Note de 1 à 5

```http
PUT /api/bibliotheque/documents/3f1d6a52-…/note
{ "note": 4 }
```

- `note` : entier de 1 à 5. Hors de là (0, 6, 2.5, texte) : 400 `REQUETE_INVALIDE`.
- Un compte a **une seule** note par document : un second envoi remplace la sienne, il n'en ajoute pas.
- `note_moyenne` et `nombre_notes` du document sont recalculés dans la même transaction que l'écriture de la note.
- Réponse : `{ "note": { "moyenne": 4.2, "nombre": 7, "ma_note": 4 } }`.
- Noter son propre document, ou un document non publié : 409 `CONFLIT`.

## 12. Téléchargement, poids et reprise (N3)

```http
GET /api/bibliotheque/documents/3f1d6a52-…/telechargement
```

```json
{
  "url": "https://fichiers.exemple/planner/ecoles/…?X-Amz-Signature=…",
  "expire_dans": 300,
  "nom": "arbres.pdf",
  "type_mime": "application/pdf",
  "taille": 184320,
  "empreinte_sha256": "9f2c0b1e…"
}
```

Réponse en `Cache-Control: no-store` (le lien est court et personnel). Rien n'est servi par l'API : le compte reçoit une URL signée de 5 minutes et télécharge **directement dans le stockage** ; le routeur ne voit jamais les octets.

**Le poids avant le téléchargement** : `taille` est déjà dans la liste et le détail (§ 4). L'écran affiche « 180 Ko » avant de demander le lien ; l'appel ci-dessus ne transfère aucun octet du document.

**La reprise après une coupure** — comment elle marche, dès aujourd'hui côté stockage, et ce que les écrans en feront (BIB-09 pour le web, BIB-10 pour le mobile) :

- l'URL signée répond `Content-Length` (taille exacte), `Accept-Ranges: bytes` et un `ETag` ;
- le client qui a déjà reçu les *N* premiers octets redemande la même URL avec `Range: bytes=N-` ; le stockage répond **206** avec `Content-Range: bytes N-…/…` et le reste du fichier ;
- le client envoie aussi `If-Range: <ETag>` : si le fichier a changé entre-temps, il reçoit le fichier entier (200) au lieu d'un raccord faux ;
- après assemblage, le client compare l'empreinte du fichier reçu à `empreinte_sha256` : si elle diffère, le téléchargement est repris depuis zéro plutôt que gardé à moitié ;
- si le lien expire pendant la reprise (5 minutes), le client redemande un lien et reprend à l'octet près : le \( N \) déjà reçu ne dépend pas de l'URL ;
- le compteur `telechargements` et le journal (`TelechargementsDocuments`, compte et date, sans IP) s'écrivent **une fois, à la délivrance du lien** : une reprise ne compte pas un second téléchargement.

Le serveur n'a donc rien de plus à faire pour la reprise ; ce qui reste, c'est l'écran (BIB-09, BIB-10), et ce contrat lui dit exactement sur quoi s'appuyer.

## 13. Codes d'erreur

| Cas | Statut | Code |
|---|---|---|
| compte absent ou session expirée | 401 | `NON_AUTHENTIFIE` |
| rôle sans droit sur la route (file, décision) | 403 | `INTERDIT` |
| document absent, d'une autre école, d'une portée `classe`, ou non lisible | 404 | `INTROUVABLE` |
| champ manquant, type inconnu, entier attendu, note hors de 1 à 5 | 400 | `REQUETE_INVALIDE` |
| type de fichier refusé, contenu qui ne correspond pas au type annoncé | 415 | `REQUETE_INVALIDE` |
| fichier au-delà de 20 Mo | 413 | `TROP_VOLUMINEUX` |
| décision sur un document qui n'attend plus | 409 | `CONFLIT` |
| note sur son propre document, ou sur un document non publié | 409 | `CONFLIT` |
| plus de 30 dépôts en une heure | 429 | `TROP_DE_REQUETES` |
| stockage non configuré (`S3_*` absents) | 503 | `INDISPONIBLE` |
| stockage qui ne répond pas | 502 | `SERVICE_EXTERNE` |

## 14. Ce que ce contrat ne couvre pas

- **La portée `classe`** (dépôt et lecture depuis l'espace de cours) : BIB-07, sur le service interne. Ces documents répondent 404 ici.
- **Les écrans** : BIB-09 (web) et BIB-10 (mobile) ; la reprise du § 12 y est mise en œuvre.
- **L'import de dossiers** : BIB-11 emploie `enregistrerDocument` avec `origine` ; aucune route d'import n'est ajoutée ici.
- **La reprise de StudyLib** : BIB-08, qui garde l'`uid` d'origine et l'origine `studylib:<uid>`.
- **Le partage public** : il n'y a pas de lien sans compte. Un document de la Bibliothèque se lit avec un compte Planner de l'école.
- **La génération de quiz depuis un document** : BIB-04.

## 15. Décisions prises dans ce lot

Elles sont aussi dans le corps de la PR ; elles se rediscutent sans toucher au code des écrans.

1. **Pas de migration** : BIB-05 portait déjà tout (statut, modérateur, date, motif, moyenne, nombre de notes). 0107 reste libre.
2. **404 plutôt que 403 partout où un document est en cause**, y compris pour un document d'un autre auteur : l'existence d'un dépôt en attente n'est pas une information publique.
3. **Modération ouverte à tous les enseignants de l'école**, pas au seul titulaire du cours (§ 2).
4. **Métadonnées du dépôt en chaîne de requête**, corps = fichier seul : même pattern que la pièce jointe d'une annonce, et aucun lecteur multipart à introduire.
5. **On ne note pas son propre document**, et on ne note qu'un document publié.
6. **La vue d'un document est la même partout** (`mine`, `note.ma_note` calculés pour le compte appelant) : un seul objet à apprendre pour les trois écrans.
7. **L'API ne sert que la portée `ecole`** ; c'est BIB-07 qui traitera `classe`.
