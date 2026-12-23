# DOC-03 · Demandes de documents et leur suivi — conception

| | |
|---|---|
| Module | [DOC](../../plan/modules/DOC-documents-verifiables.md) · chantier à ouvrir par le chef (demande du 9 déc. : « un écran de suivi de la demande ») |
| Branche | `doc/doc-03-demandes` (plan seul), puis `feat/doc-03-demandes` |
| Rédigé par | Claude (session de la version C mobile), le 2026-12-09 |
| **Validé** | par Claude20022002 le 2026-12-09 (« oui pour tout » : les douze propositions du § 3, migration 0113) |

## 1. Objet et critère de « terminé »

Le module prévoit, pour l'étudiant, « ★ demander un document, le télécharger » (fichier du module, actions par rôle). DOC-01 délivre, mais l'étudiant ne peut rien demander : aujourd'hui, il écrit un courriel et attend. Quand la demande bloque, par exemple sur une situation financière à régulariser, on lui répond par courriel de « renouveler la demande » une fois la situation réglée.

DOC-03 : l'étudiant **demande** un document (certificat de scolarité, attestation, relevé), puis **suit** la demande pas à pas jusqu'au document prêt, sans avoir à la refaire quand elle bloque. La scolarité traite une **file** de demandes.

**Terminé** quand :
1. un étudiant demande un document d'un modèle `demandable`, depuis l'application ou le site, et voit ensuite l'état de sa demande ;
2. la scolarité prend la demande, la **bloque** avec un motif et l'action attendue, la **débloque**, la **refuse** avec un motif, ou la **délivre** : ce dernier geste crée un `DocumentDelivre` par le service de DOC-01, et le lie à la demande ;
3. à chaque changement d'état, l'étudiant reçoit une alerte (et une notification push) qui ouvre la demande ;
4. une demande bloquée **reprend** où elle en était une fois débloquée : jamais de « refaites votre demande » ;
5. un étudiant ne voit que ses demandes : une autre donne 404, qu'elle existe ou non ;
6. une frise montre chaque étape, avec sa date et son motif.

## 2. Ce qui existe

- `backend/models/documents.js` : `ModeleDocument`, avec `demandable` (booléen, faux par défaut), et `DocumentDelivre` (contenu figé, empreinte, code de vérification, statut `delivre`, `remplace` ou `revoque`).
- `backend/services/documents/delivrance.js` : délivrance par l'administration (`exigerAdmin`). L'étudiant relit ses documents par `GET /api/documents`. **Réutilisé tel quel** pour délivrer une demande.
- `docs/conception/documents/doc-01-certificats.md` : la question 5 (« demande par l'étudiant ? ») a reçu un oui simple, avec une table `DemandeDocument` esquissée au § 4.3. Elle n'a pas été construite : DOC-03 la reprend et la complète.
- Alertes : `utils/notificationHelper.js` (`creerNotification`, avec lien et push). Le lien `/demandes/<id>` sera ajouté à `mobile/src/alertes/liens.js`.
- Page `/documents` du site : émission, registre et modèles, pour l'administration.
- Application mobile, version C : aucun écran de documents. L'inventaire `docs/conception/application/mob-ab-c-ecrans.md`, § 4, renvoie à ce plan.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Les états | `envoyee` → `en_cours` → `prete`. À tout moment avant `prete` : `bloquee` (motif et action attendue), puis retour à `en_cours` ; `refusee` (motif) ; `retiree` (par l'étudiant, tant qu'elle n'est pas prête) | selon la proposition | oui |
| 2 | Qui traite ? | L'administration (`admin`), comme la délivrance de DOC-01 ; un rôle « scolarité » plus fin viendra avec les habilitations (ADM-01) | selon la proposition | oui |
| 3 | Ce que l'étudiant écrit | Le modèle choisi, plus un **usage** facultatif en texte court (300 caractères au plus : « stage », « banque », « visa »…), pour que la scolarité choisisse la bonne formulation | selon la proposition | non |
| 4 | Exemplaires papier ? | Non dans DOC-03 : le document est délivré sous forme numérique (code de vérification) ; un nombre d'exemplaires viendra si une école le demande | selon la proposition | non |
| 5 | Doublons et limite | Une seule demande ouverte par étudiant et par modèle ; 5 demandes ouvertes au plus par étudiant | selon la proposition | non |
| 6 | Blocage financier automatique (FIN-01, FIN-02) ? | **Non** dans DOC-03 : la scolarité bloque à la main, avec un motif choisi dans une courte liste (situation administrative, situation financière, pièce manquante, autre) et un texte libre. Le lien avec le solde de FIN viendra après FIN-02 | selon la proposition | oui |
| 7 | Ce que voit l'étudiant du motif | Le motif choisi et le texte écrit par la scolarité, **jamais un montant** ni une donnée de FIN | selon la proposition | oui |
| 8 | Délai annoncé (étude R1) | Un délai indicatif par modèle (`delai_jours`, facultatif), affiché à la demande : « en général sous 3 jours ouvrés ». Rien d'affiché sans valeur | selon la proposition | non |
| 9 | Guichet (contexte A, sans téléphone) | La scolarité peut créer une demande **pour** un étudiant, au guichet. Elle suit le même chemin, et l'étudiant la voit s'il se connecte | selon la proposition | non |
| 10 | Parents | Hors DOC-03 (le module prévoit « demander un certificat » pour un parent : fonction à part, avec les comptes parents) | selon la proposition | non |
| 11 | Courriel | Aucun courriel envoyé par DOC-03 : alerte et push seulement, comme les annonces sans courriel. À ouvrir plus tard derrière le quota de courriels existant | selon la proposition | non |
| 12 | Site, côté étudiant | Une page « Mes demandes » sur le site, avec les mêmes états. Proposition : le lot 3, après l'application | selon la proposition | non |

**Précisions du chef, le 9 déc., au début du lot 1** (deux points que le plan laissait ouverts) :

- **Retrait** : la question 1 disait « tant qu'elle n'est pas prête », le schéma et le § 4.1 « si `envoyee` ou `bloquee` ». Le chef retient **`envoyee` ou `bloquee`** : une demande que la scolarité a prise (`en_cours`) ne se retire plus, sauf si elle bloque.
- **Guichet** : une demande créée au guichet pour un étudiant lui envoie **une alerte** (« Demande enregistrée au guichet »). Une demande que l'étudiant crée lui-même n'en envoie pas : il vient de la faire.

## 4. Solution

Une table de demandes et une table d'étapes (la frise). Chaque geste de la scolarité ajoute une étape, change l'état de la demande et prévient l'étudiant. « Délivrer » appelle la délivrance de DOC-01, puis lie le document créé.

```mermaid
stateDiagram-v2
    [*] --> envoyee : l'étudiant demande (ou le guichet)
    envoyee --> en_cours : la scolarité prend
    en_cours --> bloquee : motif + action attendue
    envoyee --> bloquee
    bloquee --> en_cours : débloquée (reprend, rien à refaire)
    en_cours --> prete : délivrée (DocumentDelivre créé et lié)
    envoyee --> refusee
    en_cours --> refusee
    bloquee --> refusee
    envoyee --> retiree : l'étudiant retire
    bloquee --> retiree
    prete --> [*]
    refusee --> [*]
    retiree --> [*]
```

```mermaid
sequenceDiagram
    participant E as Étudiant (application ou site)
    participant S as Serveur (services/documents/demandes.js)
    participant A as Scolarité (site, /documents, onglet Demandes)
    E->>S: POST /api/demandes-documents { id_modele, usage }
    S-->>E: 201, demande « envoyée » (étape 1)
    A->>S: POST /:id/bloquer { motif, texte }
    S-->>E: alerte « Demande bloquée : … » (lien /demandes/:id)
    A->>S: POST /:id/debloquer
    A->>S: POST /:id/delivrer
    S->>S: delivrance.js (DOC-01) → DocumentDelivre
    S-->>E: alerte « Votre document est prêt »
    E->>S: GET /api/documents/:id (poids affiché avant, N3)
```

### 4.1 Routes

| Route | Qui | Rôle |
|---|---|---|
| `GET /api/demandes-documents/modeles` | étudiant | modèles `demandable` et actifs : titre, type, délai indicatif |
| `POST /api/demandes-documents` | étudiant ; admin avec `id_user` (guichet) | créer une demande |
| `GET /api/demandes-documents` | étudiant : les siennes ; admin : la file, filtrée par état | liste |
| `GET /api/demandes-documents/:id` | l'étudiant concerné (404 sinon), admin | détail et étapes |
| `POST /api/demandes-documents/:id/retirer` | l'étudiant concerné | si `envoyee` ou `bloquee` (précision du chef, § 3) |
| `POST /api/demandes-documents/:id/prendre`, `/bloquer`, `/debloquer`, `/refuser`, `/delivrer` | admin | gestes de la scolarité |

Un geste impossible dans l'état courant (délivrer une demande retirée, par exemple) répond 409 avec un message clair.

### 4.2 Application mobile (version C), trois écrans

| Écran | Accès | Contenu |
|---|---|---|
| **Mes documents** (`documents/index.jsx`) | Compte, groupe « Scolarité » ; une alerte | en haut, les demandes en cours (carte : titre du document, état en pastille de couleur, date) ; dessous, les documents prêts ; bouton « Demander un document » ; état vide : « Aucune demande. Un certificat, une attestation ? Demandez-le ici. » |
| **Nouvelle demande** (`documents/demander.jsx`) | Mes documents | choix du document (modèles demandables, délai indicatif), usage facultatif, « Envoyer la demande » ; hors connexion, le bouton est désactivé avec la raison |
| **Suivi d'une demande** (`demandes/[id].jsx`) | Mes documents ; l'alerte | frise verticale des étapes (date, état, motif) ; si bloquée, une carte « Ce qu'il faut faire » avec le texte de la scolarité ; si prête, le document avec son poids et « Ouvrir » ; « Retirer la demande » tant que c'est possible |

Couleurs des états : celles des statuts de la charte (`bloquee` en orange comme « reporté », `refusee` en rouge comme « annulé », `prete` en vert comme « confirmé »), sans couleur seule : l'état est toujours écrit.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/<n°>-demandes-documents.js` | créé | deux tables, colonne `delai_jours` des modèles | 80 |
| `backend/models/documents.js` | modifié | `DemandeDocument`, `EtapeDemandeDocument`, associations | +50 |
| `shared/documents.js` | modifié | `ETATS_DEMANDE`, `MOTIFS_BLOCAGE`, `transitionPermise(de, vers)` | +30 |
| `backend/services/documents/demandes.js` | créé | droits, transitions, étapes, alertes ; appelle `delivrance.js` | 250 |
| `backend/routes/demandeDocumentRoutes.js` | créé | traduction HTTP | 90 |
| `backend/app.js` | modifié | montage `/api/demandes-documents` | +2 |
| `frontend/src/…/documents/Demandes*.jsx` | créé | onglet « Demandes » de la page `/documents` (file, gestes) | 2 × 200 |
| `mobile/src/app/documents/index.jsx`, `demander.jsx`, `demandes/[id].jsx` | créé | trois écrans du § 4.2 | 3 × 200 |
| `mobile/src/documents/demandes.js` | créé | lecture, frise, textes (français, anglais) | 150 |
| `mobile/src/alertes/liens.js` | modifié | `/demandes/<id>` → écran de suivi | +3 |
| `docs/api/documents.md` | modifié | contrat des routes | +60 |
| Tests (§ 8) | créés | | |

## 6. Données et migration

Migration **0113** (`0113-demandes-documents.js`) : libre sur `main` et sur toutes les branches au 9 déc. ; à inscrire dans `suivi.md` par le coordinateur. Le module propriétaire est DOC.

```text
DemandesDocuments
  id_demande        PK
  id_user           → Users (l'étudiant), NOT NULL
  id_modele         → ModelesDocuments, NOT NULL
  usage             VARCHAR(300) NULL
  etat              VARCHAR(12) NOT NULL  (envoyee | en_cours | bloquee | prete | refusee | retiree)
  motif_code        VARCHAR(30) NULL      (dernier blocage ou refus)
  motif_texte       VARCHAR(500) NULL
  id_document       → DocumentsDelivres NULL (rempli à « prete »)
  creee_par         → Users (l'étudiant, ou l'admin du guichet)
  createdAt, updatedAt
  INDEX (id_user, etat), INDEX (etat, createdAt)

EtapesDemandesDocuments
  id_etape          PK
  id_demande        → DemandesDocuments ON DELETE CASCADE
  etat              VARCHAR(12) NOT NULL
  motif_code, motif_texte
  par               → Users NULL
  le                DATETIME NOT NULL

ModelesDocuments
  + delai_jours     SMALLINT UNSIGNED NULL
```

Seulement de l'**ajout** (étendre) : aucune colonne existante n'est changée. Sur une base qui a déjà des documents, rien ne bouge : aucun modèle ne devient demandable sans que l'administration coche `demandable`. Pour revenir en arrière, la migration descendante retire les deux tables et la colonne.

## 7. Sécurité, isolation et exigences produit

- **Isolation** : l'étudiant ne lit et ne retire que ses demandes. Le service filtre par `id_user = req.user.id_user` ; une demande d'un autre donne 404 (comme `documentIntrouvable`). Le client n'envoie jamais `id_user`, sauf l'admin au guichet.
- **Droits** : les gestes de la scolarité passent par `exigerAdmin` (DOC-01). Le modèle demandé doit être `demandable` et `actif`, ce que le serveur vérifie.
- **Données** : le motif montré à l'étudiant est le texte de la scolarité. Aucun montant, aucune donnée de FIN (question 7). Rien n'est envoyé à une IA.
- **Mineurs** : sans objet pour l'étudiant majeur du supérieur. Pour un élève mineur, les demandes des parents sont hors périmètre (question 10).
- **EP-19** : poids des trois écrans mesuré dans la PR du lot 2.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur (étape 3), d'après la demande du chef et le courriel de démonstration. Rien n'est propre à un pays : les motifs et les délais viennent de l'école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R1 | Un délai de réponse, « ce qui suit » en étapes | appliquée | délai indicatif par modèle (question 8), frise des étapes, et « ce qu'il faut faire » quand la demande bloque |
| N3 | Le poids affiché avant chaque téléchargement, et la reprise après coupure | appliquée | le document prêt montre son poids avant « Ouvrir » ; la lecture reprend celle des documents de DOC-01 |
| R13 | Guichet, avec reçu numéroté | écartée ici | le paiement d'un document (frais) relève de FIN-01 ; DOC-03 n'encaisse rien. Le guichet de la question 9 sert à demander pour un étudiant sans appareil |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | il demande au guichet : la scolarité crée la demande pour lui (question 9), et lui remet le document imprimé, qui porte son code de vérification | test d'intégration « demande créée au guichet » |
| **B. Connexion lente ou coupée** | la liste et le suivi se lisent hors ligne (copie de la dernière lecture, avec son heure) ; créer ou retirer une demande demande le réseau, et le bouton le dit ; poids des écrans mesuré (EP-19) ; poids du document affiché avant l'ouverture (N3) | test mobile de la copie hors ligne ; mesure dans la PR |
| **C. Ce qu'a l'école** | la scolarité traite la file depuis le site (C1). Sans appareil dans la salle (C2) : sans objet, la demande ne se fait pas en classe | — |

## 8. Tests

- **Serveur, unitaires** : `transitionPermise` pour chaque couple d'états ; limites (une demande ouverte par modèle, 5 au plus).
- **Serveur, intégration** :
  - un étudiant crée, liste et lit les siennes, mais reçoit 404 sur celle d'un autre ;
  - un modèle non demandable donne 400 ;
  - l'admin prend, bloque, débloque et délivre : un `DocumentDelivre` est créé et lié, la frise compte 5 étapes, et l'étudiant a 4 alertes ;
  - délivrer une demande retirée donne 409 ;
  - le guichet crée une demande pour un étudiant.
- **Mobile** : les liens d'alerte `/demandes/<id>` ; la frise ; la lecture hors ligne ; aucun montant affiché.
- **Site** : un parcours de la file (prendre, bloquer, délivrer).

## 9. Étapes de livraison

1. Ce plan, validé par le chef ; numéro de migration réservé.
2. **Lot 1, serveur** : migration, modèles, service, routes, tests, contrat d'API.
3. **Lot 2, application mobile** : les trois écrans (version C), branchés sur le lot 1.
4. **Lot 3, site** : onglet « Demandes » de `/documents` pour la scolarité, puis « Mes demandes » pour l'étudiant (question 12).

Les lots 2 et 3 peuvent avancer en parallèle une fois le lot 1 fusionné (deux agents, fichiers distincts).

## 10. Risques et retour arrière

- **Une file non traitée** donne une promesse non tenue. Parade : le délai indicatif n'est affiché que si l'école l'a rempli, et la file de l'administration montre l'âge de chaque demande.
- **Un motif blessant ou trop précis** sur une situation financière. Parade : des motifs choisis dans une liste, plus un texte court, sans montant (question 7).
- **Retour arrière** : migration descendante (deux tables, une colonne) ; aucun document délivré n'en dépend.

## 11. Hors périmètre

- Le blocage automatique d'après le solde de FIN (après FIN-02).
- Les frais d'un document, leur paiement et leur reçu (FIN-01).
- Les demandes des parents.
- Les exemplaires papier et le retrait au guichet avec rendez-vous.
- Le courriel à chaque étape.
- Les diplômes : non demandables (DOC-02, question 3).
