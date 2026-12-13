# EDT · S1 de l’avenant 4 de C · Affiche et pièces jointes d’un événement

| | |
|---|---|
| Module | [EDT — Planification](../../plan/modules/EDT-emploi-du-temps.md), pour la version C du bloc D |
| Branche | `feat/edt-evenement-fichiers`, base `e230dc70` |
| Date | 13 décembre 2026 |
| Décision produit | Avenant 4, question 1 (`docs/conception/application/mob-ab-c-avenant-4.md` sur `feat/mob-ab-c`), accord du chef du 10 déc. |
| Validé | **par Claude20022002 le 2026-12-13** : migration 0116, droits, plafonds, garde et démo (questions 1 à 5, propositions acceptées) |

## 1. Résultat attendu

Depuis le formulaire d’un événement sur le site, l’administration dépose une affiche facultative et des pièces jointes, puis peut les remplacer ou les retirer. Les personnes concernées voient le nom, le type et le poids avant de télécharger. Le lot mobile 13g présente l’affiche et ouvre les pièces dans le lecteur commun. Un événement existant sans fichiers fonctionne dès la migration.

## 2. Ce qui existe

- [AnnoncePieceJointe](../../../backend/models/AnnoncePieceJointe.js) stocke la pièce d’une annonce en base, dans un `MEDIUMBLOB`. [Les routes d’annonce](../../../backend/routes/annonceRoutes.js) lisent un corps brut borné et contrôlent l’accès avant de servir le fichier. [Les utilitaires de fichiers](../../../backend/utils/fichiers.js) vérifient la signature, nettoient le nom et produisent les en-têtes de téléchargement.
- [Evenement](../../../backend/models/Evenement.js) porte une cible établissement, campus, filière, niveau d’une filière ou groupe. [Les routes actuelles](../../../backend/routes/evenementRoutes.js) demandent une session pour lire et le rôle d’administration pour écrire. [Le contrôleur](../../../backend/controllers/evenementController.js) lit actuellement le calendrier sans filtrer sa cible par compte. Le contrat des fichiers a besoin de son propre contrôle sur les métadonnées et les octets.
- [Le formulaire du calendrier](../../../frontend/src/components/calendrier/EvenementDialog.jsx) est le point de dépôt. L’application ouvrira les fichiers dans l’aperçu commun (`mobile/src/app/apercu.jsx` sur `feat/mob-ab-c`), selon le plan de 13g.

## 3. Questions au chef

| N° | Question | Proposition | Réponse |
|---|---|---|---|
| 1 | Qui dépose, remplace et retire un fichier ? | L’administration qui peut modifier cet événement sur le site, avec `requireAdmin` et `planning.ecrire` dans la portée de l’événement. Lecture de gestion pour ces mêmes comptes. | Oui (chef, 13 déc.) |
| 2 | Qui lit une cible campus, filière, niveau ou groupe ? | Étudiants inscrits dans la cible et enseignants qui y interviennent, selon les rattachements en vigueur. Établissement correspond aux comptes authentifiés de l’école. Pour une cible restreinte, seuls les publics ci-dessus et l’administration habilitée la lisent. | Oui (chef, 13 déc.) |
| 3 | Quels types et plafonds retenir ? | Une affiche PNG, JPEG ou WebP et cinq pièces au plus, chacune en PDF, PNG, JPEG ou WebP. Maximum de 5 Mio (5 242 880 octets) par fichier, comme les annonces, soit 30 Mio par événement. | Oui (chef, 13 déc.) |
| 4 | Quelle durée de garde ? | Les fichiers suivent la durée de vie de l’événement. Le retrait ou le remplacement efface l’ancienne version de la base active, et la suppression de l’événement entraîne celle de tous ses fichiers. Les sauvegardes suivent la politique d’exploitation en vigueur. | Oui (chef, 13 déc.) |
| 5 | Quel exemple en démo ? | Une affiche et un programme PDF fictifs sur un événement de démonstration, et un second événement sans fichiers. | Oui (chef, 13 déc.) |

## 4. Contrat proposé

Les routes prennent un identifiant d’événement de l’école courante. Le rang `0` identifie l’affiche et les rangs `1` à `5` les pièces. La liste retourne `{ affiche, pieces_jointes }`, avec `affiche: null` et une liste vide en l’absence de fichier. Chaque entrée contient `rang`, `nom`, `type` et `taille` en octets. Les rangs des pièces restent stables après un retrait.

| Méthode et route | Contrat |
|---|---|
| `GET /api/evenements/:id/fichiers` | Retourne les métadonnées à la cible et à l’administration habilitée. |
| `GET /api/evenements/:id/fichiers/:rang` | Sert les octets après le même contrôle d’accès. En-têtes du dépôt des annonces, `X-Content-Type-Options: nosniff` et reprise par plage d’octets avec `ETag` et `If-Range`. Un fichier remplacé est repris depuis le début. |
| `PUT /api/evenements/:id/fichiers/:rang?nom=…` | Dépose ou remplace un seul fichier, en corps brut avec son type MIME. Après validation, retourne les métadonnées. Un nouvel essai sur le même rang n’ajoute aucune ligne. |
| `DELETE /api/evenements/:id/fichiers/:rang` | Retire le fichier demandé. Une seconde demande autorisée pour ce rang déjà vide reçoit aussi `204`. |

```mermaid
sequenceDiagram
    actor Admin as Administration
    participant API as API de l’école
    participant Base as Base de l’école
    actor Lecteur as Destinataire
    Admin->>API: Déposer une affiche ou une pièce
    API->>Base: Vérifier la portée et enregistrer le fichier validé
    Lecteur->>API: Demander la liste
    API->>Base: Vérifier la cible et lire les métadonnées
    API-->>Lecteur: Nom, type et poids
    Lecteur->>API: Ouvrir un fichier
    API->>Base: Revérifier la cible et lire le fichier
```

## 5. Migration et stockage

La migration `0116-evenements-fichiers.js`, réservée le 13 déc. dans le suivi du coordinateur, ajoute `EvenementsFichiers` au module EDT. Clé primaire `(id_evenement, rang)`, clé étrangère vers `Evenements.id_evenement` avec suppression en cascade, colonnes `nom`, `type_mime`, `taille`, `contenu` (`MEDIUMBLOB`), empreinte du contenu pour la reprise et horodatages. Comme pour les annonces, les octets restent dans la base privée de l’école et ne sont chargés que sur demande. La clé unique et le remplacement atomique évitent les doublons et conservent le fichier précédent en cas de refus. Le déploiement ajoute la table sans reprise de données. En cas de retour applicatif, la table reste en place. Une descente de migration refuse de détruire une table qui contient des fichiers.

## 6. Droits et validation

- Résoudre les rattachements dans la base de l’école à chaque demande. Un compte ayant quitté la cible perd l’accès lors de la demande suivante. La lecture teste la paire événement et rang, y compris sur une requête partielle. Absence de session en `401`, destination hors cible, événement absent ou fichier absent en `404`, refus d’écriture à un lecteur en `403`.
- Garder le contrôle d’administration avant la lecture du corps de dépôt et revérifier la portée de l’événement dans la transaction d’écriture. Utiliser les modèles de l’école courante et les transactions de `models/acces.js`. Réutiliser les règles de rattachement des [annonces](../../../backend/services/annonces/annonces.js) pour le public étudiant et enseignant, avec évaluation à la lecture. La portée d’administration suit [habilitations](../../../backend/services/habilitations/portee.js).
- Reprendre `lireDepot`, `verifierFichier` et `enTetesTelechargement`. Contrôler la taille du corps avant stockage, la signature et le type déclaré, ainsi que le rang et le nom. Type, signature, rang ou fichier vide refusés en `400`, taille dépassée en `413`. Vérifier les limites du proxy sur la route. Journaliser les mutations avec acteur, événement et rang. Garder les fichiers et leurs noms hors du journal. Référentiel de relecture [OWASP ASVS 5.0](https://asvs.owasp.org/).

## 7. Études et conditions de lecture

[R10 et N3](../../etude-marche/14-reprendre-et-depasser.md) s’appliquent. Au supérieur, le site et l’application affichent le poids avant l’ouverture. En connexion lente ou interrompue, la reprise redemande les octets restants et revérifie la cible. Le site permet à l’administration d’ouvrir, projeter ou imprimer le fichier pour les étudiants sans appareil. Le chargement du calendrier reste indépendant des fichiers. [Requêtes de plage HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests).

## 8. Mise en œuvre après visa

1. Migration, modèle et service EDT, puis routes et tests d’intégration. Tester base neuve et existante, événement sans fichier, dépôt, remplacement et retrait répétés, cascade, limites et faux type, accès correct de chaque cible, refus hors cible et entre écoles, reprise après coupure et remplacement pendant la reprise.
2. Brancher le formulaire du site. Tester ajout après création de l’événement, retrait confirmé et erreur de dépôt avec nouvelle tentative sans perdre le formulaire ni les fichiers déjà enregistrés.
3. Transmettre le contrat à l’intégration mobile 13g et au lot de démo. Ajouter des fichiers fictifs au script de démo par le chemin normal de validation, de façon rejouable. Recette sur le site et le téléphone avec et sans fichiers, en connexion lente et après perte de droits.
