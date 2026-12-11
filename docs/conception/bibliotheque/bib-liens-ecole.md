# S3 · Liens de l'école dans la Bibliothèque

| | |
|---|---|
| Module | [BIB](../../plan/modules/BIB-bibliotheque.md), lot serveur de la version C |
| Branche | `feat/bib-liens-ecole` |
| Rédigé par | Codex, le 2026-12-10 |
| **Validé** | par Claude20022002 le 2026-12-10 |

## 1. Objet et critère de « terminé »

Une personne autorisée administre sur le web les liens de son école. Chaque lien a un titre, une adresse HTTPS, une description et un public visé. Tout compte connecté à l'école peut appeler la liste. La Bibliothèque mobile affiche les liens publiés qui lui sont destinés, en plus des documents et des archives. Le critère de livraison couvre le parcours complet de création, modification, retrait et consultation, ainsi que l'isolation entre deux écoles. La consommation mobile est livrée avec M3, selon l'avenant 4, `docs/conception/application/mob-ab-c-avenant-4.md`, § 3 question 5 et § 4, sur `origin/feat/mob-ab-c`.

## 2. Ce qui existe

- `backend/app.js:251–252` monte l'API native de la Bibliothèque. `backend/routes/bibliothequeRoutes.js:27–35` exige une session et une Bibliothèque active. La [migration 0092](../../../backend/migrations/0092-bibliotheque-active.js) rend l'ouverture propre à l'école, avec un défaut à faux.
- ADM-01 (#435, inclus dans le point de départ `1db71491`) fournit `exigerDroit` dans `backend/middleware/habilitationMiddleware.js:14–20`. La matrice n'a pas d'entrée dédiée aux liens. Le droit existant `etablissement.ecrire` est réservé à `admin_systeme`. Les droits proposés pour S3 concernent un objet à l'échelle de l'école.
- `frontend/src/pages/gestion/IdentiteEcole.jsx` et son enregistrement dans `frontend/src/App.jsx:270` donnent un point de repère pour la gestion web. Le futur écran doit être accessible aux rôles retenus avec la navigation ADM-01 et le droit calculé par le serveur.
- `mobile/src/evenement/lire.js:20` sur C contient un contrôle de liens côté client. S3 applique sa propre validation côté serveur. Les supports de cours acceptent également HTTP (`backend/services/cours/supports.js:53–61`) et restent soumis à leurs propres règles.

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Qui gère les liens et voit la liste d'administration ? | Ajouter le droit nommé `bibliotheque.liens.ecrire`, réservé à `admin_systeme` et `direction` à l'échelle de l'école. Utiliser ce même droit pour les quatre actions de gestion, dont la lecture des liens retirés. Confirmer sa place dans les portails ADM-01. | oui, la proposition (chef, 10 déc.) |
| 2 | Le public visé filtre-t-il l'accès ? Quels publics ? | Choisir un public obligatoire parmi `tous`, `etudiants` et `enseignants`. Filtrer côté serveur sur les rôles ADM-01 actifs dans l'école, en cumulant les publics des rôles du compte. Un compte sans rôle correspondant voit les liens « Toute l'école ». L'administration peut voir les autres liens par sa route de gestion. | oui, la proposition (chef, 10 déc.) |
| 3 | La liste dépend-elle de l'activation de la Bibliothèque ? | Appliquer l'interrupteur existant à la consultation et à la gestion. Contrôler la route dans le contexte de la même école et conserver le refus 503 de la Bibliothèque désactivée pour un compte qui aurait normalement accès. | oui, la proposition (chef, 10 déc.) |
| 4 | Comment publier, retirer et ordonner ? | Publier à la création, retirer ou réactiver par modification de l'état, trier par titre puis par identifiant. Garder la gestion du retrait sans effacement et sans réglage manuel de l'ordre. | oui, la proposition (chef, 10 déc.) |
| 5 | Quelles bornes et quels paramètres d'adresse ? | Titre de 1 à 200 caractères, description facultative jusqu'à 2 000, adresse jusqu'à 2 048 avant et après normalisation. Liste paginée, 25 par défaut et 50 au plus. Accepter les chemins et paramètres HTTPS, refuser les adresses avec identifiants intégrés. | oui, la proposition (chef, 10 déc.) |
| 6 | Quel accès depuis le web hors administration et en mode dégradé ? | Permettre à tout compte autorisé de lire la même liste depuis la Bibliothèque web lorsqu'elle est disponible. Un enseignant peut projeter ou imprimer les intitulés et les adresses de sa propre vue. Sur mobile, accès en ligne au lancement et état hors connexion explicite, sans garder localement de liens ciblés lors de la première livraison. | oui, la proposition (chef, 10 déc.) |

## 4. Solution proposée

### Routes et réponses

| Méthode et route | Droit et comportement | Réponse de succès |
|---|---|---|
| `GET /api/bibliotheque/liens` | Tout compte actif de l'école. Retourner les liens actifs de son public, filtrés avant pagination. | 200, liste paginée |
| `GET /api/bibliotheque/gestion/liens` | `exigerDroit("bibliotheque.liens.ecrire")`. Retourner tous les liens de l'école, y compris retirés. | 200, liste paginée |
| `POST /api/bibliotheque/gestion/liens` | Même droit. Valider le corps et créer un lien actif. | 201, lien créé |
| `PATCH /api/bibliotheque/gestion/liens/:uid` | Même droit. Modifier les champs transmis ou l'état actif. Refuser les corps vides ou les champs inattendus. | 200, lien mis à jour |

La vue de consultation expose `uid`, `titre`, `adresse`, `description` et `public_vise`. La vue de gestion ajoute l'état et les dates. Les bornes de pagination s'appliquent aux deux listes. Une session manquante ou expirée donne 401, un droit d'écriture manquant 403, un identifiant absent de la base de l'école 404 et une entrée invalide 400. Le contrat documente le refus 503 selon Q3. Toutes les écritures utilisent le mécanisme CSRF en place pour le web.

Le service valide les types JSON, enlève les espaces extérieurs et exige une URL absolue commençant par HTTPS, analysable par `URL` et dotée d'un hôte. Il vérifie le protocole analysé, l'absence de caractères de contrôle et de nom d'utilisateur ou de mot de passe. Il enregistre l'URL normalisée et du texte brut pour les libellés. Ni le serveur ni l'écran ne chargent l'adresse pour fabriquer un aperçu. L'ouverture externe se fait sur action de l'utilisateur, avec le domaine visible et sans transmettre une session Planner. Le contrat de M3 définit la présentation des liens parmi les documents et archives.

~~~mermaid
flowchart LR
  A[Administration web] -->|Session et droit ADM-01| G[Routes de gestion]
  G --> S[Service Bibliothèque]
  M[Bibliothèque mobile] -->|Session de l école| L[Route de consultation]
  L --> S
  S -->|Contexte de l école| D[(LiensBibliotheque)]
~~~

L'écran de gestion affiche titre, domaine, public et état. Un formulaire court sert à ajouter ou modifier un lien. Le retrait demande confirmation et la liste offre la réactivation. Les champs sont étiquetés, les erreurs identifient le champ à corriger et les libellés passent par les traductions FR, EN et AR. L'interface adapte sa navigation aux droits serveur et les écritures sont revalidées à chaque requête.

## 5. Fichiers proposés

| Fichier ou dossier | Action | Rôle |
|---|---|---|
| `docs/api/bibliotheque.md` | Modifier | Contrat de consultation et de gestion, avant le code applicatif |
| `backend/migrations/0114-liens-bibliotheque.js` | Créer | Table privée par base d'école, après visa |
| `backend/models/bibliotheque.js` et registre des modèles | Modifier | Modèle et résolveur accessibles par `models/index.js` dans le contexte de l'école |
| `backend/services/bibliotheque/liens.js`, `backend/routes/bibliothequeRoutes.js` et routeur dédié aux liens si nécessaire | Créer ou modifier | Validation, liste et écriture, gardes HTTP |
| `backend/services/habilitations/matrice.js` et tests ADM-01 | Modifier | Droit et rôles approuvés |
| `backend/tests/integration/` | Créer | Contrat, droits et isolation à deux écoles |
| `frontend/src/pages/gestion/`, service API, navigation, ressources FR/EN/AR, tests | Créer ou modifier | Écran et entrée de gestion avec le droit ADM-01 |
| Contrat avec M3 | Transmettre | Route et cas de consultation mobile, dans le lot M3 |

## 6. Données et migration

Table proposée `LiensBibliotheque`, propriété BIB. Un identifiant interne et un `uid` unique généré côté serveur, `titre`, `adresse`, `description` nullable, `public_vise` en liste fermée, `actif` et dates techniques. Indexer la liste active selon le tri retenu. La base résolue par le contexte d'établissement constitue la frontière d'école. Aucun champ d'école n'est accepté dans le corps ni dans les paramètres. La migration 0114, réservée dans le suivi du coordinateur, ajoute une table vide de façon idempotente, sans remplir d'URL ni modifier de rôle existant en base. Pour revenir à une ancienne version de l'application, garder d'abord la table. Une descente refuse d'effacer une table qui contient des liens.

## 7. Sécurité, isolation et exigences produit

L'API relit le droit en base par la chaîne ADM-01. La route de gestion reste sous authentification, MFA et CSRF applicables. Les lectures et écritures passent par le modèle résolu de l'établissement. Les UUID sont attribués côté serveur et toute mutation vise un lien trouvé dans le contexte courant (I‑1 et risque d'identité inter-écoles I‑4). Les listes sont privées et non partagées entre comptes ou établissements. Journaliser les écritures et refus avec l'identifiant, l'action et le résultat, en évitant le titre et les paramètres d'URL. Les liens sont du texte administré et le domaine est affiché avant de quitter Planner. Une description ne rend aucun HTML. Cette fonction n'effectue aucun appel externe automatique. EP‑4, EP‑12, EP‑13, EP‑15 et EP‑16 s'appliquent aux erreurs, à l'isolation, aux appels externes, aux routes et aux traductions.

## 7 bis. Études

| Ligne | Étude | Application |
|---|---|---|
| N1 / EP‑19 | [Reprendre et dépasser](../../etude-marche/14-reprendre-et-depasser.md) | Liste de métadonnées paginée, sans miniature distante. Mesurer le premier chargement de l'écran web et le volume de la liste mobile. |
| R10 / N3 | [Reprendre et dépasser](../../etude-marche/14-reprendre-et-depasser.md) | Concerne les documents servis par Planner. L'adresse HTTPS administrée ouvre un service externe et le poids d'un éventuel fichier chez ce service reste inconnu. |

Le premier public est le supérieur. Les libellés d'audience restent génériques et l'école choisit ses adresses.

## 7 ter. EP‑18

| Contexte | Solution proposée | Preuve |
|---|---|---|
| A. Sans téléphone | Consultation sur le poste de l'école. L'enseignant peut partager les titres et adresses visibles depuis sa propre session. | Parcours web avec un compte non administrateur si le point d'entrée Q6 est validé. |
| B. Connexion lente ou coupée | Liste légère. En cas de coupure, action de réessai et message explicite. La navigation externe demande du réseau. | Mesure Slow 3G, reprise de la liste à la reconnexion, aucun état local pris pour un enregistrement réussi. |
| C. Projecteur ou papier | Liste lisible depuis un écran partagé. Impression des intitulés et adresses via le navigateur pour le public concerné. | Vérifier la projection et l'impression d'une page d'exemple fictive. |

## 8. Tests

- Contrat HTTP sur les quatre opérations. Valider les champs aux bornes proposées, le protocole, le type de chaque champ, le texte brut, les adresses avec identifiants et la pagination appliquée après le filtre. Vérifier les contenus valides via des domaines fictifs.
- Comptes sans session, sans droit, auteur autorisé, rôles cumulés ou expirés, changement de droit sur une session existante, CSRF absent et Bibliothèque inactive. Vérifier que le droit gère l'ensemble de la liste d'école et que la lecture filtrée suit le public, y compris après retrait. Deux écoles doivent obtenir chacune leurs liens, et modifier un UUID de l'autre école rend 404 sans écriture.
- Migration sur base neuve et base remplie, deux passages sans perte, descente refusée si des liens ont été créés. Vérifier le formulaire au clavier, les traductions, les états vide, hors connexion et erreur. Vérifier l'intégration mobile sur émulateur, puis sur le téléphone du chef, avec M3.

## 9. Étapes

1. Soumettre ce plan et les six questions au chef.
2. Après visa, écrire le contrat, la migration et les tests d'intégration. Livrer l'API et l'administration web.
3. Transmettre le contrat validé à M3. Vérifier la création sur le site, la lecture dans l'application et le retrait.

## 10. Risques et retour arrière

Une divergence entre le portail web et le droit ADM-01 masquerait l'écran à un compte autorisé. Rejouer le parcours avec chacun des rôles retenus. Une source de liens externe peut devenir indisponible ou rediriger. Montrer le domaine et laisser la navigation externe au navigateur. Une ancienne version de l'application peut être remise en service en gardant les liens en base.

## 11. Hors périmètre

SSO avec les services liés, vérification distante de disponibilité, reprise automatique de liens, statistiques de clics et intégration de leurs contenus dans Planner.
