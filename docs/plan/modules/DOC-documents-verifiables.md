# DOC · Documents et attestations vérifiables

**Objet** : les documents officiels que l'établissement délivre :
- certificats de scolarité, attestations, relevés ;
- diplômes.

Chacun porte un **code ou un QR de vérification** qui renvoie au registre de l'école. S'y ajoutent l'archivage et la signature.

L'inventaire relève de faux résultats et des diplômes non reconnus dans plusieurs pays.

**Hors module** :
- les notes et les bulletins (VSC-04) ;
- l'écriture de droite à gauche des PDF (UIX-04) ;
- les attestations de formation continue (FOR-02), qui utiliseront ce module pour leur code de vérification.

**Tables possédées** : documents délivrés, codes de vérification, archives (à concevoir).

**Origine** : inventaire du 11 novembre (besoins E et A), décision du 13 novembre.

## Ce qui existe

- **PDF de l'emploi du temps** au logo de l'école : export du site (`TimetableExportMenu`).
- **DOC-01 livré en branche** (`feat/doc-01-02-documents`) : migration 0094 (`ModelesDocuments`, `DocumentsDelivres`), règles partagées `shared/documents.js`, service `backend/services/documents/`, page `/documents` (émission, registre, modèles) et vérification publique `/verifier-document` ; contrat [docs/api/documents.md](../../api/documents.md). Les **modèles de départ** ne sont pas semés par la migration : ils s'installent à la première lecture de l'administration (`services/documents/modelesDeDepart.js`), une base neuve reste vide.
- **DOC-02 livré en branche** (même branche) : migration 0096 (statut `revoque`, type `diplome`, colonnes d'archive, `champs_publics` des modèles), révocation avec motif et journal, archive HTML dans le stockage objet, liste blanche des champs publics, page de vérification enrichie ; contrat [docs/api/documents.md](../../api/documents.md).
- **DOC-03, lot 1 (serveur)** (#464) : migration 0113 (`DemandesDocuments`, `EtapesDemandesDocuments`, `ModelesDocuments.delai_jours`), règles des états dans `shared/documents.js`, service `services/documents/demandes.js` et routes `/api/demandes-documents` : l'étudiant demande et suit, la scolarité prend, bloque, débloque, refuse ou délivre (par la délivrance de DOC-01), avec une alerte à chaque geste. Le serveur DOC-03 est sur main (#464) et l'avenant catalogue, délivrance et frais est sur main (#530). Le lot B ajoute la file et le suivi des demandes au site sur sa branche.
- **MOB-23 7a, étape serveur**. La branche étend DOC-03 aux enseignants avec la migration 0129, le dépôt et le suivi d'une attestation de travail ou d'une demande libre, les droits de la direction et l'anonymisation. Le [contrat de l'API](../../api/documents.md#demandes-de-documents-des-enseignants-mob-23-7a) sert au raccord du site et du téléphone. La recette MySQL reste à faire et les dépôts restent fermés par défaut.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui.
- **Scolarité, administration** : modèles, délivrance, signature (question 12), vérification.
- **Enseignant** : ★ demander une attestation.
- **Étudiant** : ★ demander un document, le télécharger.
- **Parent** : demander un certificat.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| DOC-01 | Certificats de scolarité, attestations et relevés, avec un code de vérification ; modèles par école | — | 3 | M | — (modèle étudiant actuel) | livré en branche |
| DOC-02 | Diplômes vérifiables : page publique de vérification (elle ne montre que ce que l'école autorise), archivage, révocation | — | 3 | M | DOC-01 | livré en branche (migration 0096) |
| DOC-03 | Demandes de documents par l'étudiant (ou au guichet) et suivi pas à pas jusqu'au document prêt ; file de la scolarité | — | 3 | M | DOC-01 | serveur sur main (#464, #530) ; site avenant 1 lot B en branche, raccord HTTP du choix du semestre et recette à terminer |

## Critères de « terminé »

- **DOC-01** : un document modifié après sa délivrance est refusé à la vérification.
- **DOC-02** :
  - la page de vérification ne révèle aucune donnée au-delà de ce que le document imprimé montre déjà ;
  - un document révoqué apparaît comme révoqué.
- **DOC-03** : une demande bloquée reprend où elle en était une fois débloquée, sans être refaite ; un étudiant ne voit que ses demandes (404 sur une autre).

## Références

- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoins E et A.
