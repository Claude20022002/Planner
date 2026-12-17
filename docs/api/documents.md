# API des documents vérifiables (DOC-01, DOC-02 et DOC-03)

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

Base : `/api/demandes-documents`, avec session. L'étudiant demande un document d'un modèle
`demandable` et actif, puis suit la demande ; l'**administration** traite la file. Règles partagées :
`ETATS_DEMANDE`, `MOTIFS_BLOCAGE`, `LIMITES_DEMANDE`, `transitionPermise` et `limiteDemande` dans
`shared/documents.js`.

| Route | Méthode | Qui | Rôle |
|---|---|---|---|
| `/api/demandes-documents/modeles` | GET | étudiant, administration | modèles demandables et actifs |
| `/api/demandes-documents` | POST | étudiant ; administration avec `id_user` (guichet) | créer une demande |
| `/api/demandes-documents` | GET | étudiant : les siennes ; administration : la file | liste |
| `/api/demandes-documents/:id` | GET | l'étudiant concerné, administration | une demande et sa frise |
| `/api/demandes-documents/:id/retirer` | POST | l'étudiant concerné | si `envoyee` ou `bloquee` |
| `/api/demandes-documents/:id/prendre` | POST | administration | `envoyee` → `en_cours` |
| `/api/demandes-documents/:id/bloquer` | POST | administration | `envoyee` ou `en_cours` → `bloquee` |
| `/api/demandes-documents/:id/debloquer` | POST | administration | `bloquee` → `en_cours` |
| `/api/demandes-documents/:id/refuser` | POST | administration | `envoyee`, `en_cours` ou `bloquee` → `refusee` |
| `/api/demandes-documents/:id/delivrer` | POST | administration | `en_cours` → `prete` |

Une demande d'un autre étudiant répond **404**, comme une demande inexistante : la réponse ne dit
pas si elle existe. Un compte qui n'est ni étudiant ni administration reçoit 403 sur la création et
la liste.

### États

`envoyee` → `en_cours` → `prete`. Avant `prete` : `bloquee` (motif et action attendue), puis retour à
`en_cours`, où la demande reprend sans rien refaire ; `refusee` (motif) ; `retiree` (par l'étudiant,
seulement en `envoyee` ou `bloquee`). `prete`, `refusee` et `retiree` sont finaux. Chaque changement
ajoute une étape à la frise.

#Pour un relevé académique, les seules clés publiques sont les champs approuvés par le modèle et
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
{ "id_modele": 1, "usage": "stage" }
```

`usage` : facultatif, 300 caractères au plus. L'étudiant demande toujours pour lui-même : un `id_user`
qu'il enverrait est ignoré. Au guichet, l'administration ajoute `"id_user": 12` (un étudiant) ;
l'étudiant reçoit alors l'alerte « Demande enregistrée au guichet ». Une demande que l'étudiant crée
lui-même ne lui envoie pas d'alerte.

Réponse **201** : la demande et sa frise.

```json
{ "id": 4, "etat": "envoyee", "usage": "stage",
  "motif_code": null, "motif_libelle": null, "motif_texte": null,
  "id_document": null, "guichet": false,
  "modele": { "id": 1, "type": "certificat_scolarite", "titre": "Certificat de scolarité", "delai_jours": 3 },
  "cree_le": "2099-03-15T10:00:00.000Z", "modifie_le": "2099-03-15T10:00:00.000Z",
  "etapes": [ { "etat": "envoyee", "motif_code": null, "motif_libelle": null, "motif_texte": null, "le": "2099-03-15T10:00:00.000Z" } ] }
```

Pour l'administration, la réponse ajoute `id_user`, `etudiant` (`{ nom, prenom }`) et, sur chaque
étape, `par` (qui a fait le geste). L'étudiant ne voit ni l'un ni l'autre.

| Statut | `code` | Quand |
|---|---|---|
| 400 | `MODELE_NON_DEMANDABLE` | modèle inconnu, désactivé, ou non `demandable` |
| 400 | `DEMANDE_INVALIDE` | `usage` trop long ; au guichet, `id_user` absent ou compte qui n'est pas un étudiant |
| 404 | — | au guichet, étudiant inconnu |
| 409 | `DEMANDE_EN_DOUBLE` | une demande de ce modèle est déjà ouverte pour cet étudiant |
| 409 | `DEMANDES_TROP_NOMBREUSES` | l'étudiant a déjà 5 demandes ouvertes |
| 409 | `COMPTE_ANONYMISE` | le compte a été anonymisé |

### Lister

```
GET /api/demandes-documents?etat=bloquee&id_user=12
```

L'étudiant reçoit ses demandes, des plus récentes aux plus anciennes. L'administration reçoit la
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

`delivrer` accepte `{ "filiere"?, "mention"? }`, comme la délivrance directe. Il passe par
`POST /api/documents` (même modèle actif, même sceau, même code), puis lie le document :
`id_document` est rempli, et l'étudiant le relit par `GET /api/documents/:id`. Deux guichets qui
délivrent la même demande en même temps ne créent qu'un document : le second reçoit 409.

Réponse **200** : la demande et sa frise.

| Statut | `code` | Quand |
|---|---|---|
| 400 | `MOTIF_INVALIDE` | `motif` hors de la liste, ou `texte` absent ou hors bornes |
| 403 | — | geste de la scolarité par un non-administrateur ; `retirer` par l'administration |
| 404 | — | demande inconnue, ou qui n'est pas celle de l'étudiant (`retirer`) |
| 409 | `ETAT_INCOMPATIBLE` | geste impossible dans l'état courant. Exemple : « Cette demande est retirée : elle ne peut pas être délivrée » |
| 404, 409 | — , `COMPTE_ANONYMISE` | à la délivrance : modèle désactivé entre-temps, compte anonymisé (erreurs de `POST /api/documents`) |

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

Le retrait n'envoie pas d'alerte, puisque c'est l'étudiant qui le fait. Aucun courriel n'est envoyé
(plan, Q11).

## Ce que cette API ne fait pas encore

- pas de blocage automatique d'une demande d'après le solde de FIN (DOC-03, après FIN-02), ni de
  frais pour un document ;
- pas de remplacement automatique d'un document révoqué : `statut` `remplace` existe mais aucune
  route ne le pose aujourd'hui ;
- pas de partage de l'archive avec l'étudiant (route réservée à l'administration) ;
- le relevé porte une enveloppe, pas de notes : le détail viendra de VSC-08.
