# API des justificatifs d'absence (VSC-03a, lot 1)

Conception : [vsc-03a-justificatifs-absence.md](../conception/vie-scolaire/vsc-03a-justificatifs-absence.md)
(validé par le chef le 10 décembre 2026). Format des erreurs : [ERREURS.md](ERREURS.md) : un écran réagit
au `code`, jamais au texte du `message`.

Base : `/api/justificatifs`. Toutes les routes exigent une session. La fonction est **éteinte par défaut** :
tant que `JUSTIFICATIFS_ACTIFS` n'est pas `"true"` sur le serveur, chaque route répond **404**.

| Route | Méthode | Droit | Rôle |
|---|---|---|---|
| `/api/justificatifs/absences` | GET | `justificatifs.deposer` (étudiant) | mes absences et leur état |
| `/api/justificatifs/mes` | GET | `justificatifs.deposer` | mes dépôts |
| `/api/justificatifs?seances=12,13` | POST | `justificatifs.deposer` | déposer un fichier pour ces absences |
| `/api/justificatifs/:id` | DELETE | `justificatifs.deposer` | retirer un dépôt encore en attente |
| `/api/justificatifs/file` | GET | `justificatifs.traiter` (scolarité) | la file des dépôts |
| `/api/justificatifs/:id/fichier` | GET | propriétaire, ou scolarité | lire le fichier |
| `/api/justificatifs/:id/decision` | POST | `justificatifs.traiter` | accepter ou refuser, absence par absence |
| `/api/justificatifs/guichet/etudiants?q=` | GET | `justificatifs.traiter` | recherche d'un étudiant par nom, prénom ou numéro (lot 3) |
| `/api/justificatifs/guichet/absences?etudiant=` | GET | `justificatifs.traiter` | les absences d'un étudiant, vues par la scolarité (lot 3) |
| `/api/justificatifs/guichet?etudiant=&seances=` | POST | `justificatifs.traiter` | dépôt à la place de l'étudiant (lot 3) |

Droits : **l'étudiant dépose, la scolarité traite**, personne d'autre (ni direction, ni administrateur
système, ni responsable pédagogique, ni enseignant). Sans le droit : **403** `DROIT_REQUIS`. Avec le droit
mais sur le dépôt d'un autre étudiant : **404**, jamais 403 (la réponse ne dit pas si le dépôt existe).
Un compte `admin` hérité porte les six rôles du personnel, dont `scolarite`.

## Lire ses absences, dépôt ouvert ou non : `GET /api/presences/absences?du=&au=` (MOB-31)

Cette route est hors de `/api/justificatifs` : elle répond même si `JUSTIFICATIFS_ACTIFS` est éteint. Elle suit
la même règle d'absence et la même période que la route décrite plus bas. Étudiant seulement, pour lui-même :
**403** `ETUDIANTS_SEULEMENT` pour un autre rôle, **400** `PARAMETRE_INCONNU` pour tout champ autre que `du` et `au`.

Réponse : `{ "depot_ouvert": true ou false, "data": [...] }`. Dépôt ouvert, les lignes sont celles de
`GET /api/justificatifs/absences`. Dépôt éteint, chaque ligne porte seulement `id_affectation`, `date`,
`heure_debut`, `heure_fin`, `cours`, `type_seance` et `etat`, qui vaut `justifiee` ou `null`.

## Absences : `GET /absences?du=AAAA-MM-JJ&au=AAAA-MM-JJ`

Absences constatées à l'appel (séance passée, non annulée, appel fermé, aucune présence). Par défaut les
90 derniers jours ; 366 jours au plus (`PERIODE_INVALIDE`). Réponse `Cache-Control: private, no-store`.

```json
{ "data": [ {
  "id_affectation": 12, "date": "2026-03-02", "heure_debut": "08:30", "heure_fin": "10:30",
  "cours": "Algorithmique", "type_seance": "TD",
  "etat": "refusee", "peut_deposer": true, "peut_deposer_jusqu_au": "2026-03-27",
  "id_justificatif": 4, "motif_refus": "Pièce incomplète"
} ] }
```

`etat` : `a_justifier`, `en_attente`, `justifiee`, `refusee`, `delai_depasse`. « Justifiée » est un état
lu, jamais un statut de l'appel : le taux de présence ne change pas. Délai : **15 jours** après la séance ;
après un refus, **7 jours** de plus (ou le délai normal s'il court encore). `motif_refus` n'est rendu que
sur une absence refusée, à l'étudiant seul.

`type_seance` vaut `CM`, `TD`, `TP` ou `Projet`. C'est le type de la composante de l'enseignement de la
séance ; à défaut, `Cours.type_cours` lorsqu'il est exactement l'une de ces quatre valeurs ; sinon `null`.
Le guichet (`GET /guichet/absences`) rend le même champ.

## Dépôt : `POST /?seances=12,13`

Corps **brut** : le fichier, avec son `Content-Type` (`application/pdf`, `image/jpeg`, `image/png` ou
`image/webp`). Aucun nom de fichier n'est reçu ni gardé. 5 Mo au plus (413 au-delà). Le type est vérifié
par la signature du contenu ; un PDF portant un marqueur actif (script, fichier joint, lancement) est
refusé. Limite : 10 dépôts par heure et par compte (429), 5 dépôts en attente (409 `TROP_DE_DEPOTS`),
30 absences par dépôt.

Réponse 201 : le dépôt.

```json
{ "id": 4, "statut": "en_attente", "depose_le": "2026-12-10T21:07:17.000Z", "decide_le": null, "motif_refus": null,
  "type_mime": "application/pdf", "taille": 77, "fichier_present": true,
  "seances": [ { "id_affectation": 12, "date": "2026-03-02", "cours": "Algorithmique", "accepte": null } ] }
```

La clé de l'objet n'est jamais rendue. Un redépôt après un refus reprend l'absence ; l'ancien dépôt, devenu
vide, est supprimé avec son fichier.

## Fichier : `GET /:id/fichier`

Le serveur lit le fichier et le rend en flux : `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`,
`Content-Disposition: attachment; filename="justificatif-<id>.<ext>"`. **Jamais de lien signé.** Une lecture
par la scolarité est journalisée (qui, quel dépôt). Fichier effacé par la conservation : **410** `FICHIER_EFFACE`.

## File : `GET /file?statut=en_attente|traite`

Les dépôts à traiter, les plus anciens d'abord (les plus récents d'abord pour `traite`), 200 au plus, avec
`total`, l'étudiant (`nom`, `prenom`) et le poids du fichier. Statut inconnu : 400 `STATUT_INVALIDE`.

## Décision : `POST /:id/decision`

```json
{ "seances_acceptees": [12, 13], "motif": "Pièce incomplète" }
```

Les absences non listées sont refusées ; le `motif` (300 caractères au plus) est alors obligatoire
(`MOTIF_REQUIS`, `MOTIF_TROP_LONG`) et ne se garde pas si tout est accepté. Une absence qui n'est pas dans
ce dépôt : 400 `SEANCES_INCONNUES`. La décision se prend sous verrou : deux décisions simultanées, la
seconde reçoit **409** `DEJA_TRAITE`. L'étudiant est prévenu à chaque décision ; les enseignants de la
séance seulement à l'acceptation, avec un message par enseignant. Aucun texte ne cite le motif ni le fichier.

## Guichet : `GET /guichet/absences?etudiant=<id>` et `POST /guichet?etudiant=<id>&seances=12,13`

Pour l'étudiant qui remet un papier à la scolarité (EP-18, contexte A). Droit `justificatifs.traiter` seul ;
un étudiant, un enseignant, la direction ou tout autre rôle reçoit **403** `DROIT_REQUIS`.

- `GET /guichet/etudiants?q=` : au plus 20 étudiants dont le nom, le prénom ou le numéro contient `q` (2 caractères
  au moins, sinon 400 `RECHERCHE_COURTE`). Chaque résultat : `id_user`, `nom`, `prenom`, `numero_etudiant`, rien d'autre
  (la liste générale `GET /etudiants` est réservée à l'ancien rôle administrateur et rend adresse et téléphone).
- `GET /guichet/absences` : les absences de l'étudiant, comme `GET /absences`, avec **`peut_deposer` vrai pour toute absence
  qui n'est ni justifiée ni en attente** (le délai ne s'applique pas à la scolarité) et **sans `motif_refus`**.
  Mêmes paramètres `du` et `au`. Étudiant absent ou illisible : 400 `ETUDIANT_INVALIDE` ; inconnu, inactif,
  anonymisé ou compte qui n'est pas celui d'un étudiant : 404 `ETUDIANT_INTROUVABLE`.
- `POST /guichet` : corps brut, mêmes contrôles de fichier et mêmes plafonds que le dépôt de l'étudiant (5 Mo,
  signature, PDF actif refusé, 5 dépôts en attente, 30 absences), **sans le délai de 15 jours**. L'absence
  doit toujours être constatée (`ABSENCE_NON_JUSTIFIABLE`). Réponse 201 : le dépôt, **en attente**, avec
  `depose_par` = le compte de la scolarité ; il se décide ensuite par `POST /:id/decision`, comme les
  autres. Limite : **30 dépôts par heure** et par compte de la scolarité (429). Le journal de sécurité garde
  `justificatif_depose` avec `etudiant` et `guichet: true` (numéros seulement).

## Codes d'erreur

| Code | Statut | Cas |
|---|---|---|
| `DROIT_REQUIS` | 403 | rôle sans le droit |
| `JUSTIFICATIF_INTROUVABLE` | 404 | dépôt inconnu, ou d'un autre étudiant |
| `ABSENCE_INTROUVABLE` | 404 | absence qui n'est pas celle de l'étudiant |
| `SEANCES_INVALIDES`, `SEANCES_TROP_NOMBREUSES` | 400 | liste d'absences illisible, plus de 30 |
| `ABSENCE_NON_JUSTIFIABLE` | 400 | séance sans absence constatée |
| `DELAI_DEPASSE` | 400 | hors délai (15 jours, ou 7 jours après un refus) |
| `ABSENCE_DEJA_JUSTIFIEE` | 409 | absence justifiée ou déjà en attente |
| `TROP_DE_DEPOTS` | 409 | 5 dépôts en attente |
| `PDF_ACTIF` | 400 | PDF avec marqueur actif |
| `DEJA_TRAITE` | 409 | dépôt déjà décidé |
| `FICHIER_EFFACE` | 410 | fichier effacé à 12 mois |
| `PERIODE_INVALIDE`, `DATE_INVALIDE`, `STATUT_INVALIDE` | 400 | paramètres de lecture |
| `ETUDIANT_INVALIDE` | 400 | guichet : étudiant absent ou illisible |
| `RECHERCHE_COURTE` | 400 | guichet : moins de deux caractères |
| `ETUDIANT_INTROUVABLE` | 404 | guichet : étudiant inconnu ou qui n'en est pas un |

Le type ou la taille d'un fichier refusé suivent les codes de `utils/fichiers.js`.

## Conservation

Le fichier est effacé **12 mois** après la décision (ou après le dépôt s'il n'a pas été traité), par une
purge quotidienne ; la décision reste avec l'absence. À l'anonymisation d'un compte, fichiers et dépôts de
la personne partent d'abord : si le stockage ne répond pas, le compte n'est pas anonymisé (503
`JUSTIFICATIFS_NON_RETIRES`).
