# API des documents vérifiables (DOC-01)

Conception : [doc-01-certificats.md](../conception/documents/doc-01-certificats.md) (visa du 30 novembre 2026).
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
| `/api/documents/:id` | GET | administration, ou la personne concernée | un document du registre |

Droits : l'**administration seule** écrit les modèles et délivre (plan, Q4). L'**étudiant** lit ses
propres documents ; un document qui n'est pas le sien répond **404**, jamais 403 : la réponse ne dit
pas s'il existe.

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

`champs` n'est présent que pour un document au sceau intact (pas pour `invalide` ni `altéré`), et
**ne contient jamais** ce que le papier ne montre pas : ni identifiant interne, ni statut, ni
empreinte, ni motif de révocation. Les clés publiées sont l'intersection de la liste autorisée par le
modèle et des variables réellement imprimées (`champsImprimes`, `champsPublies` dans
`shared/documents.js`).

## Modèles

```
GET /api/documents/modeles
```

```json
{ "data": [
  { "id": 1, "type": "certificat_scolarite", "titre": "Certificat de scolarité",
    "corps": "L'établissement {{ecole}} atteste que {{prenom}} {{nom}}…",
    "demandable": false, "validite_jours": null, "actif": true,
    "cree_le": "2026-12-06T09:00:00.000Z", "modifie_le": "2026-12-06T09:00:00.000Z" }
] }
```

```
POST /api/documents/modeles
PUT  /api/documents/modeles/:id
```

Corps : `{ code_type, titre, corps_modele, validite_jours?, demandable?, actif? }`. En `PUT`, seuls
les champs fournis changent, et le résultat est revalidé. `validite_jours` vide ou `null` : le
document n'expire pas.

- `code_type` : `certificat_scolarite`, `attestation` ou `releve` (`diplome` avec DOC-02) ;
- `titre` : 3 à 150 caractères ; `corps_modele` : 20 à 8 000 caractères ; `validite_jours` : 1 à 3 650 ;
- variables du corps : `nom`, `prenom`, `numero_etudiant`, `niveau`, `filiere`, `mention`, `annee`,
  `date_delivrance`, `ecole`, `titre`. Une variable inconnue ou vide ne laisse rien sur le papier.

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
    "id": 7, "id_modele": 1, "statut": "delivre", "expire_le": null, "cree_le": "2099-03-15T10:00:00.000Z" }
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

## Ce que cette API ne fait pas encore

- pas de demande par l'étudiant (`DemandeDocument`, plan Q5, non bloquant) ;
- pas de révocation, pas de diplôme, pas de champs publics réglables par modèle, pas d'archivage :
  DOC-02 ;
- le relevé porte une enveloppe, pas de notes : le détail viendra de VSC-08.
