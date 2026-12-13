# Fichiers d’un événement du calendrier (EDT S1)

Les routes du calendrier exposent les fichiers à part de la liste des événements. Le rang `0` désigne l’affiche facultative. Les rangs `1` à `5` désignent les pièces jointes et restent stables après un retrait.

| Méthode et chemin | Réponse |
|---|---|
| `GET /api/evenements/:id/fichiers` | `200` avec les métadonnées. Sans fichier, `{ "affiche": null, "pieces_jointes": [] }`. |
| `GET /api/evenements/:id/fichiers/:rang` | `200` avec le fichier complet ou `206` pour une plage satisfaite. |
| `PUT /api/evenements/:id/fichiers/:rang?nom=…` | `200` avec les métadonnées du fichier déposé ou remplacé. Envoyer les octets en corps brut, le type dans `Content-Type` et le nom encodé en paramètre. |
| `DELETE /api/evenements/:id/fichiers/:rang` | `204`, y compris si ce rang est déjà vide. |

Chaque métadonnée a les champs `rang`, `nom`, `type` (type MIME) et `taille` (octets). La liste ne contient pas les octets. Le client affiche le nom, le type et le poids avant l’ouverture.

```json
{
  "affiche": { "rang": 0, "nom": "Affiche.png", "type": "image/png", "taille": 24869 },
  "pieces_jointes": [{ "rang": 1, "nom": "Programme.pdf", "type": "application/pdf", "taille": 12897 }]
}
```

L’affiche accepte PNG, JPEG et WebP. Les pièces acceptent aussi le PDF. Limite par fichier de **5 242 880 octets**, soit 5 Mio. Un rang, un nom, un corps vide ou un format refusé donne `400`. Un fichier trop lourd donne `413`. Une écriture refusée laisse le fichier précédent en place.

### Accès

L’identifiant appartient à l’école de la session. Tout compte authentifié de cette école lit un événement d’établissement. Pour un campus, une filière, un niveau ou un groupe, la lecture est ouverte aux étudiants inscrits dans la cible, aux enseignants qui y interviennent et à l’administration habilitée. Pour un campus, les groupes sont déterminés par leurs séances actives des 30 prochains jours sur place. Les rattachements sont revérifiés à chaque demande.

L’écriture et la lecture de gestion demandent le rôle d’administration et `planning.ecrire` dans la portée de l’événement. Les écritures du site utilisent le jeton CSRF de session habituel. Une demande sans session donne `401`, une lecture hors cible ou une ressource absente donne `404`, et un refus d’écriture donne `403`.

### Téléchargement et reprise

Le serveur envoie le type, la longueur et le nom de téléchargement, ainsi que `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, `Accept-Ranges: bytes` et un `ETag` fort. Après une coupure, renvoyer le même chemin et le même identifiant de session, avec `Range: bytes=<octets conservés>-` et `If-Range: <ETag reçu>`. Un `206` contient `Content-Range` et peut être ajouté aux octets conservés. Un `200` fournit le fichier complet et remplace le fichier partiel. Une plage au-delà de la fin donne `416` avec `Content-Range: bytes */<taille>`. Une demande de plusieurs plages reçoit le fichier complet.

La suppression d’un événement emporte tous ses fichiers.
