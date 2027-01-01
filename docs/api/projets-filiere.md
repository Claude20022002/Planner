# Projets de filière (VSC-15)

Toutes les routes sous `/api/projets-filiere` exigent une session de l’école. Avec la session web, transmettre `X-CSRF-Token` pour chaque écriture. Les réponses portent `Cache-Control: private, no-store`.

Un responsable rattaché à la filière ou un compte doté de `planning.ecrire` sur toute la filière voit ses brouillons et peut gérer les projets. Après publication, les étudiants d’un groupe ciblé ou d’un de ses sous-groupes peuvent lire. Un enseignant peut lire si un service non refusé ou une séance active couvre un groupe dont le sous-arbre intersecte celui d’une cible. Le projet de cours exige le même cours. L’année et la filière du projet s’appliquent à toutes ces vérifications.

## Routes JSON

| Méthode | Chemin | Réponse |
|---|---|---|
| `GET` | `/api/projets-filiere?page=1&limite=20` | `200` avec `{ page, limite, total, projets }`. Les droits s’appliquent avant la pagination. Les projets sont classés par identifiant décroissant. `limite` accepte de 1 à 100. |
| `GET` | `/api/projets-filiere/:id` | `200` avec le détail, les jalons, l’encadrant principal et les métadonnées des pièces. |
| `POST` | `/api/projets-filiere` | `201` et `Location` vers le brouillon créé. |
| `PATCH` | `/api/projets-filiere/:id` | `200` avec le détail mis à jour. |
| `DELETE` | `/api/projets-filiere/:id` | `204`. Les cibles, jalons et pièces sont supprimés avec le projet. |

Chaque projet de la liste contient `id_projet`, `titre`, `rattachement`, `gerable` et `prochain_jalon`. Le rattachement contient soit `{ id_cours, nom_cours }`, soit `{ nom_projet_annuel }`. Le prochain jalon est le premier à partir du jour courant de l’école, sous la forme `{ id_jalon, titre, date_jalon }`, ou `null`.

Le détail ajoute `description`, `jalons` (identifiant, titre, consigne `description` et `date_jalon`), `encadrant_principal` (`{ nom, prenom }` ou `null`) et `pieces_jointes` (rang, nom sûr, `type` MIME, `taille` en octets). Les jalons sont triés par date puis identifiant. Le gestionnaire voit aussi `etat` (`brouillon` ou `publie`) et `gestion` avec `id_filiere`, `id_annee`, `id_encadrant_principal`, `groupes`, `garder`, `fin_projet` et `date_purge`.

Exemple fictif de création, avec un cours de la filière et un groupe de l’année choisie.

```json
{
  "id_filiere": 12,
  "id_annee": 7,
  "id_cours": 31,
  "titre": "Capteur de température",
  "description": "Préparer un prototype pour le projet de cours.",
  "id_encadrant_principal": 53,
  "groupes": [42],
  "jalons": [{ "titre": "Présenter le prototype", "date_jalon": "2027-03-16" }],
  "garder": false
}
```

`id_cours` et `nom_projet_annuel` s’excluent. Pour changer de type de rattachement par `PATCH`, envoyer `null` pour l’ancien champ et la valeur du nouveau. Les champs `id_filiere` et `id_annee` sont fixés à la création. L’encadrant est un enseignant actif de l’école, facultatif, et peut être détaché avec `null`. `garder` vaut `false` par défaut.

Les listes `groupes` et `jalons` remplacent les listes stockées quand elles sont fournies. Les identifiants de groupe en double sont dédupliqués. Les identifiants des nouveaux jalons sont attribués à l’écriture. Lorsqu’un mode de livrable est actif, envoyer `id_jalon` pour chaque jalon à conserver. Un remplacement ambigu, un retrait de jalon ayant un rendu ou un changement de son type attendu renvoient `409`. Les dates civiles `AAAA-MM-JJ` doivent appartenir à l’année du projet. Pour publier, envoyer `{ "etat": "publie" }` par `PATCH` sur un projet ayant au moins un groupe et un jalon. Le dernier jalon donne `fin_projet`. `date_purge` devient `null` si `garder` vaut `true` ou si le brouillon n’a pas encore de jalon. Dans les autres cas, elle indique le 90e jour après la fin du projet.

## Pièces jointes

`PUT /api/projets-filiere/:id/fichiers/:rang?nom=Consignes.pdf` reçoit le **corps brut** avec son `Content-Type`, au même format que [S1](evenements.md). Un rang de 1 à 5 est requis. Un `PUT` remplace le fichier du rang et renvoie ses métadonnées en `200`. Le serveur vérifie la signature et le type déclaré des fichiers PDF, PNG, JPEG et WebP. Chaque rang accepte au plus 5 Mio.

`GET /api/projets-filiere/:id/fichiers/:rang` revérifie les droits de lecture avant de servir les octets en pièce jointe. Le client peut envoyer `Range` et un `If-Range` égal à l’`ETag` courant pour recevoir `206`. Une plage simple hors fichier renvoie `416` avec `Content-Range: bytes */TAILLE`. Si l’empreinte a changé, la réponse `200` contient la version entière. `DELETE` sur cette même route retire la pièce et renvoie `204`.

Les identifiants ou projets hors portée renvoient `404`. Une mutation d’un projet visible sans droit de gestion renvoie `403`, de même que la création dans une filière connue hors portée. Les entrées invalides renvoient `400`, une pièce trop volumineuse `413` et une demande sans session `401`.

## Livrables et équipes (VSC-15b)

Toutes les routes de ce tableau sont relatives à `/api/projets-filiere/:id`. La session mobile transmet `Authorization: Bearer …`. La fiche d’un projet activé contient `livrables` avec le mode, la taille et l’échéance de formation, la date civile de clôture et les capacités calculées pour le compte. Chaque jalon expose son `type_livrable` ou `null`. En groupe, l’étudiant voit également l’identifiant de son équipe ou `null`. Les gestionnaires reçoivent les totaux des équipes, des rendus, des retards et des remises papier sous `livrables.suivi`.

| Méthode | Chemin | Corps ou réponse `200` |
|---|---|---|
| `PATCH` | `/configuration-livrables` | Le gestionnaire envoie `mode_livrable` (`individuel`, `groupe`, `null`) et/ou `jalons: [{ id_jalon, type_livrable }]` avec les attentes à modifier (`fichier`, `presentation`, `lien` ou `null`). L’encadrant principal actif peut envoyer ensemble `taille_equipe` et `date_limite_equipes`. La réponse contient la configuration et les attentes à jour. |
| `GET` | `/etudiants-eligibles` | Page `{ page, limite, total, etudiants }` avec `id_etudiant, nom, prenom`. Recherche facultative par `recherche` (100 caractères). L’encadrant liste les inscrits. L’étudiant qui peut former ou modifier une équipe voit les inscrits disponibles et ceux de son équipe. |
| `GET`, `PUT` | `/mon-equipe` | `GET` rend `{ equipe, peut_modifier }`. La composition est `null` en l’absence d’équipe. Pour créer ou modifier, envoyer `{ membres: [id_etudiant, …] }` à la taille exacte, responsable compris. Le serveur utilise le compte courant comme responsable et renvoie l’équipe. |
| `GET`, `PATCH` | `/equipes/:equipe` | L’encadrant ou le responsable de filière lit `{ id_equipe, id_responsable, membres }`. Pour corriger, l’encadrant envoie `{ id_responsable, membres, motif }`. Motifs journalisés `correction_composition`, `etudiant_sorti`, `changement_responsable`. |
| `GET`, `PUT` | `/jalons/:jalon/mon-rendu` | `GET` renvoie `{ etat, peut_rendre, rendu }`. Les états sont `a_rendre`, `sans_equipe`, `rendu` et `en_retard`. La réponse au dépôt contient le rendu confirmé. |
| `GET` | `/jalons/:jalon/rendus` | Suivi privé de l’encadrant actif assigné et du responsable de filière habilité. Réponse `{ page, limite, total, rendus }`. Un rendu individuel inclut `deposant`, et une remise papier inclut `attestant`. Ces champs contiennent `{ prenom, nom }` ou `null` si le nom est indisponible. Le filtre `etat=rendu` ou `en_retard` borne la liste aux rendus correspondants. Avec `a_rendre`, la réponse contient les `etudiants` ou les `equipes` attendus. Avec `sans_equipe`, elle contient les `etudiants` ciblés sans équipe. |
| `GET` | `/jalons/:jalon/rendus/:rendu/fichier` | Téléchargement privé en pièce jointe. En-tête `X-Content-Type-Options: nosniff` et `ETag` fort égal au SHA-256 entre guillemets. Les en-têtes `Range` et `If-Range` suivent le contrat S1 ci-dessus. |
| `PUT` | `/jalons/:jalon/rendus-papier` | L’encadrant atteste une remise sur un projet publié avec `{ id_etudiant, remis_le }` en individuel ou `{ id_equipe, remis_le }` en groupe. La capacité `attester_papier` requiert la publication. La date civile effective ne peut être future. Le serveur mémorise l’attestant et le responsable qui remet pour l’équipe. La répétition de la même attestation par le même encadrant rend le reçu, une autre attestation sur un rendu confirmé renvoie `409`. |

Sur la fiche d’un projet en brouillon, l’encadrant reçoit `livrables.motif_attestation_papier: "projet_non_publie"`. Le site indique que l’attestation papier s’ouvre à la publication.

La pagination commence à 1. La taille d’une page vaut 20 par défaut et accepte de 1 à 100. En groupe, l’encadrant actif est obligatoire et fixe l’échéance de formation au plus tard le jour de la première remise attendue. Chaque personne ne peut appartenir qu’à une équipe du projet. Le responsable peut modifier son équipe pendant la période de formation, jusqu’au premier rendu de l’équipe. L’encadrant peut corriger une équipe sans rendu jusqu’à la clôture. Dès la première équipe ou le premier rendu, le mode est figé.

Chaque rendu indique ses identifiants de projet, de jalon, de propriétaire et de déposant, `canal` (`numerique` ou `papier`), l’état, `confirme_le` et `version`. L’attestation ajoute `remis_le` et `id_encadrant`. Le contenu numérique est un `lien` ou un objet `fichier` avec `nom`, `type_mime`, `taille` et `empreinte`. Seul l’étudiant inscrit peut déposer en individuel et seul le responsable inscrit peut déposer pour son équipe. Les membres inscrits peuvent lire son rendu. Une sortie de la cible retire l’accès étudiant dès la requête suivante. L’administration habilitée à la planification voit les totaux du suivi agrégé et les autres enseignants ciblés voient les consignes.

### Envoyer un rendu numérique

1. Lire `mon-rendu`. Envoyer `If-None-Match: *` au premier dépôt ou `If-Match` avec l’`ETag` exact de la réponse pour remplacer le rendu courant. Sans précondition, le serveur répond `428`. Une version révolue renvoie `412`. Après une coupure, relire l’état avant de renvoyer le corps.
2. Pour un lien, envoyer `Content-Type: application/json` et `{ "lien": "https://example.test/rendu" }`. Le serveur conserve l’adresse HTTPS comme texte. Pour un fichier, envoyer les octets bruts, le MIME et `X-Nom-Fichier` avec le nom encodé par `encodeURIComponent`. Le serveur vérifie la signature et normalise le nom. Il accepte PDF, DOCX, PNG, JPEG ou WebP pour `fichier`, et PDF ou PPTX pour `presentation`. Le plafond est de 20 Mio. Un compte n’a qu’un dépôt à la fois : le second reçoit `429` (`DEPOT_DEJA_EN_COURS`). Quand toutes les places du serveur sont prises, la demande attend vingt secondes au plus, puis reçoit `503` (`DEPOTS_EN_COURS`) avec `Retry-After`. Une lecture trop longue ou trop lente reçoit `408`.
3. L’état « En retard » commence après la fin du jour du jalon, dans le fuseau de l’école. La clôture inclut le 30e jour après le dernier jalon. Passé ce jour, le serveur répond `409`, y compris pour un projet gardé. La purge du 90e jour et la suppression du projet effacent équipes, rendus et octets. « Garder ce projet » conserve ces données.

Une demande hors cible ou visant un fichier privé hors accès renvoie `404`. Les actions interdites sur un projet visible renvoient `403`, les données invalides `400`, les conflits d’état `409` et un corps trop volumineux `413`. Avant ouverture des dépôts en réel, mesurer le trajet complet du fichier de 20 Mio, y compris la taille acceptée par le proxy et le `max_allowed_packet` MySQL.
