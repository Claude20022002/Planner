# DOC-03 · Avenant 1 — catalogue de l'école et délivrance — conception

<!-- Plan seul. Aucune ligne de code avant que la ligne « Validé » soit remplie par le chef. -->

| | |
|---|---|
| Module | [DOC](../../plan/modules/DOC-documents-verifiables.md) · avenant du plan [DOC-03](doc-03-demandes.md), hors chantier (consigne du 16 déc.) |
| Branche | `doc/doc-03-avenant-1` (ce plan), depuis `main` à `d2361efb` |
| Rédigé par | agent de Cursor, le 2026-12-16 |
| **Validé** | par le chef, le 2026-12-16 vers 6 h 30, avec une réponse changée : question 2, admin **et** scolarité (droit `documents.demandes.delivrer`) |

Décision du chef du 16 déc., 1 h 17, commit `94476b7e` sur `doc/coordination-2026-12-14-soir` : catalogue de l'école, PDF déposé ou retrait au guichet, bulletin repris de VSC-08, suivi de DOC-03 inchangé. La migration **0121** est réservée dans ce commit. Cette branche ne modifie pas `suivi.md`.

## 1. Objet et critère de « terminé »

DOC-03 (visé le 9 déc., lot 1 sur `main`, migration 0113) laisse l'étudiant demander un **modèle** `demandable`. La délivrance crée toujours un `DocumentDelivre` scellé. Le chef veut autre chose pour les papiers de l'école : une liste fixe, un PDF déjà signé et tamponné, ou l'original au guichet, et le bulletin pris tel quel dans le relevé de semestre.

**Terminé** quand :

1. l'étudiant demande une entrée du catalogue (convention de stage, attestation d'inscription, attestation de scolarité, homologation, bulletin, attestation de réussite) ou **Autre document**, dont le libellé tient en 200 caractères ;
2. la scolarité suit les mêmes états que DOC-03 (`envoyee`, `en_cours`, `bloquee`, `prete`, `refusee`, `retiree`), avec la même frise et une alerte à chaque geste ;
3. à la délivrance, trois modes : `genere` (document scellé, code de vérification), `fichier` (PDF privé que l'étudiant télécharge), `guichet` (original papier, date `pret_guichet_le`) ;
4. le **bulletin** est `genere` : il appelle `delivrerReleveAcademique` de VSC-08, sans ressaisie des notes ;
5. un PDF déposé et un original au guichet n'ont **pas** de code ; l'étudiant et la page publique de vérification le disent ;
6. une demande d'un autre étudiant, y compris son fichier, répond 404 ; le client n'envoie pas l'identifiant de l'étudiant, sauf le guichet déjà prévu par DOC-03.

## 2. Ce qui existe

- Plan visé : `docs/conception/documents/doc-03-demandes.md`. États, frise, cinq demandes ouvertes au plus, une demande ouverte par modèle, guichet qui crée la demande **pour** un étudiant, retrait seulement si `envoyee` ou `bloquee`. Le § 11 laissait le papier et le retrait au guichet hors du lot.
- Migration 0113, `DemandesDocuments.id_modele` obligatoire (`backend/migrations/0113-demandes-documents.js`, lignes 32-33). `code_type` des modèles est un `STRING(30)` (`backend/models/documents.js`, ligne 24) : un type de plus ne changerait pas la colonne. `TYPES_DOCUMENT` n'a que quatre valeurs (`shared/documents.js`, ligne 14). Un modèle exige un corps d'au moins 20 caractères (`LIMITES_DOCUMENT.corpsMin`). Ce corps sert au document **généré**. Il ne décrit pas un PDF déjà préparé.
- Délivrance d'une demande : `delivrerDemande` appelle `emettreDocument` et lie `id_document` (`backend/services/documents/demandes.js`, lignes 221-232). La porte est `exigerAdmin` : `user.role === "admin"` (`backend/services/documents/commun.js`, lignes 10-12). Le rôle `scolarite` d'ADM-01 ne passe pas cette porte. La matrice dit « SCO (délivrance), à préciser par DOC » (`docs/conception/administration/adm-01-roles-habilitations.md`).
- Vérification publique : `verifierParCode` lit `DocumentsDelivres` seulement (`backend/services/documents/verification.js`, lignes 22-37). Page `/verifier-document` (`frontend/src/pages/DocumentsVerifier.jsx`). `/documents` a trois onglets pour l'admin et la liste pour l'étudiant (`frontend/src/pages/Documents.jsx`) : l'onglet Demandes et « Mes demandes » sont le lot 3, encore à faire.
- Application, version C, branche `feat/mob-ab-c` : `mobile/src/app/documents/demander.jsx` choisit un modèle demandable ; `mobile/src/app/demandes/[id].jsx` montre la frise. Rien de ce dossier n'est sur `main`.
- Fichiers privés déjà en base d'école, jamais en URL publique : événements, `BLOB("medium")` (`backend/migrations/0116-evenements-fichiers.js`) ; projets, même taille (`backend/migrations/0117-projets-filiere.js`, ligne 49) ; rendus de VSC-15b, `LONGBLOB` (`backend/migrations/0118-livrables-projets-filiere.js`, ligne 44, branche `feat/vsc-15b-livrables-equipes`). Lecture par session, 404 si la cible n'est pas à soi, plage d'octets par `envoyerPieceJointe` (`backend/utils/piecesJointesPrivees.js`). Le plafond de 5 Mio de ce module ne s'applique pas ici.
- Plafond voisin : la Bibliothèque refuse au-delà de `20 * 1024 * 1024` octets (`backend/services/bibliotheque/fichiers.js`, ligne 11). Un `MEDIUMBLOB` s'arrête à 16 777 215 octets : 20 Mio n'y entrent pas. Le motif à reprendre pour un PDF de cette taille est celui de 0118 (`LONGBLOB`, nom, type, taille, empreinte).
- Bulletin : `delivrerReleveAcademique(user, { id_contexte, id_publication, id_etudiant, id_modele? })` sur `feat/vsc-08-evaluations-releves` (`backend/services/documents/relevesAcademiques.js`). Il scelle un document de type `releve` et le relie au résultat publié. Le droit est `notes.releve.delivrer`, tenu par le rôle `scolarite` (`backend/services/habilitations/droitsEvaluations.js`, ligne 19 de cette branche). Cette fonction n'est pas sur `main`. Les paramètres `annee` et `periode` ne font pas partie de cet avenant : ils viendront après la fusion de #522.
- Conservation : T-15 couvre déjà les demandes et les documents délivrés, 5 ans après l'année close (R-11, pas encore codée). T-22 est le traitement des **projets de filière** (dernier jalon + 90 jours). Le PDF d'une demande n'est pas un projet.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Le catalogue est-il une liste fermée de codes, à côté des modèles ? | Oui. Six codes dans `shared/catalogueDemandes.js` (tableau du § 4). **Autre** n'a pas de modèle : `id_modele` nul et libellé libre. On n'ajoute pas ces noms à `TYPES_DOCUMENT` : un modèle exige un corps généré, et le chef veut le PDF de l'école. Les modèles `demandable` restent pour la délivrance directe de DOC-01. L'étudiant, sur le site et l'application, ne voit que le catalogue et Autre. Les demandes déjà liées à un modèle continuent de se délivrer comme aujourd'hui. | Oui, proposition retenue (16 déc.). | levée |
| 2 | Qui dépose le PDF et qui marque le guichet ? | La même porte que `delivrerDemande` aujourd'hui : `exigerAdmin` (rôle `admin`). Aucun droit nouveau. Le rôle `scolarite` ne délivre pas encore les demandes ; il détient en revanche `notes.releve.delivrer` sur la branche VSC-08. Le bulletin n'aboutit que si ce droit répond oui, parce que `delivrerReleveAcademique` le vérifie. Cet avenant n'ouvre pas `exigerAdmin` au rôle `scolarite`. | **Admin et scolarité** (16 déc.). Le lot A crée le droit nommé `documents.demandes.delivrer`, en écriture pour le rôle `scolarite` dans la matrice d'ADM-01, et remplace `exigerAdmin` par `exigerDroit("documents.demandes.delivrer")` sur toutes les routes de gestion de la file des demandes (prendre, bloquer, refuser, délivrer, guichet, reprendre), pour que la scolarité tienne la file entière. Un compte `admin` d'avant ADM-01 porte les huit rôles du personnel : il garde l'accès. Le bulletin exige en plus `notes.releve.delivrer`, que la scolarité détient. | levée |
| 3 | Taille et format du PDF ? | PDF seul, signature `%PDF-` (`backend/utils/fichiers.js`), 20 × 1024 × 1024 octets comme la Bibliothèque, refus 413 au-delà. Stockage `LONGBLOB` comme 0118, pas `MEDIUMBLOB` (plafond 16 777 215). Le type annoncé par le client ne suffit pas. | Oui : PDF seul, 20 Mio, `LONGBLOB` (16 déc.). | levée |
| 4 | Combien de temps garde-t-on le fichier ? | Il suit **T-15 / R-11** : 5 ans après l'année close, durée pas encore codée, comme le reste des demandes. T-22 reste les projets de filière. Le lot A ajoute une phrase au § T-15 du registre : le PDF déposé et la date de guichet font partie de la demande. Pas de traitement nouveau. | Oui, T-15 / R-11 (16 déc.). | levée |
| 5 | Que voit l'étudiant pour « Autre » ? | Le libellé qu'il a écrit (200 caractères au plus, vide refusé), l'usage facultatif de DOC-03 (300), puis l'état. À `prete` en mode `fichier` : le nom, le poids, et « Document déposé par l'école. Il n'a pas de code de vérification. » En mode `guichet` : « Prêt à retirer au guichet. Il n'a pas de code de vérification. » et la date. | Oui, proposition retenue (16 déc.). | levée |
| 6 | La scolarité retire le papier après « prêt » ? | Geste `reprendre`, de `prete` vers `en_cours`, pour `guichet` et pour `fichier` seulement. La frise gagne une étape, l'étudiant est alerté, `pret_guichet_le` est vidé, le PDF est effacé dans la même transaction. Un document `genere` (bulletin ou ancien modèle) ne se reprend pas par ce geste : la révocation reste celle de DOC-02. | Oui, geste `reprendre` (16 déc.). | levée |
| 7 | Dans quel ordre livrer ? | Lot A, serveur et migration 0121, **Codex**, d'abord. Le fichier qui appelle VSC-08 s'écrit quand #522 est sur la base de la branche ; sans ce service, délivrer un bulletin répond 409 et la demande reste `en_cours`. Lots B (site, agent de Cursor) et C (application version C, agent de Cursor) ensuite, en parallèle. Deux lots ne modifient jamais le même fichier (§ 5). | Oui : lot A à Codex, puis B et C à l'agent de Cursor (16 déc.). | levée |
| 8 | Combien de demandes « Autre », et qui choisit le semestre du bulletin ? | Plusieurs « Autre » ouvertes si les libellés diffèrent après trim, dans le plafond de 5. Un même code de catalogue : une seule demande ouverte, comme un modèle. Le bulletin se demande sans semestre. À la délivrance, le corps peut porter `id_contexte` : le serveur vérifie que ce contexte a un résultat publié **pour l'étudiant de la demande**, lit la publication active, et n'accepte pas un `id_etudiant` venu du client. S'il n'y a qu'un contexte publié, le corps peut être vide. `annee` et `periode` restent hors de cet avenant. | Oui, proposition retenue (16 déc.). | levée |
| 9 | Ces phrases sont-elles les bonnes ? | Français à viser. L'anglais du lot B en est la traduction, mêmes sens. « Document déposé par l'école. Il n'a pas de code de vérification. » « Prêt à retirer au guichet. Il n'a pas de code de vérification. » « Le document n'est plus disponible au guichet. » « Le fichier déposé a été retiré. La demande reprend. » Page publique : « Un PDF déposé par l'école, ou un original à retirer au guichet, n'a pas de code. Seul un document émis par Planner se vérifie ici. » | Oui, phrases visées (16 déc.). | levée |
| 10 | (Codex, 16 déc., 6 h 35) Le bulletin délivré depuis une demande : `delivrerReleveAcademique` ouvre sa propre transaction (`contextes.js`, `modifierContexte`), alors que la demande est verrouillée dans la sienne. | `relevesAcademiques.js` accepte une transaction facultative. Fournie, il reprend le verrou du contexte par `lireContexte`, garde le contrôle `notes.releve.delivrer`, et tout s'annule ensemble ; l'archivage se programme après validation. L'appel direct de VSC-08 ne change pas. Tests : annulation commune si la frise échoue ; concurrence au-delà du pool. | Oui (chef, 16 déc., 7 h 15). `backend/services/documents/relevesAcademiques.js` entre au § 5, lot A. | levée |
| 11 | (Codex) Les demandes liées à un ancien modèle passent par `emettreDocument`, qui exige encore `role === "admin"` (`delivrance.js`, `commun.js`). | L'émission scellée est partagée : la délivrance directe de DOC-01 garde sa porte admin ; une entrée interne à la file est gardée par `documents.demandes.delivrer`. Tests : scolarité seule délivre un ancien modèle ; ancien admin (huit rôles) ; enseignant refusé. | Oui (chef, 16 déc., 7 h 15). `backend/services/documents/delivrance.js` entre au § 5, lot A. | levée |
| 12 | (Codex) Câblage : `models/definitions.js`, `models/index.js`, `services/documents/demandesVues.js` ; forme de l'envoi du PDF. | Ces trois fichiers entrent au lot A. Dépôt : corps brut `application/pdf` sur `POST /:id/delivrer`, nom dans `?nom=`, lu par `lireDepot` après le contrôle du droit ; les autres modes gardent le corps JSON ; le parseur global ne change pas. | Oui (*coordinateur*, 16 déc., 7 h 20) ; ce contrat vaut pour les lots B et C. | levée |
| 13 | (Chef, 16 déc., 7 h 15) Certains documents exigent le règlement des frais de scolarité. | **Réglable par l'école** : chaque entrée du catalogue porte « exige le règlement des frais », aucune cochée par défaut ; la démo coche bulletin, attestation de réussite et homologation. **Niveau** : les échéances échues à la date du jour sont payées ; une tranche future ne bloque pas. **En attendant FIN-01** (aucun solde dans Planner) : pour un document soumis, la scolarité confirme « frais réglés » avant de délivrer, sinon passe la demande à `bloquee` avec le motif frais ; la vérification devient automatique quand FIN-01 donnera le solde des échéances. **Étudiant** : il peut demander ; sa demande bloquée affiche « Frais de scolarité à régulariser auprès du service financier. », sans montant, et reprend une fois réglé. | Oui, les quatre propositions (chef, 16 déc., 7 h 15). Revient sur la question 11 du plan FIN-01 (« ne pas bloquer les documents »). Le schéma (réglage par école, confirmation datée et nominative) va dans 0121 ; Codex l'écrit au § 12 avant le code. | levée |

## 4. Solution

L'étudiant choisit une entrée du catalogue, ou écrit un libellé. La scolarité traite la file comme aujourd'hui. Au geste « délivrer », elle dépose le PDF, ou elle marque le guichet, ou le serveur scelle le bulletin. Le mode est vide tant que la demande n'est pas `prete`.

| Code | Libellé | Mode |
|---|---|---|
| `convention_stage` | Convention de stage | `fichier` ou `guichet` |
| `attestation_inscription` | Attestation d'inscription | `fichier` ou `guichet` |
| `attestation_scolarite` | Attestation de scolarité | `fichier` ou `guichet` |
| `homologation` | Homologation | `fichier` ou `guichet` |
| `bulletin` | Bulletin | `genere` seulement |
| `attestation_reussite` | Attestation de réussite | `fichier` ou `guichet` |
| (aucun) | Autre document, libellé libre | `fichier` ou `guichet` |

Une demande du catalogue ou « Autre » a `id_modele` nul. Une demande ancienne garde son modèle et se délivre en `genere`, code de vérification compris. Le bulletin n'accepte ni PDF ni guichet. Les cinq autres codes et « Autre » n'appellent pas `emettreDocument`.

```mermaid
stateDiagram-v2
    [*] --> envoyee : catalogue, Autre, ou guichet pour un étudiant
    envoyee --> en_cours : prendre
    en_cours --> bloquee : motif
    bloquee --> en_cours : débloquer
    en_cours --> prete : genere, fichier ou guichet
    prete --> en_cours : reprendre (fichier ou guichet)
    envoyee --> retiree : l'étudiant, comme DOC-03
    bloquee --> retiree
    en_cours --> refusee
    envoyee --> refusee
    bloquee --> refusee
```

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant S as Demandes
    participant A as Administration
    participant V as Relevés VSC-08
    E->>S: POST catalogue ou libellé (pas d'id_etudiant)
    A->>S: POST delivrer mode fichier (PDF)
    S-->>E: alerte, poids, sans code
    A->>S: POST delivrer mode guichet
    S-->>E: alerte, date pret_guichet_le, sans code
    A->>S: POST delivrer bulletin, id_contexte éventuel
    S->>V: delivrerReleveAcademique (id de la demande)
    V-->>S: DocumentDelivre scellé
    S-->>E: alerte, code de vérification
```

### 4.1 Ce qui reste du document scellé

DOC-01 ne change pas pour un document généré : sceau HMAC, code, page `/verifier-document`, champs publics. Le bulletin est de ceux-là, parce que VSC-08 appelle `creerDocumentScelle`.

Un PDF déposé n'est pas une ligne de `DocumentsDelivres`. Il n'a pas de code, pas de sceau, pas de réponse `valide` à la vérification. La page publique affiche en permanence la phrase de la question 9, pour qu'un tiers ne cherche pas un code sur un tampon de l'école. L'étudiant lit la même limite sur sa demande `prete`.

### 4.2 Routes

Les routes de DOC-03 restent. S'ajoutent :

| Route | Qui | Rôle |
|---|---|---|
| `POST /api/demandes-documents` | étudiant ; admin avec `id_user` au guichet | corps : `code_catalogue` **ou** `libelle` **ou** `id_modele` (ancien chemin). Jamais les deux premiers ensemble. |
| `POST /:id/delivrer` | admin | `mode` : `fichier` (PDF dans la même requête) ou `guichet`. Bulletin : pas de `mode`, `id_contexte` facultatif. Ancien modèle : comme aujourd'hui, `mode` ignoré, résultat `genere`. |
| `POST /:id/reprendre` | admin | `prete` et mode `fichier` ou `guichet` → `en_cours` |
| `GET /:id/fichier` | l'étudiant de la demande, ou admin | octets du PDF, plage `Range`. 404 sinon, que la demande existe ou non. |

La liste et le détail ne renvoient pas les octets : nom, type, taille, mode, `pret_guichet_le`. Un geste illégal dans l'état courant répond 409, comme DOC-03.

### 4.3 Date de retrait au guichet

`pret_guichet_le` est l'instant où la demande passe `prete` en mode `guichet` (horloge du serveur, stockée comme les autres dates). Ce n'est pas un rendez-vous. Le geste `reprendre` la remet à vide. Rien n'indique que l'étudiant a déjà emporté le papier : le chef n'a pas demandé cette seconde date.

## 5. Fichiers créés ou modifiés

Deux lots n'écrivent jamais le même fichier. Les lots B et C importent `shared/catalogueDemandes.js` sans le modifier.

| Fichier | Lot | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|---|
| `backend/migrations/0121-demandes-catalogue-delivrance.js` | A · Codex | créé | colonnes et table du § 6 | 120 |
| `backend/models/documents.js` | A | modifié | nullité de `id_modele`, fichier, associations | 140 |
| `shared/catalogueDemandes.js` | A | créé | codes, modes, libellé 200, transitions de mode | 80 |
| `backend/services/documents/fichierDemande.js` | A | créé | dépôt, effacement, lecture, plage | 180 |
| `backend/services/documents/bulletinDemande.js` | A | créé | seul import de `relevesAcademiques.js` | 80 |
| `backend/services/documents/demandes.js` | A | modifié | branche catalogue / Autre ; reste sous 300 lignes | 280 |
| `backend/routes/demandeDocumentRoutes.js` | A | modifié | les quatre routes du § 4.2 | 140 |
| `backend/tests/utils/catalogueDemandes.test.js` | A | créé | règles pures | 80 |
| `backend/tests/integration/demandesCatalogue.test.js` | A | créé | 404, PDF, guichet, bulletin | 250 |
| `backend/services/habilitations/droitsDocuments.js` | A | créé | droit `documents.demandes.delivrer`, écriture `scolarite`, sur le motif de `droitsEvaluations.js` | 20 |
| `backend/services/habilitations/matrice.js` | A | modifié | importe `DROITS_DOCUMENTS` | +2 |
| `docs/conception/administration/adm-01-routes.md` | A | modifié | routes de la file sous `documents.demandes.delivrer` | +10 |
| `docs/api/documents.md` | A | modifié | contrat | +80 |
| `docs/conformite/registre-traitements.md` | A | modifié | phrase T-15, pas de T-23 | +8 |
| `frontend/src/services/demandesDocuments.js` | B · Cursor | créé | client HTTP, sans allonger `api.js` | 80 |
| `frontend/src/pages/documents/FileDemandes.jsx` | B | créé | onglet Demandes, dépôt, guichet, reprendre | 200 |
| `frontend/src/pages/documents/MesDemandes.jsx` | B | créé | liste étudiante et détail | 200 |
| `frontend/src/pages/Documents.jsx` | B | modifié | onglet et page étudiante | 80 |
| `frontend/src/pages/DocumentsVerifier.jsx` | B | modifié | phrase sans code | 230 |
| `frontend/src/i18n/documents.fr.js`, `documents.en.js` | B | modifié | phrases visées | +40 |
| parcours site de la file | B | créé | prendre, déposer, guichet | 150 |
| `mobile/src/app/documents/index.jsx`, `demander.jsx` | C · Cursor | modifié | catalogue et Autre, sur `feat/mob-ab-c` | sous 300 |
| `mobile/src/app/demandes/[id].jsx` | C | modifié | poids, guichet, absence de code | sous 300 |
| `mobile/src/documents/demandes.js`, `demandesApi.js` | C | modifié | textes et appels | sous 300 |

`backend/utils/piecesJointesPrivees.js` et `shared/documents.js` ne sont pas modifiés : le plafond de 5 Mio et les quatre types restent. Le lot C réutilise `mobile/src/documents/reprise.js` s'il reprend déjà une plage, sans réécrire le lecteur de la bibliothèque.

Branches proposées après le visa : lot A `feat/doc-03-avenant-1` depuis `main` ; lot B `feat/doc-03-avenant-1-site` depuis `main` une fois A fusionné ; lot C depuis `feat/mob-ab-c`, fichiers mobile seulement.

## 6. Données et migration

Numéro **0121**, réservé le 16 déc. (`94476b7e`). Module propriétaire : DOC. Étendre, sans réécrire une colonne déjà remplie. `id_modele` devient nullable ; les lignes actuelles gardent leur modèle. Aucune clé vers `ContextesEvaluation` : cette table arrive avec 0119, et 0121 doit pouvoir s'appliquer avant elle. Le semestre du bulletin n'est pas une colonne (question 8).

```text
DemandesDocuments
  id_modele          NULL autorisé (Autre et catalogue)
  code_catalogue     VARCHAR(30) NULL     (un code du § 4, jamais pour Autre)
  libelle_libre      VARCHAR(200) NULL    (Autre seulement)
  mode_delivrance    VARCHAR(12) NULL     (vide jusqu'à prete : genere | fichier | guichet)
  pret_guichet_le    DATETIME NULL

FichiersDemandesDocuments
  id_demande         PK → DemandesDocuments ON DELETE CASCADE
  nom                VARCHAR(200) NOT NULL
  type_mime          VARCHAR(100) NOT NULL
  taille             INT UNSIGNED NOT NULL
  empreinte          CHAR(64) NOT NULL
  contenu            LONGBLOB NOT NULL
  depose_par         → Users NULL ON DELETE SET NULL
  createdAt, updatedAt
```

Contrainte, dans l'esprit de 0118 : une demande a exactement un ancrage parmi `id_modele`, `code_catalogue`, `libelle_libre`. Le service refuse le reste (libellé en plus d'un code, PDF sur un bulletin, guichet sur un `genere`).

Sur une base déjà peuplée, les demandes existantes ne gagnent ni code, ni fichier, ni date. Leur prochaine délivrance écrit `mode_delivrance = genere`.

Retour arrière : refusé s'il existe un fichier, un `id_modele` nul, ou une des nouvelles colonnes remplie. Sinon la table tombe, les colonnes partent, `id_modele` redevient obligatoire.

## 7. Sécurité, isolation et exigences produit

- **404** : le filtre reste `id_user` de la session (`demandes.js`). Le fichier passe par la même lecture. La réponse ne dit pas si la demande existe.
- **Identifiant** : le corps d'un étudiant ignore `id_user`. Seul l'admin au guichet l'envoie, comme DOC-03 question 9. Le bulletin prend l'étudiant sur la ligne de demande. `id_contexte` est accepté seulement s'il porte un résultat publié de cet étudiant.
- **Octets** : pas d'URL signée, pas de stockage objet. La base de l'école tient le PDF, comme 0116 et 0118. `X-Content-Type-Options: nosniff`, type PDF forcé à la lecture.
- **Droits** : question 2. Le dépôt n'est pas ouvert à l'étudiant.
- **Données** : le libellé libre et le PDF sont ceux de l'étudiant et de son dossier. Aucun montant. Rien n'est envoyé à une IA.
- **Mineurs** : même traitement que T-15. Les demandes des parents restent hors de cet avenant (DOC-03, question 10).
- **EP-19** : le poids de l'onglet et de « Mes demandes » est mesuré dans la PR du lot B. Le PDF n'est pas dans ce poids : il se télécharge à part, taille affichée avant (N3).

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (étape 3). Les codes et les libellés ne citent aucun pays, aucun formulaire d'État, aucune devise. Le PDF, lui, est celui que l'école a préparé.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R1 | [14](../../etude-marche/14-reprendre-et-depasser.md), § 2.1 | appliquée | délai indicatif et frise de DOC-03, inchangés |
| R10, N3 | § 2.2 et § 5 | appliquée | poids affiché avant le PDF ; reprise par `Range` (`envoyerPieceJointe`) |
| R13 | § 2.2 | écartée | le guichet de cet avenant remet un papier, il n'encaisse pas |
| M4 | § 3 | appliquée | le fichier exige une session ; la seule lecture sans compte reste le code d'un document généré |
| M5 | § 3 | appliquée | 404 d'un étudiant à l'autre, fichier compris |
| M17 | § 3 | appliquée | catalogue décidé par le chef, sans barème ni pièce d'un pays écrite dans le code |
| Point 5 du § 4 | études | appliquée | § 7 ter : guichet sans téléphone, téléphone seul, réseau coupé |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Il demande au guichet (DOC-03, question 9). La scolarité marque `guichet` et lui remet l'original. La date `pret_guichet_le` est celle que le secrétariat voit à l'écran. Rien ne dépend d'un appareil de l'étudiant. | intégration : demande créée au guichet, puis `prete` sans fichier |
| **B. Connexion lente ou coupée** | La liste et la frise se relisent hors ligne comme DOC-03. Créer, déposer et télécharger demandent le réseau, et le bouton le dit. Le détail annonce la taille avant l'ouverture. La lecture accepte une plage d'octets. Un étudiant qui n'a qu'un téléphone suit le même chemin dans l'application (lot C). | intégration : `GET` détail sans le `LONGBLOB` ; `Range` → 206 ; parcours mobile : bouton désactivé hors ligne |
| **C. Ordinateur et projecteur, ou rien dans la salle** | La file, le dépôt et le guichet sont sur le site (C1). Rien ne se projette en classe. Sans appareil dans la salle (C2), le chemin est le guichet du contexte A. | parcours du lot B |

Aucun fuseau, aucun format de téléphone et aucun outil de l'État en dur. La date de guichet s'affiche avec le format de date déjà utilisé par l'écran.

## 8. Tests

- **Unitaires** : un code connu ; un libellé vide, 200 caractères, 201 ; code et libellé ensemble refusés ; `bulletin` refuse `fichier` et `guichet` ; `reprendre` refusé hors de `prete` ; une demande ouverte par code ; deux « Autre » de libellés différents ; la sixième demande ouverte refuse.
- **Intégration** :
  - étudiant : 404 sur la demande et sur le fichier d'un autre ;
  - un `id_user` envoyé par l'étudiant est ignoré ;
  - PDF qui n'est pas un PDF, ou plus de 20 Mio : 400 ou 413, aucune ligne de fichier ;
  - délivrer en `fichier` puis `GET` avec `Range` : 206, empreinte stable ;
  - délivrer en `guichet` : `pret_guichet_le` rempli, pas de fichier, pas de `id_document` ;
  - `reprendre` : retour `en_cours`, fichier disparu, alerte ;
  - `reprendre` un document `genere` : 409, le sceau reste ;
  - bulletin : `delivrerReleveAcademique` reçoit l'étudiant de la demande ; un `id_contexte` d'un autre étudiant répond 404 ; sans le service VSC-08, 409 et l'état ne change pas ;
  - délivrer une demande retirée : 409, comme DOC-03.
- **Site (lot B)** : parcours file, dépôt, guichet, phrase de la page publique.
- **Application (lot C)** : catalogue, Autre, poids avant ouverture, phrase sans code, bouton muet hors ligne.

## 9. Étapes de livraison

1. Ce plan, visé par le chef. `suivi.md` est déjà réservé (0121) sur la branche de coordination.
2. **Lot A, Codex** : migration, services, tests, contrat, phrase T-15. `bulletinDemande.js` s'ajoute quand #522 est dans la base de la branche. Tant qu'il n'y est pas, le bulletin se crée et sa délivrance répond 409.
3. **Lot B, agent de Cursor** : onglet Demandes, Mes demandes, phrase publique. Après la fusion de A.
4. **Lot C, agent de Cursor** : écrans de la version C. Après la fusion de A, en parallèle de B, sans fichier commun avec B.

## 10. Risques et retour arrière

- **Un PDF de 20 Mio dans chaque base d'école** grossit les sauvegardes. Parade : un seul fichier par demande, plafond refusé avant l'écriture, durée T-15.
- **Le bulletin avant #522** promet un relevé que le serveur ne sait pas sceller. Parade : 409 explicite, demande laissée `en_cours`, aucun document vide.
- **Un étudiant croit que le tampon se vérifie en ligne.** Parade : phrases de la question 9, des deux côtés.
- **Retour arrière** : § 6. Un fichier présent bloque la descente, comme 0116.

## 11. Hors périmètre

- Les paramètres `annee` et `periode` du serveur de VSC-08, après la fusion de #522.
- Brancher le rôle `scolarite` sur toutes les routes de documents (question 2, si le chef la rouvre).
- Les demandes des parents, les frais d'un document, le courriel à chaque étape, les diplômes demandables.
- Un rendez-vous de retrait, ou une date « emporté par l'étudiant ».
- Créer ou modifier une convention dans STA : la convention du catalogue est le PDF que l'école a déjà préparé.
- Un antivirus, et le stockage objet de la Bibliothèque : le PDF reste dans la base de l'école.


## 12. Complément du 16 déc. : règlement des frais (à écrire par Codex avant le code)

Réponses 10 à 13 du § 3. À décrire ici : où se range le réglage « exige le règlement » par école et par code du catalogue (0121) ; les colonnes de la confirmation manuelle (qui, quand) ; le motif `frais` de l'état `bloquee` et sa phrase ; le point d'accroche que FIN-01 remplira (une fonction `fraisEchusRegles(id_etudiant)` qui répond « inconnu » tant que FIN-01 n'existe pas) ; les fichiers ajoutés au § 5 ; les tests. Relu par le coordinateur avant le code.
