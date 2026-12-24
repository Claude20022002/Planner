# API des documents vérifiables (DOC-01, DOC-02, DOC-03 et MOB-23 7a)

Conception : [doc-01-certificats.md](../conception/documents/doc-01-certificats.md) et
[doc-02-diplomes.md](../conception/documents/doc-02-diplomes.md) (visa du 30 novembre 2026) ;
[doc-03-demandes.md](../conception/documents/doc-03-demandes.md) pour les demandes (validé le 9 décembre 2026).
Règles partagées par le serveur, le site et l'application : `shared/documents.js`.
Format des erreurs : [ERREURS.md](ERREURS.md) — un écran réagit au `code`, jamais au texte du `message`.

Base : `/api/documents`. Toutes les routes ci-dessous exigent une session **sauf** la vérification publique.

| Route | Méthode | Qui | Rôle |
|---|---|---|---|
| `/api/documents/verification/:code` | GET | sans compte | vérifier un document par son code |
| `/api/documents/modeles` | GET | administration | les modèles de l'école |
| `/api/documents/modeles` | POST | administration | créer un modèle |
| `/api/documents/modeles/:id` | PUT | administration | modifier un modèle |
| `/api/documents` | GET | administration, étudiant | le registre (tout, ou ses documents) |
| `/api/documents` | POST | administration | délivrer un document |
| `/api/documents/releves-academiques` | POST | scolarité (`notes.releve.delivrer`) | délivrer le relevé de notes d'une publication active |
| `/api/documents/:id` | GET | administration, ou la personne concernée | un document du registre |
| `/api/documents/:id/revocation` | POST | administration | révoquer un document (DOC-02) |
| `/api/documents/:id/archive` | POST | administration | (re)déposer l'archive HTML (DOC-02) |
| `/api/documents/:id/archive` | GET | administration | relire l'archive HTML (DOC-02) |

L'administration écrit les modèles et délivre les documents classiques (DOC-01 Q4). La scolarité
délivre les relevés académiques sous le droit nommé `notes.releve.delivrer`. L'étudiant relit ses
propres documents. Un document hors de son accès répond **404**.

## Vérification publique

```
GET /api/documents/verification/AB12-CD34-EF56
```

Sans compte, montée avant CSRF. Réponse `Cache-Control: no-store`, `X-Robots-Tag: noindex`.
Limite : **60 vérifications par quart d'heure et par adresse** (réponse 429 au-delà).

Le code saisi est normalisé (majuscules, tirets replacés) ; illisible ou inconnu, la réponse est la
même : `{ "statut": "invalide" }`.

```json
{
  "statut": "valide",
  "champs": {
    "type": "certificat_scolarite",
    "titre": "Certificat de scolarité",
    "ecole.nom": "École Exemple",
    "personne.nom": "El Amrani",
    "personne.prenom": "Karim",
    "personne.numero_etudiant": "E-2099-014",
    "personne.niveau": "3A",
    "annee": "2099/2100",
    "delivre_le": "2099-03-15",
    "code": "AB12-CD34-EF56",
    "texte": "L'établissement École Exemple atteste que…"
  }
}
```

Les états possibles, dans l'ordre où le serveur les évalue :

| `statut` | Sens |
|---|---|
| `invalide` | aucun document ne porte ce code (ou code illisible) |
| `altéré` | le contenu enregistré ne correspond plus à son sceau |
| `revoque` | l'école a révoqué le document (DOC-02) |
| `remplace` | un document plus récent a pris sa suite |
| `expire` | la validité du modèle est passée |
| `valide` | le registre porte ce document à l'identique |

`champs` n'est présent que pour un document au sceau intact (pas pour `invalide` ni `altéré`),
**y compris révoqué, remplacé ou expiré** : le tiers voit toujours ce que le papier porte, avec le
statut qui dit quoi en faire. `revoque_le` (date, `AAAA-MM-JJ`) accompagne le statut `revoque` ; le
motif de révocation, lui, ne sort jamais vers le public.

`champs` **ne contient jamais** ce que le papier ne montre pas : ni identifiant interne, ni statut, ni
empreinte, ni motif de révocation. Les clés publiées sont l'intersection de la liste autorisée par le
modèle (`champs_publics`, DOC-02) et des variables réellement imprimées (`champsImprimes`,
`champsPublies` dans `shared/documents.js`). Une liste vide ne publie aucun champ : la page ne montre
alors que le statut.

Pour un relevé académique, les seules clés publiques sont les champs approuvés par le modèle et
imprimés sur le document. L'année et le semestre peuvent en faire partie. Le texte du modèle,
les lignes, les moyennes, les crédits et la décision restent dans le relevé privé.

## Délivrance du relevé académique

`POST /api/documents/releves-academiques` reçoit `id_contexte`, `id_publication`, `id_etudiant`
et, facultativement, `id_modele` (modèle actif de type `releve`). En son absence, le premier
modèle actif de ce type par identifiant est utilisé. Le modèle standard de relevé d'inscription
utilise un titre et un corps adaptés à la délivrance académique. Les modèles d'école gardent
leurs réglages de validité et de champs publics.

La route vérifie `notes.releve.delivrer`, CSRF en session navigateur, la portée du contexte et
l'inscription de l'étudiant dans la publication active. Un résultat manquant, une publication
hors de ce contexte ou devenue inactive et un modèle indisponible répondent 404. La réponse
privée (201) contient le document délivré, son code et `releve_academique`, qui conserve l'année,
le semestre, les libellés, les moyennes et crédits des modules, les totaux et la décision.

Une nouvelle demande pour le même résultat publié et le même modèle retrouve le document
existant. La délivrance, son lien et la trace sont enregistrés ensemble. À la republication, les
relevés encore délivrés liés à la publication remplacée sont révoqués dans la transaction qui
active la nouvelle publication. Délivrer à partir de celle-ci produit un nouveau code.

## Modèles

```
GET /api/documents/modeles
```

```json
{ "data": [
  { "id": 1, "type": "certificat_scolarite", "titre": "Certificat de scolarité",
    "corps": "L'établissement {{ecole}} atteste que {{prenom}} {{nom}}…",
    "demandable": false, "validite_jours": null, "delai_jours": null, "actif": true,
    "champs_publics": ["type", "titre", "ecole.nom", "personne.nom", "personne.prenom", "delivre_le", "code", "texte"],
    "cree_le": "2026-12-06T09:00:00.000Z", "modifie_le": "2026-12-06T09:00:00.000Z" }
] }
```

```
POST /api/documents/modeles
PUT  /api/documents/modeles/:id
```

Une école neuve n'a aucun modèle en base : le premier `GET` de l'administration pose le jeu de
départ (certificat de scolarité, attestation d'assiduité, relevé d'inscription, diplôme de fin de
cycle — textes neutres, `demandable: false`, désactivables). L'opération est idempotente : une
seconde lecture ne double rien, et des modèles déjà écrits par l'école ne sont jamais remplacés.

Corps : `{ code_type, titre, corps_modele, validite_jours?, delai_jours?, demandable?, actif?, champs_publics? }`. En
`PUT`, seuls les champs fournis changent, et le résultat est revalidé. `validite_jours` vide ou
`null` : le document n'expire pas.

- `code_type` : `certificat_scolarite`, `attestation`, `releve` ou `diplome` ;
- `titre` : 3 à 150 caractères ; `corps_modele` : 20 à 8 000 caractères ; `validite_jours` : 1 à 3 650 ;
- `delai_jours` (DOC-03) : délai indicatif de traitement d'une demande, 1 à 365 jours, ou vide ; montré
  à l'étudiant qui demande, rien d'affiché sans valeur. `demandable: true` ouvre le modèle aux demandes ;
- variables du corps : `nom`, `prenom`, `numero_etudiant`, `niveau`, `filiere`, `mention`, `annee`,
  `date_delivrance`, `ecole`, `titre`. Une variable inconnue ou vide ne laisse rien sur le papier.
- `champs_publics` (DOC-02) : liste ordonnée de clés que la page publique a le droit de montrer,
  prises parmi `type`, `titre`, `ecole.nom`, `personne.nom`, `personne.prenom`,
  `personne.numero_etudiant`, `personne.niveau`, `filiere`, `mention`, `annee`, `delivre_le`, `code`,
  `texte`. Absente à la création : les clés que le papier imprime. Absente en `PUT` : la liste de
  l'école ne change pas. Vide : plus aucun champ publié.

Erreurs : `400 MODELE_INVALIDE` (le message nomme le premier manque), `404` modèle introuvable,
`403` réservé à l'administration.

## Registre

```
GET /api/documents?id_user=12&statut=delivre&type=attestation&code=AB12-CD34-EF56
```

Tous les filtres sont facultatifs ; `id_user` n'est lu que pour l'administration. Au plus **200**
documents, du plus récent au plus ancien.

```json
{ "data": [
  { "type": "certificat_scolarite",
    "ecole": { "nom": "École Exemple", "nom_court": "EX" },
    "personne": { "nom": "El Amrani", "prenom": "Karim", "numero_etudiant": "E-2099-014", "niveau": "3A" },
    "titre": "Certificat de scolarité",
    "filiere": null, "mention": null, "annee": "2099/2100",
    "texte": "L'établissement École Exemple atteste que…",
    "delivre_le": "2099-03-15", "code": "AB12-CD34-EF56",
    "champs": ["type", "titre", "ecole.nom", "personne.nom", "personne.prenom", "delivre_le", "code", "texte"],
    "id": 7, "id_modele": 1, "statut": "delivre", "expire_le": null, "revoque_le": null,
    "cree_le": "2099-03-15T10:00:00.000Z" }
] }
```

`GET /api/documents/:id` rend un seul de ces objets (administration, ou la personne concernée).

## Délivrance

```
POST /api/documents
{ "id_modele": 1, "id_user": 12, "filiere": "Génie informatique", "mention": "" }
```

Réponse **201** : l'objet du registre ci-dessus, avec son `code` et son `texte` rendus. Le serveur
fige le contenu (identité, école, texte, date, code), le scelle (HMAC-SHA-256 sur la sérialisation
canonique, clé `DOCUMENTS_CLE_HMAC` du serveur) et attribue un code unique dans la base de l'école.
**Un document délivré ne se modifie pas** : toute correction passera par un nouveau document
(`statut` `remplace`, DOC-02).

Le nom de la personne est **copié** dans le contenu : après une anonymisation du compte, le document
reste vérifiable sous le nom qu'il porte (plan, Q14).

Erreurs :

| Statut | `code` | Quand |
|---|---|---|
| 400 | `DOCUMENT_INVALIDE` | la personne visée n'est pas un étudiant, ou un champ saisi est trop long |
| 403 | — | appelant qui n'est pas de l'administration |
| 404 | — | modèle inconnu ou désactivé, personne inconnue |
| 409 | `COMPTE_ANONYMISE` | le compte a été anonymisé : rien ne lui est plus délivré |
| 503 | `CODE_INDISPONIBLE` | aucun code libre n'a pu être attribué (course entre deux guichets) |

## Révocation (DOC-02)

```
POST /api/documents/7/revocation
{ "motif": "Erreur sur la date de délivrance" }
```

Administration seule. Réponse **200** : l'objet du registre, avec `statut` `revoque`,
`revoque_le` et, pour l'administration, `motif_revocation`. **Irréversible** : on ne « dé-révoque »
jamais, on délivre un nouveau document. La révocation ne touche ni le contenu figé, ni l'empreinte
HMAC (le statut ne fait pas partie du sceau, plan Q18) ; elle inscrit une ligne `document_revoque`
dans le journal de sécurité.

| Statut | `code` | Quand |
|---|---|---|
| 400 | `MOTIF_INVALIDE` | motif absent ou hors des bornes (5 à 500 caractères) |
| 403 | — | appelant qui n'est pas de l'administration |
| 404 | — | document inconnu |
| 409 | `DOCUMENT_DEJA_REVOQUE` | le document est déjà révoqué |
| 409 | `DOCUMENT_REMPLACE` | le document a été remplacé : il n'y a plus rien à révoquer |

## Archive (DOC-02)

```
POST /api/documents/7/archive
GET  /api/documents/7/archive
```

Administration seule. À la délivrance, le serveur rend le document figé en **HTML autonome** (styles
en ligne, aucune ressource externe) et le dépose dans le stockage objet, sous
`ecoles/<école>/documents-delivres/<id>/document.html` ; la ligne garde `cle_archive` et
`empreinte_archive` (SHA-256 du HTML). Le dépôt est **best-effort** : si le stockage ne répond pas, le
document reste délivré et vérifiable, `cle_archive` est vide, et `POST …/archive` (« archiver à
nouveau ») refait le même rendu — même clé, idempotent.

`GET …/archive` rend le HTML en pièce jointe (`Content-Disposition: attachment`), avec
`Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'`, `X-Content-Type-Options:
nosniff` et `Cache-Control: no-store`.

| Statut | `code` | Quand |
|---|---|---|
| 404 | — | document inconnu |
| 404 | `ARCHIVE_ABSENTE` | le document n'a pas encore d'archive |
| 502 | — | le stockage objet n'a pas répondu (dépôt) |
| 403 | — | appelant qui n'est pas de l'administration |

## Demandes de documents (DOC-03)

Base `/api/demandes-documents`, avec session. L'étudiant choisit un document du catalogue ou saisit
un libellé pour « Autre document ». Le droit `documents.demandes.delivrer` donne à la scolarité
l'accès à la file de son école. Les anciens comptes administrateurs qui portent le rôle `scolarite`
gardent cet accès. Les codes et modes sont partagés dans `shared/catalogueDemandes.js`.

| Route | Méthode | Qui | Rôle |
|---|---|---|---|
| `/api/demandes-documents/modeles` | GET | étudiant, scolarité | modèles demandables et actifs, chemin historique |
| `/api/demandes-documents` | POST | étudiant ou scolarité avec `id_user` (guichet) | créer une demande |
| `/api/demandes-documents` | GET | étudiant pour ses demandes, scolarité pour la file | liste |
| `/api/demandes-documents/:id` | GET | l'étudiant concerné, scolarité | une demande et sa frise |
| `/api/demandes-documents/:id/retirer` | POST | l'étudiant concerné | si `envoyee` ou `bloquee` |
| `/api/demandes-documents/:id/prendre` | POST | scolarité | `envoyee` → `en_cours` |
| `/api/demandes-documents/:id/bloquer` | POST | scolarité | `envoyee` ou `en_cours` → `bloquee`, frais depuis `en_cours` |
| `/api/demandes-documents/:id/debloquer` | POST | scolarité | `bloquee` → `en_cours` |
| `/api/demandes-documents/:id/refuser` | POST | scolarité | `envoyee`, `en_cours` ou `bloquee` → `refusee` |
| `/api/demandes-documents/:id/delivrer` | POST | scolarité, plus `notes.releve.delivrer` pour un bulletin | `en_cours` → `prete` ou `bloquee` pour frais |
| `/api/demandes-documents/:id/reprendre` | POST | scolarité | `prete` → `en_cours` pour le PDF déposé ou le guichet |
| `/api/demandes-documents/:id/fichier` | GET | l'étudiant concerné, scolarité | télécharger le PDF privé |
| `/api/demandes-documents/catalogue/reglages` | GET | administration | lire les six réglages de l'école |
| `/api/demandes-documents/catalogue/reglages/:code` | PUT | administration | modifier le réglage d'un code |

Une demande d'un autre étudiant et son fichier répondent **404**, comme une demande inexistante.
La création et la liste sont réservées aux étudiants et à la scolarité.

### États

`envoyee` → `en_cours` → `prete`. Avant `prete` : `bloquee` (motif et action attendue), puis retour à
`en_cours`, où la demande reprend sans rien refaire ; `refusee` (motif) ; `retiree` (par l'étudiant,
seulement en `envoyee` ou `bloquee`). Une demande `prete` en mode `fichier` ou `guichet` peut
revenir à `en_cours`. Chaque changement ajoute une étape à la frise.

Pour un relevé académique, les seules clés publiques sont les champs approuvés par le modèle et
imprimés sur le document. L'année et le semestre peuvent en faire partie. Le texte du modèle,
les lignes, les moyennes, les crédits et la décision restent dans le relevé privé.

## Délivrance du relevé académique

`POST /api/documents/releves-academiques` reçoit `id_contexte`, `id_publication`, `id_etudiant`
et, facultativement, `id_modele` (modèle actif de type `releve`). En son absence, le premier
modèle actif de ce type par identifiant est utilisé. Le modèle standard de relevé d'inscription
utilise un titre et un corps adaptés à la délivrance académique. Les modèles d'école gardent
leurs réglages de validité et de champs publics.

La route vérifie `notes.releve.delivrer`, CSRF en session navigateur, la portée du contexte et
l'inscription de l'étudiant dans la publication active. Un résultat manquant, une publication
hors de ce contexte ou devenue inactive et un modèle indisponible répondent 404. La réponse
privée (201) contient le document délivré, son code et `releve_academique`, qui conserve l'année,
le semestre, les libellés, les moyennes et crédits des modules, les totaux et la décision.

Une nouvelle demande pour le même résultat publié et le même modèle retrouve le document
existant. La délivrance, son lien et la trace sont enregistrés ensemble. À la republication, les
relevés encore délivrés liés à la publication remplacée sont révoqués dans la transaction qui
active la nouvelle publication. Délivrer à partir de celle-ci produit un nouveau code.

## Modèles demandables

```json
{ "data": [ { "id": 1, "type": "certificat_scolarite", "titre": "Certificat de scolarité", "delai_jours": 3 } ] }
```

### Créer

```
POST /api/demandes-documents
{ "code_catalogue": "convention_stage", "usage": "stage" }
```

Le corps contient un seul choix. `code_catalogue` accepte `convention_stage`, `attestation_inscription`,
`attestation_scolarite`, `homologation`, `bulletin` ou `attestation_reussite`. Pour « Autre document »,
envoyer `libelle`, de 1 à 200 caractères après suppression des espaces aux extrémités. `id_modele`
reste accepté pour un modèle actif et demandable du chemin historique. `usage` est facultatif et
limité à 300 caractères.

L'étudiant demande pour lui-même. Le serveur ignore un `id_user` transmis par l'étudiant. Au guichet,
la scolarité ajoute `"id_user": 12` et l'étudiant reçoit l'alerte « Demande enregistrée au guichet ».

Réponse **201** : la demande et sa frise.

```json
{ "id": 4, "etat": "envoyee", "usage": "stage",
  "motif_code": null, "motif_libelle": null, "motif_texte": null,
  "id_document": null, "guichet": false, "code_catalogue": "convention_stage",
  "libelle": null, "titre": "Convention de stage", "modele": null,
  "mode_delivrance": null, "pret_guichet_le": null, "message_delivrance": null, "fichier": null,
  "cree_le": "2099-03-15T10:00:00.000Z", "modifie_le": "2099-03-15T10:00:00.000Z",
  "etapes": [ { "etat": "envoyee", "motif_code": null, "motif_libelle": null, "motif_texte": null, "le": "2099-03-15T10:00:00.000Z" } ] }
```

La vue de la scolarité ajoute `id_user`, `etudiant` (`{ nom, prenom }`) et `exige_reglement_frais`.
Chaque étape y indique `par`, ainsi que `frais_confirmes_par` et `frais_confirmes_le` si des frais
ont été confirmés à ce geste. Ces champs sont réservés à la vue de la scolarité.

| Statut | `code` | Quand |
|---|---|---|
| 400 | `MODELE_NON_DEMANDABLE` | modèle inconnu, désactivé, ou non `demandable` |
| 400 | `DEMANDE_INVALIDE` | plusieurs choix, code inconnu, libellé invalide, usage trop long, ou étudiant manquant ou invalide au guichet |
| 404 | — | au guichet, étudiant inconnu |
| 409 | `DEMANDE_EN_DOUBLE` | une demande est déjà ouverte pour le même code, modèle ou libellé libre |
| 409 | `DEMANDES_TROP_NOMBREUSES` | l'étudiant a déjà 5 demandes ouvertes |
| 409 | `COMPTE_ANONYMISE` | le compte a été anonymisé |

### Lister

```
GET /api/demandes-documents?etat=bloquee&id_user=12
```

L'étudiant reçoit ses demandes, des plus récentes aux plus anciennes. La scolarité reçoit la
file, **des plus anciennes aux plus récentes**, filtrée par `id_user` et par `etat` : un état de la
liste, ou `ouvertes` (`envoyee`, `en_cours` et `bloquee`). Au plus 200 demandes, sans les étapes.
Un état inconnu répond `400 DEMANDE_INVALIDE`.

### Gestes de la scolarité

```
POST /api/demandes-documents/4/bloquer
{ "motif": "situation_financiere", "texte": "Passez à la scolarité régulariser votre dossier." }
```

`bloquer` et `refuser` exigent `motif`, pris dans `situation_administrative`,
`situation_financiere`, `piece_manquante` ou `autre`, et `texte`, de 5 à 500 caractères : c'est ce
que l'étudiant lit, avec le libellé du motif. **Aucun montant** ni aucune donnée financière n'est
écrit par le serveur (plan, Q7).

Réponse **200** : la demande et sa frise.

| Statut | `code` | Quand |
|---|---|---|
| 400 | `MOTIF_INVALIDE` | `motif` hors de la liste, ou `texte` absent ou hors bornes |
| 403 | `DROIT_REQUIS` ou aucun code | droit de la file ou du relevé requis, ou retrait par un compte autre que l'étudiant |
| 404 | — | demande inconnue, ou qui n'est pas celle de l'étudiant (`retirer`) |
| 409 | `ETAT_INCOMPATIBLE` | geste impossible dans l'état courant. Exemple : « Cette demande est retirée : elle ne peut pas être délivrée » |
| 404, 409 | — , `COMPTE_ANONYMISE` | à la délivrance : modèle désactivé entre-temps, compte anonymisé (erreurs de `POST /api/documents`) |

### Délivrer, télécharger et reprendre

`POST /api/demandes-documents/:id/delivrer` renvoie la demande et sa frise. Chaque demande prête
expose son `mode_delivrance`.

| Demande | Requête | Résultat |
|---|---|---|
| PDF du catalogue ou « Autre » | Corps brut `Content-Type: application/pdf`, nom dans `?nom=attestation.pdf`, jusqu'à 20 Mio | `fichier` avec `nom`, `type_mime`, `taille`, et le message « Document déposé par l'école. Il n'a pas de code de vérification. » |
| Papier du catalogue ou « Autre » | JSON `{"mode":"guichet"}` | `pret_guichet_le` indique l'instant où le papier est devenu disponible. Le message est « Prêt à retirer au guichet. Il n'a pas de code de vérification. » |
| Bulletin | JSON vide si un seul contexte est publié pour l'étudiant. Sinon envoyer son `id_contexte` | `genere`, avec `id_document` du relevé VSC-08 scellé pour l'étudiant de la demande |
| Ancien modèle | JSON avec `filiere` et `mention` facultatifs | `genere`, avec `id_document` du document scellé lu par `GET /api/documents/:id` |

Une demande PDF ou guichet garde `id_document` à `null`. La liste et le détail renvoient les
métadonnées du PDF. Le téléchargement exige une session et renvoie une pièce jointe privée
avec `Cache-Control: private, no-store`, `ETag` et `Accept-Ranges: bytes`. Une plage valide
(`Range: bytes=0-1023` par exemple) renvoie 206.

Un mode incompatible répond `400 MODE_DELIVRANCE_INVALIDE`. Un PDF invalide répond 400 et un
PDF trop grand 413. Un contexte explicite sans résultat publié pour l'étudiant répond 404.
Sans contexte explicite, zéro résultat répond `409 BULLETIN_INDISPONIBLE`, et plusieurs
contextes répondent `409 BULLETIN_CONTEXTE_REQUIS`. Une seconde délivrance de la même demande
déjà prête répond `409 ETAT_INCOMPATIBLE`.

`reprendre` efface le PDF ou la date de guichet, retire le mode, rouvre la demande et prévient
l'étudiant. Le PDF retiré répond 404. Une demande générée n'est pas reprenable et répond 409.

### Règlement des frais

L'administration lit le réglage de l'école via `GET /catalogue/reglages` sous la base DOC-03.
La réponse est `{"data":[{"code_catalogue":"bulletin","exige_reglement_frais":false},…]}`. Les
six codes sont désactivés par défaut. Pour en modifier un, envoyer
`PUT /catalogue/reglages/:code` avec `{"exige_reglement_frais":true}` ou `false`. Un code
inconnu ou une valeur non booléenne renvoie `400 REGLAGE_INVALIDE`.

Le réglage s'applique au moment de délivrer. L'étudiant peut créer la demande quel que soit le
réglage. Pour un document soumis, la scolarité confirme le règlement des échéances échues avec
`"frais_regles": true` en JSON ou `&frais_regles=true` avec le PDF brut et son `?nom=`. Le
serveur inscrit l'auteur de session et l'heure avec l'étape `prete`. Après une reprise, une
nouvelle confirmation est requise à la délivrance.

Sans confirmation, la délivrance d'un document soumis renvoie **200** avec `etat: "bloquee"`
et `motif_code: "frais"`. La scolarité peut aussi envoyer `{"motif":"frais"}` à `bloquer` sur
une demande soumise `en_cours`. La vue et l'alerte étudiantes affichent « Frais de scolarité à
régulariser auprès du service financier. » puis la scolarité débloque la même demande après
règlement. FIN-01 fournira le contrôle automatique des échéances échues.

### Alertes

Chaque geste de la scolarité crée une alerte pour l'étudiant, avec son push, et le lien
`/demandes/<id>` :

| Geste | Titre | Type |
|---|---|---|
| guichet (création) | Demande enregistrée au guichet | `info` |
| `prendre` | Demande prise en charge | `info` |
| `bloquer` | Demande bloquée (message : le libellé du motif et le texte) | `warning` |
| `debloquer` | Demande débloquée | `info` |
| `refuser` | Demande refusée (message : le libellé du motif et le texte) | `error` |
| `delivrer` | Votre document est prêt | `success` |
| `reprendre` | Demande reprise | `info` |

Le retrait n'envoie pas d'alerte, puisque c'est l'étudiant qui le fait. Aucun courriel n'est envoyé
(plan, Q11).

## Demandes de documents des enseignants (MOB-23 7a)

Le [plan 7a](../conception/application/mob-23-l7a-documents-enseignant.md) ouvre deux codes
dans la base `/api/demandes-documents`. Le compte et le profil du titulaire viennent de la
session. Les lectures privées de la demande et du registre renvoient `Cache-Control: private, no-store`.
Les écritures du site gardent le jeton CSRF.

### Catalogue et dépôt

`GET /catalogue/enseignant` répond à l'enseignant et à la direction habilitée. La réponse
`{data:[{code,delai_jours}],creation_active}` contient `attestation_travail` et
`demande_libre`. Quand aucun délai n'est renseigné, `delai_jours` vaut `null`.

| Corps de `POST /` | Saisie |
|---|---|
| `{code_catalogue:"attestation_travail",periode_debut,periode_fin,reference_creation}` | Dates civiles `AAAA-MM-JJ`, jusqu'à la veille dans le fuseau de l'école, sur 366 jours inclus au plus. |
| `{code_catalogue:"demande_libre",texte,reference_creation}` | Texte de 1 à 300 caractères après normalisation Unicode NFC et resserrement des espaces. |

`reference_creation` est un UUID version 4, tel que `crypto.randomUUID()` le produit.
Le client garde la même référence quand il renvoie le même dépôt. Le serveur répond `201`
à la création, `200` à une relance identique ou `409 REFERENCE_CREATION_REUTILISEE` si
le contenu diffère. Un autre champ ou une valeur invalide répond `400`. L'ancien dépôt par
`id_modele` répond `403` pour un enseignant. Le compte peut avoir cinq demandes ouvertes
pour ce profil. Une demande de travail de même période ou une demande libre de même texte
normalisé déjà ouverte répond `409 DEMANDE_EN_DOUBLE`. Le plafond répond
`409 DEMANDES_TROP_NOMBREUSES`.

`DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES=true` ouvre les nouveaux dépôts pour cette
installation. L'option est fermée par défaut. Quand elle est fermée, le catalogue rend
`creation_active:false` et les nouveaux dépôts répondent `403 FONCTION_INACTIVE`. Les
relances identiques, les lectures et le traitement restent accessibles. Le chef décide de
l'ouverture après la recette du serveur, du site et du téléphone.

### Suivi et traitement

- `GET /` rend `{data:[…]}`. L'enseignant sans accès à la file étudiante lit ses dossiers,
  du plus récent au plus ancien. `GET /?profil=enseignant&etat=ouvertes` sélectionne la file
  enseignant, de la plus ancienne à la plus récente, avec le droit
  `documents.enseignants.demandes.lire`. La file étudiante reste le choix par défaut de
  ses gestionnaires. Un enseignant sans ce droit reçoit `403` sur `?profil=etudiant`.
- La liste et `GET /:id` donnent `id`, `profil_demandeur`, `code_catalogue`, `titre`,
  `etat`, `cree_le`, `periode_debut`, `periode_fin`, `texte`, les champs de motif,
  `mode_delivrance`, `id_document`, `statut_document`, `pret_guichet_le` et
  `fichier:{nom,type_mime,taille}`. Les valeurs sans objet sont nulles. Le détail ajoute
  la frise `etapes`. La gestion voit aussi `titulaire:{nom,prenom}` et les auteurs des étapes.
- `POST /:id/retirer` est réservé au titulaire sur un dossier envoyé ou bloqué.
  `prendre`, `bloquer`, `debloquer`, `refuser` et `reprendre` sous la même base requièrent
  `documents.enseignants.demandes.traiter`. Le blocage et le refus reçoivent `{motif,texte}`.
  Le motif `frais` est réservé au circuit étudiant. La reprise concerne les remises manuelles.
  Un dossier hors portée répond `404` et un geste incompatible avec son état répond
  `409 ETAT_INCOMPATIBLE`.
- `POST /:id/delivrer` requiert le droit de traitement. Pour une attestation, envoyer
  `{mode:"genere",periode_confirmee:true,langue:"fr"}` ou `"en"`. Pour une demande libre,
  envoyer `{mode:"guichet"}` ou le PDF brut de 20 Mio au plus (`Content-Type: application/pdf`,
  `?nom=exemple.pdf`). Le serveur renvoie `200` et le dossier mis à jour. Une répétition
  sur l'état prêt répond `409 ETAT_INCOMPATIBLE`. En cas de réponse perdue, relire le détail.
- `GET /:id/fichier` sert le PDF au titulaire ou à la gestion qui peut lire la demande.
  Le téléchargement autorise `Range` avec `ETag` et répond `200`, `206`, `416` pour
  une plage hors limites ou `404` pour un fichier absent ou hors portée.

### Registre, archive et vérification

`GET /api/documents` filtre le registre selon le titulaire et les droits de la session.
`GET /api/documents/:id` donne l'attestation au titulaire enseignant ou à la direction
qui peut lire la file. La vue inclut `id`, `type`, `titre`, `texte`, `ecole`,
`periode_debut`, `periode_fin`, `langue`, `code`, `delivre_le`, `statut` et
`revoque_le`. Le client se fonde sur `statut` pour afficher l'action d'impression.

`POST /api/documents/:id/revocation` prend le `motif` DOC-02 et requiert
`documents.enseignants.revoquer`. Pour corriger une attestation, révoquer le document et
instruire une nouvelle demande. `GET` et `POST /api/documents/:id/archive` reprennent
l'archive privée DOC-02 et requièrent `documents.enseignants.demandes.traiter`. Le dépôt
automatique suit la validation du registre. En cas de panne, le réarchivage reprend le
contenu figé avec la clé de l'école.

`GET /api/documents/verification/:code` rend pour l'attestation `statut`, puis
`champs` avec les seules clés `type`, `ecole.nom` et `delivre_le` lorsque le contenu
est valide, et `revoque_le` si elle est révoquée. Les mentions du titulaire, la période et
le motif de révocation restent privés. La vérification conserve les en-têtes `no-store`,
`noindex` et la limite de débit DOC-02.

## Fonctions à venir

- pas de contrôle automatique des échéances de scolarité avant FIN-01, ni de frais facturés pour
  un document ;
- pas de remplacement automatique d'un document révoqué : `statut` `remplace` existe mais aucune
  route ne le pose aujourd'hui ;
- pas de partage de l'archive HTML des documents scellés avec l'étudiant (route réservée à l'administration).
