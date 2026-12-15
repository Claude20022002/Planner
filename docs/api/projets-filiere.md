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

Les listes `groupes` et `jalons` remplacent les listes stockées quand elles sont fournies. Les identifiants de groupe en double sont dédupliqués. Les identifiants des jalons sont attribués à l’écriture. Les dates civiles `AAAA-MM-JJ` doivent appartenir à l’année du projet. Pour publier, envoyer `{ "etat": "publie" }` par `PATCH` sur un projet ayant au moins un groupe et un jalon. Le dernier jalon donne `fin_projet`. `date_purge` devient `null` si `garder` vaut `true` ou si le brouillon n’a pas encore de jalon. Dans les autres cas, elle indique le 90e jour après la fin du projet.

## Pièces jointes

`PUT /api/projets-filiere/:id/fichiers/:rang?nom=Consignes.pdf` reçoit le **corps brut** avec son `Content-Type`, au même format que [S1](evenements.md). Un rang de 1 à 5 est requis. Un `PUT` remplace le fichier du rang et renvoie ses métadonnées en `200`. Le serveur vérifie la signature et le type déclaré des fichiers PDF, PNG, JPEG et WebP. Chaque rang accepte au plus 5 Mio.

`GET /api/projets-filiere/:id/fichiers/:rang` revérifie les droits de lecture avant de servir les octets en pièce jointe. Le client peut envoyer `Range` et un `If-Range` égal à l’`ETag` courant pour recevoir `206`. Une plage simple hors fichier renvoie `416` avec `Content-Range: bytes */TAILLE`. Si l’empreinte a changé, la réponse `200` contient la version entière. `DELETE` sur cette même route retire la pièce et renvoie `204`.

Les identifiants ou projets hors portée renvoient `404`. Une mutation d’un projet visible sans droit de gestion renvoie `403`, de même que la création dans une filière connue hors portée. Les entrées invalides renvoient `400`, une pièce trop volumineuse `413` et une demande sans session `401`.
