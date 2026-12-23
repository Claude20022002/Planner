# MOB-23 · Lot 7a · Attestation de travail et demande libre

| | |
|---|---|
| Modules | [MOB](../../plan/modules/MOB-application.md) et [DOC](../../plan/modules/DOC-documents-verifiables.md) |
| Branche | `etude/mob-23-l7-documents-enseignant` |
| Rédigé par | Codex, le 23 décembre 2026 |
| Plan parent | [MOB-23, § 4.4](mob-23-applications-enseignant.md), visé le 23 décembre à 0 h 14. Découpage décidé par le chef à 1 h 33. |
| **Validé** | **Par le chef, le 23 déc. 2026 à 2 h 02** (outil de questions), avec toutes les propositions de Q1 à Q3 et de Q6 à Q10 ; migration **0129** réservée par le coordinateur |

## 1. Objet et critère de « terminé »

Depuis Applications, rubrique Mes documents, l’enseignant demande une attestation de travail ou décrit en texte libre le document dont il a besoin. Il suit la demande sur téléphone ou sur le site. La direction confirme la période d’enseignement et délivre l’attestation. Pour une demande libre, elle dépose un PDF privé ou prépare une remise au guichet.

Le lot est terminé quand l’attestation issue du registre DOC s’affiche sur le téléphone, s’imprime depuis le site en français et en anglais et se vérifie par code saisi ou par QR. La direction peut traiter les deux types de demande de bout en bout. Les parcours étudiants de DOC-03, dont les frais et la remise au guichet, passent sur une base existante et une base neuve.

## 2. Ce qui existe

| Élément | Source et constat | Réemploi proposé |
|---|---|---|
| Demandes DOC-03 | [`demandes.js` L112](../../../backend/services/documents/demandes.js#L112), [L142](../../../backend/services/documents/demandes.js#L142), [L181](../../../backend/services/documents/demandes.js#L181) et [L214](../../../backend/services/documents/demandes.js#L214). La création et le retrait sont réservés à l’étudiant. La création verrouille le compte avant le contrôle des doublons et du plafond. Le traitement verrouille la demande. | Demandes, frise, transitions, notifications après validation et réponse `404` pour un dossier hors portée. |
| Catalogue et droits | [`catalogueDemandes.js`](../../../shared/catalogueDemandes.js) définit six codes étudiants et les trois modes de remise. [`fraisDemande.js` L9](../../../backend/services/documents/fraisDemande.js#L9) gère leurs réglages. [`droitsDocuments.js`](../../../backend/services/habilitations/droitsDocuments.js) porte le droit historique du guichet. [`Documents.jsx` L25](../../../frontend/src/pages/Documents.jsx#L25) choisit les onglets et [`RoutesDocuments.jsx` L12](../../../frontend/src/routes/RoutesDocuments.jsx#L12) réserve le lien d’alerte à l’étudiant. | Un portail et deux accès à la file selon le profil du dossier et les droits du compte. Le circuit étudiant garde son catalogue. |
| Émission et archive | [`emission.js` L32](../../../backend/services/documents/emission.js#L32) prépare le contenu figé et [L52](../../../backend/services/documents/emission.js#L52) exige aujourd’hui un destinataire étudiant. [`commun.js` L28](../../../backend/services/documents/commun.js#L28) présente le contenu figé avec l’état courant. [`modelesDeDepart.js` L56](../../../backend/services/documents/modelesDeDepart.js#L56) installe les modèles existants si la table est vide. [`archive.js` L27](../../../backend/services/documents/archive.js#L27) rend un HTML privé. [`documentRoutes.js` L89](../../../backend/routes/documentRoutes.js#L89) remet cette archive en pièce jointe de gestion. | Émission distincte pour le titulaire enseignant, puis registre, numérotation, sceau, archive HTML et révocation DOC-02. Préserver l’installation des modèles de départ étudiants même si le modèle enseignant est installé le premier. |
| Impression sur le site | Dans le registre, l’action à [`DocumentsRegistre.jsx` L204](../../../frontend/src/pages/DocumentsRegistre.jsx#L204) appelle `reimprimer` [L103](../../../frontend/src/pages/DocumentsRegistre.jsx#L103). [`DocumentsPdf.jsx` L85](../../../frontend/src/pages/DocumentsPdf.jsx#L85) rend le titre et le texte échappés, le QR et le code en clair. [L106](../../../frontend/src/pages/DocumentsPdf.jsx#L106) génère le QR avec `qrcode`, ouvre une fenêtre HTML et appelle `print()` [L123](../../../frontend/src/pages/DocumentsPdf.jsx#L123). Le lien de vérification vient de l’origine du site [L20](../../../frontend/src/pages/DocumentsPdf.jsx#L20). Le rendu général lit l’identité d’école courante et formate la date en français [L23](../../../frontend/src/pages/DocumentsPdf.jsx#L23), [L107](../../../frontend/src/pages/DocumentsPdf.jsx#L107) et [L119](../../../frontend/src/pages/DocumentsPdf.jsx#L119). | Reprendre cette impression navigateur pour l’attestation. Rendre ses mentions depuis le document figé et adapter les libellés et les dates à la langue de délivrance. |
| Affichage sur le téléphone | [`demandes/[id].jsx` L125](../../../mobile/src/app/demandes/%5Bid%5D.jsx#L125) lit la demande puis, si elle est prête et liée à un document, appelle [`demandesApi.js` L20](../../../mobile/src/documents/demandesApi.js#L20) sur `/documents/:id`. La carte [`demandes/[id].jsx` L43](../../../mobile/src/app/demandes/%5Bid%5D.jsx#L43) affiche le titre, la date et le code, et ouvre le texte figé. La remise PDF utilise le chemin `fichier` [L62](../../../mobile/src/app/demandes/%5Bid%5D.jsx#L62) et [`demandesApi.js` L25](../../../mobile/src/documents/demandesApi.js#L25). | Reprendre la carte de lecture. Donner accès depuis le téléphone à la page d’impression du site de l’école. Le téléchargement PDF existant sert à la réponse manuelle. |
| PDF privé et identité | [`fichierDemande.js`](../../../backend/services/documents/fichierDemande.js) limite le dépôt à 20 Mio. [`demandeDocumentRoutes.js` L85](../../../backend/routes/demandeDocumentRoutes.js#L85) reçoit le PDF brut et la route fichier le transmet via le service de pièces jointes privées. [`Enseignant.js`](../../../backend/models/Enseignant.js) ne renseigne pas les dates d’engagement. | Dépôt, poids affiché et reprise du PDF DOC-03. La direction confirme les dates de travail d’après les pièces qu’elle détient. |

## 3. Questions et réponses

La réponse Q4 du plan parent fixe les documents du lot 7. La numérotation ci-dessous reprend les questions du plan du lot 7 avant découpage.

| N° | Question pour 7a | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| Q1 | Qui traite les demandes, délivre et révoque ? Comment une ancienne enseignante fait-elle sa demande ? | Donner à la direction des droits distincts de lecture, de traitement et de révocation. Elle sollicite ses RH pour vérifier l’engagement. Le dépôt en ligne est réservé à l’enseignant connecté. Un ancien enseignant passe par l’école. | Proposition retenue (chef, 23 déc., 2 h 02) | Droits |
| Q2 | Que certifie l’attestation de travail ? | L’enseignement dans l’établissement pendant la période demandée, confirmée par la direction d’après ses justificatifs. Même document pour permanents et vacataires, avec nom, prénom, établissement, période et date de délivrance. Le modèle se limite à ces mentions et à la vérification. | Proposition retenue (chef, 23 déc., 2 h 02) | Modèle |
| Q3 | Quelles dates et quels doublons accepter ? | Deux dates civiles inclusives pour le travail, jusqu’à la veille dans le fuseau de l’école, sur 366 jours au plus. Reprendre le plafond DOC-03 de cinq demandes ouvertes par compte et profil. Parmi les demandes ouvertes, dédupliquer travail par période et demande libre par texte normalisé. | Proposition retenue (chef, 23 déc., 2 h 02) | Saisie |
| Q4 | Rapprochement entre publication, appel et visa | Retirée de 7a. Reprise dans [7b](mob-23-l7b-attestation-service.md). | Après la présentation | |
| Q5 | Attribution des heures et périodes à zéro | Retirée de 7a. Reprise dans [7b](mob-23-l7b-attestation-service.md). | Après la présentation | |
| Q6 | Comment instruit-on et remet-on une demande libre ? | Demander un texte de 1 à 300 caractères, sans pièce au dépôt. La direction dépose un PDF privé de 20 Mio au plus ou annonce une remise au guichet. Reprendre les motifs DOC-03 hors frais. | Proposition retenue (chef, 23 déc., 2 h 02) | Demande libre |
| Q7 | Que voit le tiers qui saisit le code ? Quelle validité porte l’attestation ? | Afficher statut, type, établissement et date de délivrance, ainsi que la date de révocation prévue par DOC-02. Garder le nom et la période privés. Le tiers peut demander à l’école de confirmer les mentions. Prévoir une validité sans expiration métier par défaut, avec révocation puis nouvelle demande pour une correction. | Proposition retenue (chef, 23 déc., 2 h 02) | Vérification |
| Q8 | Quelles données conserver et jusqu’à quand ? | Étendre T-15. À l’anonymisation, retirer les demandes, les frises, les PDF privés et le lien au compte dans le registre. Conserver le contenu scellé et l’archive selon la règle de conservation validée avec le juriste, puis les purger. Faire confirmer le point de départ proposé au § 7. | Proposition retenue (chef, 23 déc., 2 h 02) | Conservation |
| Q9 | Quel rendu proposer pour l’attestation de travail ? | Rendu HTML imprimable DOC-02 à partir du contenu figé, avec code lisible et QR, en FR et EN. L’arabe suit la règle de l’application. L’agent choisit la langue active du document à la délivrance. Sur téléphone, lire l’attestation puis ouvrir le site de l’école pour imprimer selon les capacités du navigateur. | HTML, code, QR et périmètre de langues fixés par le découpage. Parcours et choix de langue proposés, retenus (chef, 23 déc., 2 h 02). | Rendu |
| Q10 | Quand activer 7a et quand réserver sa migration ? | Activer la création par installation d’école après la recette serveur, site et téléphone. Prévoir une option serveur pour interrompre les nouveaux dépôts et laisser le suivi et le traitement accessibles. Le coordinateur réserve le numéro au visa. | Proposition retenue (chef, 23 déc., 2 h 02) ; migration `0129` | Mise en service |

## 4. Solution

### 4.1 Parcours et délivrance

| Code | Dépôt et traitement | Remise |
|---|---|---|
| `attestation_travail` | L’enseignant saisit `periode_debut` et `periode_fin`. La direction vérifie puis confirme les dates telles que déposées. Si les dates sont erronées, elle explique le motif et invite à déposer une nouvelle demande. Elle choisit la langue du document parmi celles ouvertes par Q9. | L’attestation et son code sont inscrits dans le registre DOC. Le titulaire lit l’attestation sur téléphone ou sur le site. La direction et le titulaire peuvent imprimer depuis le site tant que le document est valide. |
| `demande_libre` | L’enseignant décrit son besoin. Le champ privé `usage` conserve ce texte. La direction prépare manuellement la réponse. | PDF privé déposé par l’école ou remise au guichet. Le dossier reste dans DOC-03. |

Les états `envoyee`, `en_cours`, `bloquee`, `prete`, `refusee` et `retiree` et les transitions DOC-03 sont réutilisés. Le titulaire peut retirer une demande envoyée ou bloquée. La reprise d’une demande prête concerne la remise manuelle selon la règle DOC-03. Pour corriger une attestation émise, la direction révoque le document puis traite une nouvelle demande. La demande d’origine affiche le statut courant du document et perd l’action d’impression à la révocation. Les alertes de suivi donnent un lien authentifié vers le dossier et indiquent le changement d’état.

### 4.2 Impression et langues

Le site réutilise le rendu `imprimerDocument`. Une page authentifiée `/documents/:id/imprimer` charge le document via l’API privée, affiche son état et propose l’impression. Le téléphone garde l’aperçu natif et ouvre cette page sur l’origine web configurée pour l’école. Si une connexion web est nécessaire, le site ramène l’utilisateur à cette page après authentification. L’URL porte l’identifiant privé du document. Les mentions et la preuve d’accès restent dans la session. Une imprimante non disponible sur téléphone laisse l’aperçu et la remise papier par l’école accessibles.

Le titre, le corps, les dates civiles, le nom de l’établissement et la langue de l’attestation sont figés à la délivrance. Le rendu reprend ces mentions et produit le code lisible, le QR de la page publique et les libellés dans la langue du document. Pour l’en-tête de 7a, le nom d’école figé suffit. Prévoir l’isolation du code en lecture de droite à gauche. FR et EN sont ouverts à la délivrance. Les textes d’interface suivent RI-28 et le sens de lecture prévu par l’application. L’ouverture de l’arabe suit la règle UIX-04 et la disponibilité dans l’application, avec contrôle du rendu RTL avant ouverture. L’archive administrative DOC-02 demeure privée et le navigateur fournit l’impression HTML avec les dépendances déjà présentes.

### 4.3 Contrat HTTP proposé pour le téléphone et le site

Base des demandes `/api/demandes-documents`. Le profil et le compte du titulaire viennent de la session. Pour la liste de gestion, `profil=enseignant` sélectionne la file enseignant et requiert son droit de lecture. La file étudiante reste le choix par défaut pour ses gestionnaires. Les routes par ID déterminent le droit selon le profil enregistré et la portée de l’objet. Les mutations web gardent la protection CSRF existante.

| Route | Contrat 7a |
|---|---|
| `GET /catalogue/enseignant` | `{data:[{code,delai_jours}],creation_active}`. Codes `attestation_travail` et `demande_libre`, libellés traduits par les clients, délai indicatif nullable. Le catalogue est réservé au rôle enseignant ou à la gestion habilitée. |
| `POST /` | Travail `{code_catalogue:"attestation_travail",periode_debut,periode_fin,reference_creation}`. Libre `{code_catalogue:"demande_libre",texte,reference_creation}`. Dates `AAAA-MM-JJ`. Le client garde le même UUID lors d’une relance du même dépôt. `201` à la création, `200` pour la relance identique, `409 REFERENCE_CREATION_REUTILISEE` si la référence désigne un autre contenu. Le serveur refuse les champs hors contrat. |
| `GET /` et `GET /:id` | Liste `{data:[…]}` et détail objet avec `id`, `profil_demandeur`, `code_catalogue`, `titre`, `etat`, `cree_le`, `periode_debut`, `periode_fin`, `texte`, motifs, `mode_delivrance`, `id_document`, `statut_document`, `pret_guichet_le`, `fichier:{nom,type_mime,taille}` ou `null`. Les champs sans objet sont nuls. Le titulaire reçoit les plus récentes d’abord. La file `?profil=enseignant&etat=ouvertes` reprend l’ordre par ancienneté et ajoute l’identité du titulaire. Le détail ajoute la frise. L’identité des agents est réservée à la gestion habilitée. |
| `POST /:id/retirer`, `/prendre`, `/bloquer`, `/debloquer`, `/refuser`, `/reprendre` | Retrait par le titulaire, autres gestes par la direction habilitée. Même détail et mêmes transitions DOC-03. Blocage et refus reçoivent `{motif,texte}` avec les motifs existants hors frais. Le conflit d’état renvoie `409 ETAT_INCOMPATIBLE`. |
| `POST /:id/delivrer` | Travail `{mode:"genere",periode_confirmee:true,langue}` avec `fr` ou `en`. Demande libre `{mode:"guichet"}` ou corps `application/pdf` et paramètre `nom`, comme DOC-03. `200` avec le dossier mis à jour. En cas de réponse perdue, le détail indique si l’état est prêt. Une répétition sur un état prêt ne produit ni second document ni nouvelle frise. |
| `GET /:id/fichier` | Réponse PDF de la demande libre prête en mode `fichier`. Titulaire ou gestion habilitée. Retour `200` ou `206`, `ETag`, `Range`, `416` hors plage et `404` pour un fichier absent ou hors portée. Autorisation à chaque reprise. |
| `GET /api/documents/:id` | Détail privé DOC-02 selon le titulaire et la file habilitée. Pour 7a, `id`, `type`, `titre`, `texte`, `ecole`, `periode_debut`, `periode_fin`, `langue`, `code`, `delivre_le`, `statut` et `revoque_le` au besoin. Le site et le téléphone se fondent sur `statut`. |
| `POST /api/documents/:id/revocation`, `GET` et `POST /api/documents/:id/archive` | Contrats DOC-02, droit dédié à la révocation et droit de gestion du dossier pour l’archive. |
| `GET /api/documents/verification/:code` | Vérification publique DOC-02. Sortie 7a bornée par Q7. |

Les erreurs suivent [le format de l’API](../../api/ERREURS.md). Prévoir `400` pour un type, un mode ou une date invalide, `401` sans session, `403` pour une fonction interdite, `404` hors portée, `409` pour une limite, un doublon ou un état incompatible, et `503` si DOC-02 ne peut attribuer un code ou enregistrer le document scellé. Lorsque la création est fermée, le catalogue renvoie `creation_active:false` et un nouveau dépôt reçoit `403 FONCTION_INACTIVE`. Un nouvel essai avec la référence exacte d’un dépôt déjà enregistré peut en relire l’issue.

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant D as Demandes DOC
    participant G as Direction
    participant R as Registre DOC
    E->>D: Déposer la demande
    D-->>E: Demande envoyée
    G->>D: Prendre et instruire la demande
    alt Attestation de travail
        G->>D: Confirmer les dates et choisir la langue
        D->>R: Figer les mentions et inscrire le code
        D-->>E: Attestation prête à lire ou à imprimer
    else Demande libre
        G->>D: Déposer le PDF ou indiquer la remise au guichet
        D-->>E: Réponse prête
    end
```

## 5. Fichiers prévus pour l’implémentation

| Fichiers | Action | Rôle et taille visée |
|---|---|---|
| `backend/migrations/0129-demandes-documents-enseignants.js`, `backend/models/documents.js` | Créer, modifier | Schéma additif et validations. Cible de 300 lignes par fichier. |
| `shared/catalogueDemandes.js`, `shared/documents.js`, `backend/services/habilitations/droitsDocuments.js` | Modifier | Codes propres à chaque catalogue, type d’attestation et droits. |
| `backend/routes/demandeDocumentRoutes.js`, `backend/routes/documentRoutes.js`, `backend/services/documents/`, `backend/services/desactivation/anonymisation.js` | Adapter les routes et les services concernés | Contrat, traitement, émission, rendu d’archive, vérification et purge. Cible de 200 lignes pour les contrôleurs et de 300 pour les services. |
| `frontend/src/pages/Documents.jsx`, `frontend/src/pages/DocumentsPdf.jsx`, `frontend/src/pages/documents/`, `frontend/src/routes/RoutesDocuments.jsx`, `frontend/src/services/demandesDocuments.js`, `mobile/src/app/documents/`, `mobile/src/app/demandes/`, `mobile/src/documents/` et entrées de navigation | Adapter | Formulaire, file, aperçu, impression et remise. |
| `docs/api/documents.md`, modules DOC et MOB, `docs/conformite/registre-traitements.md` | Actualiser à la livraison | Contrat livré et traitement T-15 actualisé. |

## 6. Données et migration

Une migration additive DOC `0129`. Le coordinateur réserve le numéro au visa. `periode_debut` et `periode_fin` restent toutes les deux, car l’attestation de travail doit reproduire la période demandée puis confirmée par la direction.

| Table | Colonnes et contraintes nécessaires à 7a |
|---|---|
| `DemandesDocuments` | `profil_demandeur VARCHAR(12) NOT NULL DEFAULT 'etudiant'`, limité à `etudiant` et `enseignant`, pour conserver la portée de chaque dossier même si le compte change de rôle. `periode_debut DATE NULL` et `periode_fin DATE NULL`, requises et ordonnées pour `attestation_travail`, nulles pour les autres types. `reference_creation CHAR(36) NULL`, requise pour les dépôts enseignants, avec unicité `(id_user, profil_demandeur, reference_creation)` pour les relances. Réutiliser `usage VARCHAR(300)` pour le texte libre. Valider l’association profil, code, période et texte dans le service et ajuster la validation du modèle de demande. |
| `ModelesDocuments` | `code_catalogue_enseignant VARCHAR(30) NULL UNIQUE`, avec `attestation_travail` comme seule valeur non nulle de 7a. Cette clé donne un modèle stable au registre, qui exige `id_modele`, et empêche une double installation. Le modèle a le `code_type` réservé `attestation_travail` et `demandable=false`. Les modèles étudiants gardent une clé nulle. |
| `DocumentsDelivres` | Schéma conservé. Le `type` réservé déjà stocké dans `contenu_fige` identifie une attestation de travail, y compris après anonymisation. Le filtre de portée s’applique dans les requêtes du registre avant pagination ou limite. Le JSON existant porte la période et la langue, en plus du titre, du texte et de l’identité d’école figés. |
| `EtapesDemandesDocuments`, `FichiersDemandesDocuments`, réglages des frais | Schémas conservés. Le PDF privé est lié à la demande libre. Les réglages de frais continuent de servir les seuls codes étudiants. |

La migration initialise les dossiers existants par la valeur par défaut du profil. Les autres colonnes ajoutées sont nulles pour les lignes existantes. À l’usage, installer le modèle enseignant par clé unique, même quand l’école a déjà ses modèles étudiants. Son titre et son corps FR et EN viennent de modèles de départ maintenus ensemble dans le code. L’enregistrement dédié fournit l’ancrage DOC et garde son état `actif`. L’émission directe et les écritures de modèles du circuit étudiant refusent ce type réservé. Une désactivation du modèle est respectée lors des ouvertures suivantes et signalée au gestionnaire si elle empêche une délivrance.

La création verrouille le compte et vérifie la référence avant le plafond et les doublons. Pour la délivrance et l’anonymisation, prendre les verrous dans l’ordre compte puis demande et vérifier de nouveau l’état et le titulaire. La transaction valide le document, la demande prête et la frise, ou le dépôt PDF et la frise pour une réponse manuelle. L’archive HTML et les alertes suivent la validation. Un échec d’archivage se traite par le réarchivage DOC-02 à partir du même contenu figé, avec la clé d’école d’origine. La descente de `0129` est réservée à une base sans données 7a. Après usage, conserver ce schéma et suivre le repli du § 10.

## 7. Sécurité, isolation et exigences produit

- **Droits.** Proposer `documents.enseignants.demandes.lire`, `documents.enseignants.demandes.traiter` et `documents.enseignants.revoquer` à la direction. Lire sa demande relève du rôle titulaire et de la propriété. L’administration technique et la scolarité gardent leurs accès étudiants actuels. Vérifier aussi les routes historiques par ID, les listes, les archives et l’émission directe. Un compte autorisé aux deux files choisit la file de gestion. Le contexte d’école vient de l’installation et de la session. La vérification publique utilise l’école du site.
- **Données privées.** Valider dates, types, état et format des PDF. Échapper les valeurs rendues en HTML. Les réponses privées portant le dossier ou le document généré utilisent `private, no-store`. Les PDF utilisent les gardes DOC-03 à chaque lecture ou reprise. Sur mobile, limiter le cache du dossier enseignant à l’état et à la frise sans motif textuel. Garder l’attestation nominative et le texte libre pour la lecture connectée, et cloisonner les fichiers demandés par compte et par école. Purger les copies gérées par l’app à la déconnexion. Le journal conserve l’acteur, l’action, l’objet et l’heure. Les alertes et journaux excluent le texte libre, l’identité du titulaire et le code de vérification.
- **Sortie publique.** Conserver les gardes DOC-02, notamment `no-store`, `noindex` et la limitation de débit. Le serveur limite la publication au statut et aux mentions autorisées par Q7 pour `attestation_travail`, même si une configuration du modèle ouvre d’autres champs. Croiser avec les mentions imprimées lorsque la règle DOC-02 s’applique. La vérification porte sur l’inscription et le statut. Les pièces et le motif de révocation restent privés.
- **T-15 et conservation.** Déclarer la demande de personnel, la période de travail, l’identité du titulaire, le texte libre, la frise, le PDF manuel et le contenu figé. Destinataires proposés, par finalité, l’enseignant concerné, la direction habilitée et le tiers détenteur du code pour les seuls champs publics. Faire confirmer la finalité, la base et la durée par l’école et son juriste. R-11 est provisoire. Pour le point de départ, proposer la clôture de l’année scolaire du dossier clos ou celle de l’année de délivrance pour une attestation. Remonter à la direction les dossiers sans année de clôture identifiable. Les copies exportées sont traitées selon les règles de l’école.
- **Anonymisation et purge.** Le flux [`anonymisation.js`](../../../backend/services/desactivation/anonymisation.js) doit supprimer les demandes enseignant, les frises et les PDF privés, puis mettre à `NULL` le lien `DocumentsDelivres.id_user` de l’attestation sans réécrire les mentions scellées. À l’échéance validée, purger les dossiers, les pièces, le registre et ses archives. Rendre la suppression de l’objet rejouable et empêcher le réarchivage d’un document en purge. Le code purgé produit `invalide`. Appliquer le traitement des sauvegardes prévu en T-20.
- **Isolation et vérification.** I-1 pour la base, les requêtes et les verrous DOC, I-2 pour les alertes, I-3 pour l’identité de l’école, I-7 pour la purge, I-8/I-12/I-13 pour les liens et la session, I-10 pour la vérification publique et I-14 pour le journal. Vérifier les préfixes de stockage et les sauvegardes d’école. Appliquer EP-4, EP-9, EP-11 à EP-16 selon les surfaces, et EP-18/19 ci-dessous. Joindre la grille RI § 9 à la PR d’interface. Tester clavier, lecteur d’écran, zoom à 200 %, écran à 320 px, cibles de 44 × 44 et lecture RTL. Relire les textes d’interface avec RI-60. [Règles d’interface](../../plan/regles-interface.md) · [Code moderne et sécurité](../../plan/code-moderne.md)

## 7 bis. Ce que disent les études

Le lot sert d’abord les enseignants du supérieur. Les dates civiles suivent le fuseau de l’établissement et les attestations reprennent son identité. Le même parcours peut servir en formation professionnelle.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R10 / N3 | Poids et reprise des téléchargements | Appliquée | Le PDF fourni par l’école affiche son poids, reprend par `Range` et vérifie le même `ETag`. |
| M2, M3, M4, M5 | Refus expliqués, contrôle actif, routes fermées et isolation | Appliquée | Motifs de traitement, droits serveur, vérification publique DOC-02 et tests intercomptes et interécoles. |
| M6, M13 | Envois sortants et trace | Appliquée | Rendu sur le site de l’école, alertes de suivi sobres et traitement déclaré dans T-15. |
| M9, M10, M11, M14 | Traduction, téléphone et accessibilité | Appliquée | Réemploi du portail, texte figé accessible, impression navigateur et contrôle RTL. |
| M12 / N1 | Écran léger | Appliquée | Mesurer le chargement initial web et mobile. Charger le PDF privé à la demande. |
| M17, M18 | Neutralité et supérieur | Appliquée | Identité et fuseau d’école, même attestation pour un permanent ou un vacataire. |
| R13 / N6 et § 6 | Caisse, guichet financier et paie | Écartées | Le guichet remet une pièce administrative préparée par l’école. |

[Synthèse des études de Planner](../../etude-marche/14-reprendre-et-depasser.md)

## 7 ter. EP-18 dans tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un élève sans téléphone ni ordinateur** | La demande est celle de l’enseignant. L’école peut l’accompagner au guichet et lui remettre le document sur papier. | Parcours web et remise papier sans compte ni appareil étudiant. |
| **B. Connexion lente ou coupée** | La saisie reste dans le formulaire ouvert. L’envoi attend le réseau et garde la référence si la réponse se perd. L’état mis en cache est daté, et la lecture des mentions privées reprend en ligne. Le poids du PDF manuel est annoncé avant transfert et le téléchargement reprend après une coupure. | Essai Slow 3G à 400 kbit/s et 400 ms, coupure à la création puis au téléchargement. Mesurer et reporter le poids du premier chargement et des écrans hors médias à la demande dans la PR, selon EP-19. |
| **C. Projecteur ou salle sans équipement** | Les dossiers nominatifs se traitent sur un écran privé. L’école imprime au guichet et remet les pièces préparées. Le code se saisit à la main si le tiers n’a pas de caméra. | Imprimer en FR et EN, saisir le code imprimé, scanner le QR et effectuer une remise papier. |

## 8. Tests à écrire après le visa

| Niveau | Cas et preuve |
|---|---|
| Migration et modèles | Base neuve vide, base peuplée DOC-03, première utilisation du modèle enseignant avant ou après les modèles étudiants, deux initialisations simultanées, modèle désactivé. Vérifier les anciens codes et les anciens modèles avec [`documentsDemandes.test.js`](../../../backend/tests/integration/documentsDemandes.test.js) et [`demandesCatalogue.test.js`](../../../backend/tests/integration/demandesCatalogue.test.js), frais et guichet compris. |
| Contrat et concurrence | Deux types, transitions, dates invalides et cas limites du fuseau, texte et champs refusés, plafond et doublon en parallèle, relance après réponse perdue, délivrance unique face à deux agents, panne MinIO puis réarchivage. Contrôler la portée de chaque route avec deux enseignants, la scolarité seule, un changement de rôle et une autre école dont les ID se recoupent. Étendre [`documentsDeuxEcoles.test.js`](../../../backend/tests/integration/documentsDeuxEcoles.test.js). |
| Registre et vie privée | Attestation issue du contenu figé après changement de nom de l’école ou du titulaire, code et QR valides, révocation puis correction, sortie publique bornée, refus d’impression et d’accès hors portée, anonymisation concurrente avec délivrance, purge des fichiers et archives, code purgé, alertes et journaux sobres. |
| Site et téléphone | Demander, suivre et retirer sur téléphone, instruire et délivrer sur site, ouvrir et imprimer depuis le navigateur du téléphone après authentification et sur ordinateur. Imprimer FR et EN avec date, code et lecture du QR. Vérifier le RTL dans les conditions UIX-04. Tester taille et reprise `206` d’un PDF manuel, remise au guichet, fermeture de la création, déconnexion et essais d’accessibilité et de réseau du § 7. |

## 9. Étapes de livraison

1. Le coordinateur relit et transmet les questions en attente au chef. Le chef vise 7a. Le coordinateur réserve `0129` et fait consigner le visa dans la conception avant le code.
2. Livrer le schéma DOC, les droits, le catalogue et les parcours serveur avec leurs tests d’intégration. Documenter le contrat pour le site et le téléphone.
3. Raccorder les deux interfaces. Recetter l’isolation, la conservation, l’impression, la coupure réseau et la remise sur une base existante et une base neuve. Le chef décide de l’activation.

## 10. Risques et retour arrière

- La direction vérifie les dates en dehors de Planner. Si une erreur apparaît après la délivrance, elle révoque et traite une nouvelle demande. Le registre garde le statut du premier code et l’école gère les copies papier déjà remises.
- L’impression dépend du navigateur. L’école peut remettre une copie imprimée au guichet si le demandeur ne peut pas imprimer depuis son téléphone. Un échec d’impression ne change pas l’état du dossier.
- En cas d’incident, fermer les nouveaux dépôts. Les titulaires suivent les dossiers ouverts et gardent la remise autorisée des dossiers prêts. Le serveur de repli conserve le contrôle des profils et la limite de publication de 7a. L’option reste fermée jusqu’à validation des corrections.

## 11. Hors périmètre

- L’[attestation de service](mob-23-l7b-attestation-service.md) et le calcul à partir de la publication, de l’appel et du visa attendent la présentation.
- La génération serveur d’un PDF d’attestation et toute nouvelle dépendance de rendu.
- La paie des vacataires, un dossier RH, la signature qualifiée, les formulaires imposés par un pays, le dépôt sur Planner par un gestionnaire au nom du titulaire, les pièces au dépôt et l’envoi automatique à un tiers.
