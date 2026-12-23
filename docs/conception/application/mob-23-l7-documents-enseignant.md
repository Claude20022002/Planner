# MOB-23 · Lot 7 · Les demandes de documents de l’enseignant

| | |
|---|---|
| Modules | [MOB](../../plan/modules/MOB-application.md) et [DOC](../../plan/modules/DOC-documents-verifiables.md), avec EDT et SUI pour le calcul |
| Branche | `etude/mob-23-l7-documents-enseignant` |
| Rédigé par | Codex, le 23 décembre 2026, à partir de `1626d12e` |
| Plan parent | [MOB-23, § 4.4](mob-23-applications-enseignant.md), visé le 23 décembre à 0 h 14. Q4 fixe les trois demandes. |
| **Validé** | En attente du chef pour le présent plan, ses choix de produit, ses droits et sa migration |

## 1. Objet et critère de « terminé »

Sur son téléphone, depuis Applications → Mes documents, l’enseignant demande une attestation de travail, une attestation de service ou un document en texte libre. Il suit l’état et récupère le document remis par l’école. Le site offre le même parcours et la file de traitement. L’étudiant conserve son catalogue, sa file, ses frais et ses modes de délivrance actuels.

Le lot est terminé quand les deux attestations s’impriment et se vérifient par code, qu’une demande libre peut être traitée manuellement, et que le service atteste un total reproductible sur la période retenue. Une séance ambiguë bloque la délivrance avec un motif qui indique au gestionnaire où agir. Les parcours, y compris ceux de DOC-03, passent sur une base existante et une base neuve.

## 2. Ce qui existe

| Élément | Source et constat | Réemploi proposé |
|---|---|---|
| Demandes DOC-03 | [`demandes.js` L20](../../../backend/services/documents/demandes.js#L20), [L89](../../../backend/services/documents/demandes.js#L89), [L112](../../../backend/services/documents/demandes.js#L112), [L142](../../../backend/services/documents/demandes.js#L142) et [`demandeDocumentRoutes.js`](../../../backend/routes/demandeDocumentRoutes.js). La lecture et la création distinguent étudiant et guichet, le retrait est étudiant. La création verrouille le compte avant le contrôle des doublons et la délivrance verrouille la demande. | Table `DemandesDocuments`, frise, transitions, réponses `404` hors portée et notifications après validation de la transaction. |
| Catalogue et réglages | [`catalogueDemandes.js`](../../../shared/catalogueDemandes.js) contient six codes étudiants, des libellés libres et les modes `genere`, `fichier`, `guichet`. [`fraisDemande.js`](../../../backend/services/documents/fraisDemande.js) configure ces codes et traite le règlement. [`droitsDocuments.js`](../../../backend/services/habilitations/droitsDocuments.js) donne la file existante à la scolarité. | Deux catalogues filtrés par le serveur, un même circuit d’états. Les réglages de frais gardent les six codes étudiants. |
| Modèles et émission | [`documents.js`](../../../backend/models/documents.js) porte modèles, documents, demandes, étapes et fichiers. [`modelesDeDepart.js` L39](../../../backend/services/documents/modelesDeDepart.js#L39) ne pose le jeu de départ que si la table est vide. [`delivranceDemande.js`](../../../backend/services/documents/delivranceDemande.js) aiguille la délivrance. [`emission.js`](../../../backend/services/documents/emission.js) construit un contenu figé pour un destinataire étudiant. | Ajouter un chemin enseignant avant la mise en registre commune. Installer les deux modèles de façon idempotente, y compris dans une école qui a déjà ses propres modèles. |
| Code et archives | [`numerotation.js`](../../../backend/services/documents/numerotation.js), [`empreinte.js`](../../../backend/services/documents/empreinte.js), [`verification.js` L23](../../../backend/services/documents/verification.js#L23), [`archive.js` L27](../../../backend/services/documents/archive.js#L27) et [`stockageArchive.js`](../../../backend/services/documents/stockageArchive.js). Le code mène au registre scellé, la page publique filtre les champs, l’archive est un HTML privé dans MinIO. L’archive ordinaire prend encore le nom de l’école courant pour certains documents. | Réutiliser numérotation, sceau, révocation et archive DOC-02. Pour les attestations, régénérer l’archive à partir des données figées, identité de l’établissement comprise. |
| Documents et PDF privés | [`documentRoutes.js`](../../../backend/routes/documentRoutes.js), [`delivrance.js` L129](../../../backend/services/documents/delivrance.js#L129) et [`fichierDemande.js`](../../../backend/services/documents/fichierDemande.js). Le registre se liste côté étudiant et administration, le détail est accessible au titulaire ou à l’administration. DOC-03 sait remettre un PDF privé au format brut (20 Mio au plus), avec `Range` et `ETag`. Les documents générés sont rendus depuis le contenu figé, avec impression HTML sur le site et aperçu de contenu sur le téléphone. | Réutiliser la remise privée et prévoir une sortie PDF des attestations, avec le même fichier téléchargeable sur les deux appareils. Le choix de l’outil de rendu local reste à faire valider. |
| Publication et reports | [`EnvoiEdt.js`](../../../backend/models/EnvoiEdt.js) garde le dernier envoi par classe et mois. [`versionPubliee.js` L33](../../../backend/services/calendrier/versionPubliee.js#L33) écrit date, début, fin, enseignant et statut. Une séance déplacée est réécrite sous le même identifiant dans les mois déjà publiés. [`reportDecision.js` L85](../../../backend/services/planning/reportDecision.js#L85) fixe le report définitif. | Utiliser la ligne publiée et ses horaires déjà ajustés. Interroger aussi les affectations et les reports pour repérer une ligne manquante ou périmée. |
| Appel et visa | [`AppelSeance.js`](../../../backend/models/AppelSeance.js), [`appel.js` L219](../../../backend/services/presences/appel.js#L219), [`horsLigne.js` L101](../../../backend/services/presences/horsLigne.js#L101), [`suivi.js` L56](../../../backend/services/planning/suivi.js#L56), [`visaSeances.js`](../../../backend/services/planning/visaSeances.js). `ferme_le` marque la validation de l’appel, y compris après synchronisation hors ligne. Le suivi peut passer une séance à `realise` automatiquement. Un visa confirme ou écarte une séance réalisée. | Lire seulement l’état de l’appel et la décision du visa via les modules propriétaires. La règle de paie de [RHP-01](../personnel/rhp-01-releve-vacataires.md) reste distincte. |
| Identité et parcours | [`Enseignant.js`](../../../backend/models/Enseignant.js) porte notamment le statut et la charge annuelle. Il n’y a pas de dates d’engagement dans cette fiche. Le téléphone a déjà [`demandesApi.js`](../../../mobile/src/documents/demandesApi.js) et le site a le [portail](../../../frontend/src/pages/Documents.jsx) et le [lien d’alerte réservé à l’étudiant](../../../frontend/src/routes/RoutesDocuments.jsx). | Reprendre formulaire, suivi, file et téléchargement. La direction vérifie la période de travail dans les pièces qu’elle détient. |

## 3. Questions et réponses

Les propositions ci-dessous décrivent la version initiale à viser. La réponse du chef à Q4 du plan parent fixe les trois documents.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| Q1 | Qui traite, délivre et révoque ? Ouvre-t-on le guichet pour une ancienne enseignante ? | La direction, avec des droits nommés de lecture, traitement et révocation de la file enseignant. Elle sollicite ses RH pour vérifier l’engagement. Scolarité et administration technique gardent les droits existants. Le dépôt en ligne est réservé à l’enseignant connecté. La direction traite les anciens enseignants hors de ce parcours initial. | En attente | Droits et traitement |
| Q2 | Que certifie le document de travail pour un permanent ou un vacataire ? | L’enseignement dans l’établissement, sur une période saisie et confirmée explicitement par la direction d’après ses justificatifs. La même attestation convient aux deux statuts. L’école n’y indique ni contrat, ni salaire, ni statut d’emploi. | En attente | Modèle travail |
| Q3 | Quelles périodes et quels doublons accepter ? | Deux dates civiles inclusives pour les attestations, au plus 366 jours, jusqu’au jour précédent dans le fuseau de l’école. Garder le plafond DOC-03 de cinq demandes ouvertes. Le doublon est le même type et la même période, ou le même texte normalisé pour une demande libre. | En attente | Saisie et calcul |
| Q4 | Comment trancher si publication, appel et visa divergent ? | La publication fixe l’attribution, la date et la durée. Un appel clôturé ou un visa `confirmee` confirme la tenue. Un visa `ecartee` exclut la séance. Une divergence sur la publication, un chevauchement ou une séance sans décision bloque la délivrance jusqu’à correction dans EDT/SUI. Aucun ajout d’heures dans DOC. | En attente | Calcul et traitement |
| Q5 | Comment traiter les co-enseignants, remplaçants et périodes à zéro heure ? | Compter le titulaire identifié dans la ligne publiée. Un remplacement publié lui donne les heures. Pour un co-enseignant dont la participation n’est pas attestée par la publication, soumettre l’écart à la direction. Une période sans séance retenue ne produit pas d’attestation de service en V1. | En attente | Périmètre du calcul |
| Q6 | Comment répondre à une demande libre ? | Un texte de 1 à 300 caractères, sans pièce au dépôt. La direction dépose un PDF privé ou indique un retrait au guichet après préparation manuelle. Reprendre le plafond DOC-03 de 20 Mio et les motifs non financiers. | En attente | Demande libre |
| Q7 | Que peut vérifier un tiers avec le code d’une attestation ? Le document expire-t-il ? | Afficher statut, type, établissement et date de délivrance. Garder identité, période et total privés. Le tiers peut vérifier l’existence et le statut dans le registre, et demande à l’école de confirmer les mentions du document s’il en a besoin. Sans expiration métier par défaut, avec révocation DOC-02 et nouvelle délivrance en cas de correction. | En attente | Vérification et modèles |
| Q8 | Que conserver à l’anonymisation et après échéance ? | Étendre T-15. Effacer les demandes et les fichiers privés à l’anonymisation, supprimer le lien au compte pour les attestations délivrées et conserver le registre scellé et son archive selon R-11. Confirmer avec le juriste le régime des attestations de personnel et le point de départ proposé au § 7. | En attente | Registre, purge et mise en service |
| Q9 | Quel format pour une attestation délivrée sur téléphone et sur le site ? | PDF imprimable avec code lisible et QR, rendu sur l’installation depuis le contenu figé. Choisir et éprouver un moteur local compatible FR, EN et AR avant le code du rendu, et soumettre toute nouvelle dépendance au chef. L’agent délivrant choisit la langue parmi celles éprouvées. | En attente | Rendu du document |
| Q10 | Quand activer le lot et quelle migration réserver ? | Activer la création par école après la recette serveur, site et téléphone. Faire réserver la migration additive du § 6 à la validation. L’interrupteur de création permet de terminer les dossiers ouverts. | En attente | Mise en service |

## 4. Solution proposée

### 4.1 Trois demandes, une file par public

| Code | Saisie et contrôles | Modèle et délivrance |
|---|---|---|
| `attestation_travail` | Dates de début et de fin. La direction vérifie qu’elles correspondent à un enseignement dans l’établissement et confirme la période demandée. Si elle est erronée, le motif explique comment déposer une nouvelle demande. | Modèle DOC dédié. Identité de l’école, prénom et nom, période, date de délivrance et preuve de vérification. PDF généré et lié au registre. |
| `attestation_service` | Mêmes dates. La direction voit les minutes retenues, les séances écartées et les incohérences, puis valide l’aperçu établi par le serveur. | Modèle DOC dédié avec les mêmes mentions et le total en heures et minutes. Le document remis ne liste ni groupes ni élèves. PDF généré et lié au registre. |
| `demande_libre` | Texte obligatoire, saisi par l’enseignant et conservé dans le champ privé `usage`. La direction lit la demande et la traite manuellement. | PDF fourni par l’école ou remise au guichet. Texte et PDF ne créent aucune entrée dans le registre des documents vérifiables. |

Les demandes enseignant reprennent `envoyee`, `en_cours`, `bloquee`, `prete`, `refusee` et `retiree`. Le titulaire retire sa demande dans les deux états déjà permis. Le traitement enregistre chaque changement dans la frise. Les documents manuels peuvent revenir d’un état prêt à en cours selon la règle DOC-03. Une attestation émise se corrige par révocation, puis nouvelle demande et nouvelle délivrance. Le code initial indique `revoque` et la demande affiche le statut courant de son document. Le téléchargement privé d’une attestation révoquée s’arrête. Les notifications enseignant signalent le changement d’état et donnent le lien vers la demande. Les dates, heures et textes libres se lisent dans la session authentifiée.

### 4.2 Calcul de l’attestation de service

1. **Rassembler les séances.** Le service EDT fournit, sur la période, les lignes publiées des mois concernés pour l’école, dédoublonnées par `id_affectation`, ainsi que les affectations et les reports utiles au rapprochement. Inclure un identifiant repéré dans la période par la publication, l’affectation, la participation déclarée au co-enseignement ou un report confirmé. Retenir le jour publié final. Une ligne dupliquée à l’identique, par exemple pour deux groupes du même cours, compte une fois. Prendre la version publiée la plus récente si elle est cohérente avec le déplacement et ses sources. Si des versions incompatibles subsistent, si une ligne ancienne est dépourvue d’identifiant d’enseignant ou si le mois de destination n’a pas été publié, demander une correction à EDT. Un mois sans ligne ni affectation candidate produit zéro séance.
2. **Écarter ce qui n’a pas eu lieu.** Une annulation publiée ou un report sans date produit zéro minute. Une proposition de report encore en attente ou à confirmer ne change pas la date publiée. Un report confirmé et publié se compte une seule fois, à l’arrivée si elle est dans la période. Une annulation accompagnée d’un appel validé ou d’un visa positif, ou une divergence d’enseignant, de date ou de créneau entre les sources, est signalée et bloque. Si la séance a été déplacée avec un appel déjà clôturé, vérifier que l’appel correspond à la séance à sa date finale. `AppelSeance` est rattaché à l’identifiant et ne versionne pas le créneau. Si le rapprochement demeure ambigu, attendre une correction dans EDT/SUI. La seule date de réception d’un appel hors ligne ne tranche pas ce cas.
3. **Confirmer les séances restantes.** Pour chaque ligne du titulaire, lire le visa et la clôture de l’appel. Le visa `ecartee` exclut une ligne dont la publication est cohérente, même en présence d’un appel. `confirmee` permet de retenir une séance cohérente dont l’appel manque. Sinon, un appel clôturé, en ligne ou synchronisé après coup selon la règle SUI, est nécessaire. Un appel ouvert, une séance seulement marquée `realise` ou un appel hors ligne encore sur le téléphone reste à vérifier. L’auteur de l’appel ne détermine pas qui a enseigné. Un co-enseignement sans attribution publiée à ce compte est signalé comme écart à examiner. DOC ne lit pas les lignes de présence ni les informations des étudiants.
4. **Additionner les créneaux.** Calculer en minutes civiles à partir de `debut` et `fin` publiés, dans le fuseau de l’établissement. Les heures d’ouverture et de clôture de l’appel valident le suivi et ne mesurent pas la durée. Un horaire incomplet, une fin antérieure ou égale au début, ou deux séances retenues qui se chevauchent pour le même enseignant bloquent le calcul. Deux séances contiguës s’additionnent. Convertir le total en heures et minutes à l’affichage, sans arrondi par séance.
5. **Confirmer et figer.** L’aperçu de la direction présente la date, le créneau, l’état et l’action de suivi pour les lignes litigieuses. La délivrance recalcule la même projection à partir d’une lecture cohérente avec EDT/SUI. Si la projection revue a changé, le serveur répond `409 SERVICE_MODIFIE` et exige un nouvel aperçu. S’il reste un écart, `409 SERVICE_A_VERIFIER` explique la correction attendue. À la délivrance, DOC fige la période, le fuseau, le total, la version de la règle et les références minimales des séances retenues (identifiant, date, créneau, source de validation) dans le contenu scellé. L’API de détail destinée au titulaire présente le total et le PDF. La preuve de calcul interne reste privée.

Exemple fictif. Sur une période, un cours publié de 90 minutes figure pour deux groupes et son appel est clôturé. Une séance de 60 minutes a été reportée et publiée sur une nouvelle date de la période, puis visée. Une séance annulée n’apporte aucune minute. Le total est de 150 minutes, soit 2 h 30. Si l’appel du premier cours est encore ouvert et que le visa est absent, la délivrance attend sa correction.

### 4.3 Contrat HTTP proposé pour le téléphone et le site

Base commune `/api/demandes-documents`. Toutes les routes de suivi sont authentifiées. Les écritures du site suivent la protection CSRF existante. `profil=enseignant` sélectionne explicitement la file enseignant pour un gestionnaire et échoue avec `403` sans droit. Les gestionnaires de la scolarité gardent la file étudiant par défaut. Pour un titulaire, le serveur détermine son profil et son compte à partir de la session. Les routes avec un ID contrôlent le profil enregistré et la portée de l’objet.

| Route | Contrat enseignant |
|---|---|
| `GET /catalogue/enseignant` | `{data:[{code, delai_jours}], creation_active}`. Les trois codes stables sont traduits par les clients. `delai_jours` peut être `null`. Le serveur expose les types effectivement ouverts, indépendamment des modèles étudiants de `GET /modeles`. |
| `POST /` | Attestation `{code_catalogue, periode_debut, periode_fin, reference_creation}` ou demande libre `{code_catalogue:"demande_libre", texte, reference_creation}`. La référence est un UUID créé par le client et conservé pour un nouvel essai. `201` à la création, `200` pour une relance identique, `409 REFERENCE_CREATION_REUTILISEE` pour un autre contenu. `id_user`, champs de calcul, `id_modele`, libellé étudiant et frais sont refusés sur ce parcours. |
| `GET /` et `GET /:id` | Liste `{data:[…]}` et détail objet, avec `id`, `profil_demandeur`, `code_catalogue`, `titre`, `etat`, dates et période ou `texte`, motifs, `mode_delivrance`, `id_document`, `statut_document`, `pret_guichet_le` et `fichier:{nom,type_mime,taille}` ou `null`. La liste du titulaire va du plus récent au plus ancien. La file gestionnaire `?profil=enseignant&etat=ouvertes` reprend le filtre d’état et l’ordre par ancienneté. Elle ajoute l’identité du titulaire et le détail ajoute la frise. L’identité des agents reste réservée à la file habilitée. |
| `POST /:id/retirer`, `/prendre`, `/bloquer`, `/debloquer`, `/refuser`, `/reprendre` | Le titulaire retire, les gestionnaires autorisés traitent. Même enveloppe de détail et transitions DOC-03. Le blocage et le refus reçoivent `{motif,texte}` avec les valeurs existantes hors motifs de frais. `409 ETAT_INCOMPATIBLE` en cas d’action concurrente ou d’état incompatible. |
| `GET /:id/apercu-service` | Gestionnaire de cette demande de service. `{periode_debut,periode_fin,total_minutes,seances:[{id_affectation,date,debut,fin,etat,code_motif}],delivrable,revision}`. `revision` identifie la projection à comparer au recalcul. Les motifs stables sont traduits côté site. |
| `POST /:id/delivrer` | Travail `{mode:"genere",periode_confirmee:true,langue}`. Service `{mode:"genere",revision,langue}`. Demande libre `{mode:"guichet"}` ou corps `application/pdf` et `?nom=…` selon DOC-03. Un `200` rend le détail mis à jour. Un état prêt ne provoque jamais une seconde émission lors d’une relance. |
| `GET /:id/fichier` | PDF pour les modes `genere` enseignant et `fichier`, réservé au titulaire ou au gestionnaire habilité lorsque le dossier est prêt. Le PDF généré exige un document au statut `delivre`. `200` ou `206`, `ETag`, `Range`, `416` hors plage, `404` hors portée ou fichier indisponible. Contrôle d’accès à chaque reprise. |
| `GET /api/documents/:id` et `POST /api/documents/:id/revocation` | Lecture privée de l’attestation selon le titulaire et la file autorisée. La révocation enseignant requiert le droit dédié. La vérification publique conserve `GET /api/documents/verification/:code`. L’archive HTML demeure une lecture de gestion, distincte du PDF remis. |

Les erreurs métier utilisent le format de [l’API](../../api/ERREURS.md). Dates invalides, type ou mode non permis donnent `400`. Utiliser `401` sans session, `403` sans accès à la fonction ou à l’action, `404` pour une ressource hors portée, `409` pour conflits de données, doublons et limites et `503` pour une indisponibilité du moteur de rendu ou du service de sceau. Les clients se fondent sur les codes et rechargent le détail après une réponse perdue à la délivrance. Lorsque la création est désactivée, le catalogue renvoie `creation_active:false` et le POST enseignant répond `403 FONCTION_INACTIVE`.

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant D as Demandes DOC
    participant G as Direction
    participant S as Planning publié et suivi
    participant R as Registre DOC
    E->>D: Déposer la demande
    D-->>E: Demande envoyée
    G->>D: Prendre la demande et ouvrir l’aperçu du service
    D->>S: Lire publication, appels clôturés et visas
    D-->>G: Total, écarts et version de l’aperçu
    alt Une donnée doit être corrigée
        G->>D: Bloquer et indiquer le motif
        G->>S: Faire corriger les données à la source
    else Dossier prêt
        G->>D: Confirmer la délivrance
        D->>S: Recalculer et vérifier la version revue
        D->>R: Figer le contenu, inscrire le code et conserver le PDF privé
        D-->>E: Document prêt à télécharger
    end
```

## 5. Fichiers prévus pour l’implémentation

| Fichiers | Créés ou modifiés | Rôle et taille visée |
|---|---|---|
| `backend/migrations/NNNN-demandes-documents-enseignants.js`, `backend/models/documents.js` | Créé, modifié | Schéma additif et validations. Sous 300 lignes par fichier. |
| `shared/catalogueDemandes.js`, `shared/documents.js`, `backend/services/habilitations/droitsDocuments.js` | Modifiés | Deux catalogues, droits nommés, types et variables des modèles. |
| `backend/routes/demandeDocumentRoutes.js`, `backend/routes/documentRoutes.js`, `backend/services/documents/` | Modifiés et nouveaux fichiers ciblés | Routes sous 200 lignes. Séparer les autorisations, la construction des attestations et le calcul de service du fichier de transitions existant. Inclure modèles de départ, livraison PDF, vérification, archivage et purge. |
| `backend/services/calendrier/versionPubliee.js`, services propriétaires EDT et SUI | Modifiés au besoin | Projections de lecture bornées et cohérentes sur une transaction. Les écritures restent chez EDT et SUI. |
| `frontend/src/pages/Documents.jsx`, `frontend/src/pages/documents/`, `frontend/src/routes/RoutesDocuments.jsx`, `frontend/src/services/demandesDocuments.js`, `mobile/src/app/documents/`, `mobile/src/app/demandes/`, `mobile/src/documents/`, navigation enseignante | Modifiés ou adaptés | Formulaire, file selon le droit, aperçu et téléchargement. L’agent de Cursor reçoit le contrat après la recette serveur. |
| `docs/api/documents.md`, modules DOC et MOB, `docs/conformite/registre-traitements.md` | Modifiés à la livraison | Contrat public, état livré et traitement T-15. |

## 6. Données et migration

**Une migration additive DOC, à faire réserver.** Dates typées pour contrôler les périodes, profil persistant pour conserver la séparation après un changement de rôle, référence de création pour reprendre un envoi sur un réseau mobile. Tous les ajouts sont propres à la base de l’école.

| Table | Colonnes et contraintes proposées |
|---|---|
| `DemandesDocuments` | `profil_demandeur VARCHAR(12) NOT NULL DEFAULT 'etudiant'`, valeurs `etudiant` ou `enseignant`. `periode_debut DATE NULL` et `periode_fin DATE NULL`. `reference_creation CHAR(36) NULL`. Index unique `demande_document_reference` sur `(id_user, profil_demandeur, reference_creation)`. Index `demande_document_profil_file` sur `(profil_demandeur, etat, createdAt, id_demande)`. Les deux dates sont requises et ordonnées pour les attestations, nulles pour les autres demandes. La référence est requise pour toute nouvelle demande enseignant. Le texte libre réutilise `usage VARCHAR(300)`. Les contrôles d’association profil/code, période et texte sont appliqués à l’écriture par le service. |
| `ModelesDocuments` | `code_catalogue_enseignant VARCHAR(30) NULL`, index unique `modele_document_catalogue_enseignant`. Les seules valeurs non nulles sont `attestation_travail` et `attestation_service`, chacune associée au `code_type` réservé de même nom dans le `VARCHAR(30)` existant. Les modèles étudiants restent sans clé enseignant. Les modèles enseignant gardent `demandable=false` pour le parcours étudiant et le catalogue enseignant utilise leur état `actif`. |
| `DocumentsDelivres` | `profil_beneficiaire VARCHAR(12) NOT NULL DEFAULT 'etudiant'`, mêmes valeurs. Index `document_delivre_profil_personne` sur `(profil_beneficiaire, id_user, delivre_le)`. `contenu_fige` JSON reçoit la période, la langue, les mentions, le total et la preuve de calcul le cas échéant. Aucune colonne d’heures sur une séance, un appel ou un compte. |
| `EtapesDemandesDocuments`, `FichiersDemandesDocuments` | Schéma conservé. La frise enregistre l’acteur et le geste. Une demande enseignant prête porte au plus un PDF. Génération ou dépôt liés à la même demande et à l’état par transaction. La révocation se lit sur le document du registre relié à la demande. |

Une base existante classe ses dossiers et documents actuels en `etudiant` par défaut. Les nouveaux champs de période, de clé de modèle et de référence y sont nuls. Les validateurs vérifient les codes enseignants dans leur parcours et le réglage catalogue étudiant n’accepte aucun de ces codes. L’initialisation des deux modèles enseignant se fait à la première consultation de leur configuration, par clé stable et transaction, y compris si des modèles étudiants existent. Aucun enregistrement n’est inséré par la migration. Un modèle désactivé reste désactivé à la lecture suivante. Un dossier déjà déposé conserve son ancrage de type. S’il faut rétablir un modèle désactivé pour le délivrer, le gestionnaire reçoit un motif explicite.

Le service sérialise les créations par compte et contrôle la référence avant le plafond et les doublons. À la délivrance, il sérialise l’accès au compte et à la demande dans un ordre commun avec l’anonymisation. La comparaison avec l’aperçu utilise les données relues par le serveur dans un instantané cohérent. La création du document, l’état prêt, le PDF et la frise sont validés ensemble. Un échec de rendu laisse le dossier dans son état précédent. L’archivage DOC-02 et l’alerte se déclenchent après validation. Un échec d’archive se traite par le réarchivage, avec la même clé d’école et le même contenu figé. Le `down` est réservé à une base sans données du lot. Dès qu’une demande enseignant existe, le retour arrière passe par désactivation et conservation du schéma, avec une version serveur qui connaît le profil enseignant.

## 7. Sécurité, isolation et registre

- **Droits.** Proposer `documents.enseignants.demandes.lire`, `documents.enseignants.demandes.traiter` et `documents.enseignants.revoquer` à la direction. L’administration historique conserve ses voies pour les documents étudiants. Ses listes, son émission directe, ses actions par ID et son accès aux archives appliquent le profil de l’objet. Un compte autorisé à traiter les deux files doit pouvoir choisir la file. Les contrôles de profil et de propriété s’appliquent au document, au PDF et à l’archive. Le contexte de l’école vient de la session et de l’installation, y compris pour le contrôle public qui utilise l’école du site de vérification.
- **Protection du dossier.** Validation stricte des dates et types, textes traités comme du texte, modèle rendu avec échappement. Contrôles PDF DOC-03 conservés. Réponses privées sans cache partagé, jetons et accès vérifiés à chaque téléchargement, copies mobiles cloisonnées par compte et école et purgées à la déconnexion. Événements d’audit limités à l’acteur, l’action, l’objet et l’heure. Les journaux et les aperçus de notification ne contiennent ni texte libre, ni identité du titulaire, ni code de vérification. Le formulaire demande une description utile au traitement avec le moins de données personnelles possible.
- **Vérification publique.** Réutiliser `Cache-Control: no-store`, `noindex`, la limitation de débit et les états DOC-02. Pour les deux types scellés enseignant, le serveur applique une limite de publication indépendante des réglages du modèle, puis l’intersection avec les mentions imprimées. `statut` et les champs proposés en Q7 sont les seules informations délivrées, avec la date de révocation prévue par DOC-02 le cas échéant. Aucune archive, preuve de calcul, durée, donnée de présence, texte libre ou motif de révocation ne sort ici. Le code vérifie l’enregistrement et son état. Les mentions privées se confirment auprès de l’école.
- **T-15.** Finalités proposées pour le personnel : instruire la demande, attester l’enseignement ou le service et vérifier le statut d’une attestation. Données : identité, période, texte libre, historique du traitement, PDF, contenu figé et éléments de vérification, références minimales des séances retenues. Destinataires : enseignant concerné, direction habilitée, tiers détenteur du code pour les seuls champs publics. Aucune copie des présences d’étudiants. L’école confirme les finalités, la base et la durée avec son juriste. R-11 prévoit provisoirement cinq ans après l’année close. Proposition pour ce lot : prendre l’année scolaire de la clôture du dossier ou, pour une attestation, celle de la délivrance, à partir de la date de clôture d’année de l’école. Un dossier sans année close identifiable remonte à la direction pour traitement. Les fichiers exportés par leur destinataire suivent le circuit de l’école.
- **Anonymisation et purge.** Le flux [`anonymisation.js`](../../../backend/services/desactivation/anonymisation.js) ne nettoie pas encore ses pièces DOC. Pour le personnel, supprimer demandes, frises et PDF privés, et mettre à `NULL` le lien `DocumentsDelivres.id_user`, sans réécrire le contenu scellé. Le nom imprimé reste dans le registre privé et son archive tant que R-11 s’applique. À l’échéance, purger les dossiers, PDF, archives objet et entrées du registre. Prévoir une suppression d’archive rejouable et fermer le réarchivage pendant la purge. Le code purgé rend `invalide`. Appliquer la règle aux sauvegardes au rythme déclaré dans T-20. Séparer la validité du document de sa conservation.
- **Canaux d’isolation.** I-1 pour les requêtes EDT/SUI/DOC et les verrous, I-2 pour l’envoi d’alertes, I-3 pour l’identité imprimée, I-7 pour la purge, I-8/I-12/I-13 pour les liens et le contexte du téléphone et du site, I-10 pour le débit public et I-14 pour la trace. Vérifier aussi les préfixes de stockage et le périmètre des sauvegardes de l’école. Appliquer le référentiel du dépôt [code moderne et sécurité](../../plan/code-moderne.md) avant de coder.
- **Exigences.** EP-4 sur les écarts expliqués, EP-9 pour le schéma et le retour arrière, EP-11/16 pour FR, EN et AR, EP-12/15 pour les portées et routes publiques, EP-13 pour les flux déclarés et EP-14 pour les contrôles actifs. Les PR d’interface joignent la grille RI § 9, les essais au clavier et lecteur d’écran, à 200 % et en RTL, et la relecture des textes selon RI-60. Contrôler l’affichage mobile à 320 px et les cibles de 44 × 44. [Règles d’interface](../../plan/regles-interface.md)

## 7 bis. Ce que disent les études

Le lot sert d’abord le personnel du supérieur. La règle compte des minutes civiles et les modèles partent de l’identité de l’école. Les mêmes principes s’appliquent à une formation professionnelle ou à une école sans format d’État imposé par Planner.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R9 / N2 | Appel sans réseau | Appliquée | Un appel compte quand sa clôture est reçue et validée par le serveur. |
| R10 / N3 | Poids et reprise des téléchargements | Appliquée | PDF privé de taille connue, reprise avec `Range` et contrôle du même `ETag`. |
| M2, M3, M4, M5 | Explication des refus, contrôles actifs, routes fermées et isolation | Appliquée | Motifs d’écart, droits serveur, vérification publique existante, tests intercomptes et interécoles. |
| M6, M13 | Envois sortants et traçage | Appliquée | Rendu local, registre des traitements et notification générique, aucun transfert du dossier par un nouveau canal. |
| M9, M10, M11, M14 | Traduction, sobriété, téléphone et accessibilité | Appliquée | Écrans réutilisés par rôle, fichiers à la demande, formulaires accessibles dans les trois langues. |
| M12 / N1 | Écran léger | Appliquée | Mesurer l’entrée web et l’écran sous connexion lente, PDF chargé à la demande. |
| M17, M18 | Pays neutres et contraintes du supérieur | Appliquée | Fuseau d’école, vacataires, groupes réunis, reports et séances sur plusieurs campus. |
| R13 / N6 et § 6 | Caisse, guichet financier et paie | Écartées | Le guichet remet un document préparé. Les heures à payer relèvent de RHP. |

[Synthèse des études de Planner](../../etude-marche/14-reprendre-et-depasser.md)

## 7 ter. EP-18 dans tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un élève sans téléphone ni ordinateur** | Le demandeur est l’enseignant. Il peut utiliser le site de l’école ou demander une prise en charge administrative en personne. Aucun appareil étudiant requis. | Parcours enseignant et remise papier sans compte étudiant. |
| **B. Connexion lente ou coupée** | Le formulaire garde la saisie dans l’écran pendant une coupure. L’envoi attend le retour du réseau et conserve sa référence en cas de réponse perdue. Le téléchargement annonce le poids et reprend le fichier privé après coupure. L’app n’essaie pas de délivrer sur des données d’appel en attente. | Slow 3G à 400 kbit/s et 400 ms, coupure pendant création et téléchargement. Reporter poids et mesures dans la PR, avec le premier chargement web et l’écran hors média à la demande. |
| **C. Projecteur, ordinateur partagé ou aucun écran** | La direction peut imprimer au guichet. Le code imprimé se lit sans caméra et se saisit sur la page publique. Un dossier nominatif se traite sur un écran privé. | Impression du PDF, saisie manuelle du code, remise au guichet, déconnexion et purge du cache local. |

## 8. Tests à écrire après le visa

| Niveau | Cas et preuve |
|---|---|
| Calcul EDT/SUI | Période inclusive au fuseau de l’école, dates limites, créneaux saisonniers déjà publiés, groupes réunis et doubles lignes, report dans/hors période et mois non publié, annulation publiée, publication en retard, attribution du titulaire et remplacement, co-enseignement ambigu, chevauchement. Appels ouvert, fermé, réouvert, hors ligne reçu et non reçu, statut réalisé automatique, visas `confirmee` et `ecartee`, appel antérieur à un changement de séance, zéro heure. Le total de l’exemple vaut 150 minutes. |
| Migration et modèles | Base neuve vide, base peuplée DOC-03, deux ouvertures simultanées sans double modèle, modèle désactivé toujours désactivé. Comptes qui changent de rôle, code et modèles étudiant absents du catalogue enseignant et inversement. Les tests existants [`documentsDemandes.test.js`](../../../backend/tests/integration/documentsDemandes.test.js) et [`demandesCatalogue.test.js`](../../../backend/tests/integration/demandesCatalogue.test.js) passent, frais et guichet étudiant compris. |
| Serveur et concurrence | Trois demandes et transitions, refus de période et de champs hors contrat, plafond et doublon en parallèle, relance après réponse perdue, aperçu périmé, double délivrance, échec de PDF sans état prêt, réarchivage après indisponibilité MinIO. Vérifier la fermeture de toutes les routes à un autre enseignant, à la scolarité seule et à l’autre école, même si les ID concordent. Étendre [`documentsDeuxEcoles.test.js`](../../../backend/tests/integration/documentsDeuxEcoles.test.js). |
| Registre et vie privée | Sceau et code valides, altération détectée, correction et révocation, code purgé, champs publiés limités même après changement du modèle, pas d’identité ni de total dans la vérification. Anonymisation en concurrence avec délivrance, suppression des contenus privés, conservation et purge de l’archive selon la règle validée, et absence de données personnelles dans les alertes et journaux. |
| Site et téléphone | Trois demandes sur téléphone, suivi et retrait avant traitement, aperçu et délivrance sur le site. Télécharger après coupure avec `206`, vérifier la taille et le rejet d’un nouvel accès après révocation ou changement d’école. Exemple imprimé en FR, EN et AR, code et QR rescannés, recours au guichet et essai d’accessibilité dans les deux interfaces. |

## 9. Étapes de livraison

1. Le coordinateur relit et soumet Q1 à Q10 au chef. Le chef vise ce plan. Le coordinateur fait réserver le numéro et reporte le visa dans le commit de conception.
2. Livrer le schéma DOC, les projections EDT/SUI, le catalogue, les droits et le contrat HTTP avec les tests d’intégration, derrière l’interrupteur proposé. Résoudre le choix du rendu avant le code qui en dépend.
3. Raccorder le site et le téléphone au même contrat. Recetter sur une base existante et une base neuve, puis vérifier l’isolement, la conservation, la coupure réseau et l’impression. Le chef décide de l’activation par école.

## 10. Risques et retour arrière

- Une publication est une vue du dernier envoi et l’appel porte l’ID de la séance. Si une modification détruit l’information nécessaire au rapprochement, le gestionnaire doit faire rétablir une source fiable avant d’attester. Le lot ne reconstitue pas rétroactivement un historique absent.
- Un mauvais total déjà délivré passe par la révocation et une nouvelle demande. L’historique et la vérification montrent l’état du code initial. L’école gère les copies déjà remises.
- Couper la création enseignant en cas de problème et laisser le suivi, la remise des dossiers prêts et la vérification fonctionner. Après diffusion, le serveur de repli doit connaître les profils et la restriction de sortie publique. Revenir à un serveur antérieur à ces garde-fous ferait tomber les dossiers enseignants dans des chemins conçus pour l’étudiant.

## 11. Hors périmètre

- La paie des vacataires, un nouveau dossier RH, la signature qualifiée et les formulaires imposés par un pays.
- La saisie d’heures dans DOC, un historique général des publications et la modification des appels ou des présences depuis une demande.
- La création par un gestionnaire au nom de l’enseignant sur Planner, les pièces jointes au dépôt d’une demande et l’envoi automatique d’une attestation à un tiers.
