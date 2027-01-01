# Mon stage (STA-05)

Toutes les routes sous `/api/conventions-stage/:id` exigent une session de l’école. Avec la session web, transmettre `X-CSRF-Token` pour chaque écriture. Les réponses portent `Cache-Control: private, no-store`.

Dès le brouillon, l’étudiant lit l’état de sa déclaration. Les remises, le téléchargement et le fil s’ouvrent une fois la convention signée. L’étudiant de la convention dépose. Le référent assigné et actif lit les contenus, fixe les échéances, atteste le papier et échange. La scolarité (`admin`) lit les états et atteste le papier. Le responsable de filière, un autre enseignant, un autre étudiant et le tuteur reçoivent `404` hors de cette portée. Une action interdite dans un dossier visible rend `403`. Après clôture, les écritures rendent `409`.

## Fiche et échéances

| Méthode | Chemin | Réponse |
|---|---|---|
| `GET` | `/api/conventions-stage/:id/mon-stage` | `{ id, statut, date_fin, suivi_ouvert, cloture_le, purge_le, contenus_conserves, remises, capacites }` |
| `PATCH` | `/api/conventions-stage/:id/remises/:type/echeance` | Le référent envoie `{ "echeance_le": "AAAA-MM-JJ" }`. `:type` vaut `rapport` ou `presentation`. |

Chaque remise expose `type`, `echeance_le` (à défaut la fin du stage), `etat` (`a_rendre`, `rendu`, `en_retard`), `version` (0 avant dépôt), `canal`, `confirme_le`, `remis_le` et `fichier` (`nom`, `type_mime`, `taille`, `empreinte`) ou `null`. Le retard commence le lendemain de l’échéance, dans le fuseau de l’école : date de confirmation serveur pour un fichier, date effective pour le papier. La clôture commune est le 30e jour après la plus tardive des deux échéances. Les contenus restent lisibles jusqu’au 90e jour après cette clôture.

## Dépôt, téléchargement et papier

1. Lire `mon-stage`. Envoyer `If-None-Match: *` au premier dépôt ou `If-Match` avec l’`ETag` (`"version"`) pour remplacer un fichier avant la clôture. Sans précondition : `428`. Version révolue : `412`.
2. `PUT /remises/:type/fichier` reçoit le corps brut, le MIME et `X-Nom-Fichier`. Rapport : PDF. Présentation : PPTX. Plafond : 20 Mio. Un compte n’a qu’un dépôt à la fois : le second reçoit `429` (`DEPOT_DEJA_EN_COURS`). Quand toutes les places du serveur sont prises, la demande attend vingt secondes au plus, puis reçoit `503` (`DEPOTS_EN_COURS`) avec `Retry-After`. Une lecture trop longue ou trop lente reçoit `408`.
3. `GET /remises/:type/fichier` sert la pièce jointe à l’étudiant ou au référent, avec `nosniff`, `ETag` égal à l’empreinte, `Range` et `If-Range`.
4. `PUT /remises/:type/papier` : le référent ou la scolarité envoie `{ "remis_le": "AAAA-MM-JJ" }`. Une attestation confirmée est figée. La même attestation rejouée rend le reçu.

Après une coupure, relire `mon-stage` avant de renvoyer le fichier entier.

## Fil

| Méthode | Chemin | Corps ou réponse |
|---|---|---|
| `GET` | `/api/conventions-stage/:id/messages?page=1&limite=20` | `{ page, limite, total, messages, lecture_seule }` |
| `POST` | `/api/conventions-stage/:id/messages` | `{ "texte": "…", "cle_client": "msg-etudiant-1" }` → `201` |

Le texte brut fait 1 à 2 000 caractères. `cle_client` (8 à 64 caractères `A-Za-z0-9._-`) évite le doublon d’un même auteur. À la clôture, le fil reste lisible et refuse l’ajout. La purge du 90e jour efface fichiers, reçus et fil, et conserve les échéances.
