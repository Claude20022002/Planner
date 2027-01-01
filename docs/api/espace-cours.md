# Espace de cours : contrat des dépôts et de l'ouverture des supports (BIB-07a)

**Objet** : les deux routes de dépôt d'un fichier dans une classe et les deux routes d'ouverture d'un support, telles que le site, l'application et toute API les appellent. Le contrat vaut pour les deux chemins de stockage : StudyLib (chemin historique, par défaut) et la Bibliothèque interne (chemin natif, BIB-07a). Un client ne voit aucune différence entre les deux, sauf le message d'une erreur.

**Plan** : [BIB-07a, § 4 et questions 1, 5, 6](../conception/bibliotheque/bib-07-cours-service-interne.md), visé par le chef le 11 décembre. **Tests** : `backend/tests/integration/espaceCoursContrat.test.js`, joué dans chaque mode.

## 1. Conventions

- **Compte** : toutes les routes demandent un compte connecté, par cookie de session ou par `Authorization: Bearer`. Sans compte : 401 ; un POST sans cookie ni Bearer est refusé avant, par la protection CSRF (403).
- **CSRF** : avec le cookie de session, les POST exigent l'en-tête `X-CSRF-Token` (403 sinon). Un client Bearer sans cookie d'authentification n'en envoie pas.
- **École** : la base et le préfixe de stockage viennent de la session et de l'hôte de la requête (D-01). Une classe, une section ou un support d'une autre école n'existe pas : 404.
- **Erreurs** : format commun `{ message, code }` de [ERREURS.md](ERREURS.md).
- **Ordre des contrôles** : compte, limite de débit, droit sur la classe ou la section, longueur annoncée, puis lecture du corps. Un refus de droit (404) arrive avant toute lecture du fichier et tout appel au stockage.

## 2. Déposer un fichier

| Route | Cible |
|---|---|
| `POST /api/classes/:idCours/:idGroupe/fichiers` | Section « Général » de la classe, créée au premier dépôt réussi |
| `POST /api/sections-cours/:id/fichiers` | La section donnée |

**Droit** : gérer la classe (administration, enseignant de la classe ou responsable habilité, `services/cours/droits.js`). Un étudiant, ou un enseignant d'une autre classe, reçoit 404.

**Corps** : `multipart/form-data` avec un en-tête `Content-Length`.

| Champ | Obligatoire | Règle |
|---|---|---|
| `file` | oui, une fois | PDF, Word (`.doc`, `.docx`) ou PowerPoint (`.ppt`, `.pptx`), 20 Mo au plus. Le contenu doit porter la signature de son type. |
| `title` | non, une fois au plus | Texte, 200 caractères gardés au plus. Absent ou vide : le nom du fichier sans extension, sinon « Document ». |

Le site envoie ce formulaire en XHR, avec le cookie et le jeton CSRF, pour afficher la progression. Un client Bearer envoie le même formulaire.

En chemin historique, Planner contrôle le droit, la longueur et la forme du corps, puis transmet le formulaire tel quel : StudyLib contrôle le fichier et le titre, et son refus devient une 400. En chemin natif, Planner applique lui-même tout ce tableau.

**Réponse 201** : le support créé.

```json
{
  "id_support": 12, "id_section": 3, "type": "document", "titre": "Chapitre 1",
  "id_document": "0b6f7c1e-3d0a-4c55-9f61-2a8e5d4b7c90", "type_mime": "application/pdf",
  "taille": 48213, "dans_bibliotheque": false, "ordre": 0, "visible": true,
  "visible_du": null, "visible_jusqu_au": null, "id_user_auteur": 7
}
```

`taille` est le poids exact du fichier en octets. `id_document` est un UUID. Le client ne l'utilise que comme référence opaque.

**Erreurs**

| Statut | Cas |
|---|---|
| 400 | Corps qui n'est pas `multipart/form-data`, formulaire illisible, encodage compressé (`Content-Encoding`), `file` absent ou en double, `title` en double, fichier vide, type refusé, contenu qui ne correspond pas à son type |
| 401, 403 | Jeton invalide ou expiré (401) ; ni cookie ni Bearer, ou jeton CSRF absent ou faux avec un cookie (403) |
| 404 | Classe ou section introuvable ou non gérée par le compte |
| 408 | En chemin natif, 120 s sans nouvel octet ou 600 s au total à partir du début de la lecture. Code `DELAI_LECTURE_DEPOT`, message « L’envoi du support s’est interrompu. Réessayez quand la connexion est stable. » |
| 411 | `Content-Length` absent |
| 413 | Corps de plus de 21 Mo, enveloppe comprise, ou fichier de plus de 20 Mo |
| 429 | Plus de 30 dépôts en une heure pour le compte. En chemin natif seulement, 2 dépôts déjà en cours sur le serveur : « Trop de dépôts en cours sur le serveur : réessayez dans une minute. », code `DEPOTS_EN_COURS`, sans `Retry-After`. Un second dépôt du même compte pendant le premier : code `DEPOT_DEJA_EN_COURS` |
| 502 | Stockage ou StudyLib injoignable |
| 503 | Stockage des fichiers non configuré sur le serveur (chemin natif) |

**Dépôts en cours (chemin natif).** Le fichier d'un dépôt natif est gardé en mémoire pendant l'envoi. Le serveur en accepte donc 2 à la fois au plus. La place se prend après le droit, la longueur et la forme du corps, avant la lecture du corps. Elle se rend à la fin de la réponse, quelle qu'elle soit, ou à la coupure du client. Le compteur vaut pour une instance du serveur. Le limiteur des 30 dépôts par heure passe avant : un refus pour dépôts en cours compte dans les 30. Le chemin historique n'a pas cette borne, puisqu'il transmet le corps en flux.

Le 408 applicatif ferme la connexion HTTP après la réponse. Le corps partiel est abandonné avant le décodage. La borne HTTP de Node est de 660 s pour la réception de toute requête, en-têtes compris.

**Proxy Nginx.** Les deux POST passent en flux HTTP/1.1 par `@depot_support` sur le Nginx du site
et, pour l'hôte Planner, sur le Nginx d'entrée du VPS. Le slash final est facultatif et les paramètres
de requête sont transmis. Le plafond du proxy est de 25 Mio. Les trois délais d'inactivité du proxy
(lecture du corps, écriture vers l'amont et lecture de la réponse) valent chacun 720 s.
Sur le VPS, le chef vérifie puis recharge le bloc avec
`docker exec finadmintech-web-1 nginx -t && docker exec finadmintech-web-1 nginx -s reload`.
Pour revenir en arrière, il rétablit le bloc VPS sauvegardé, le vérifie et le recharge, puis revient à
l'image précédente avec `deployer.sh --retour`. [Vérifications et recette](../../DEPLOIEMENT.md#proxy-des-dépôts-de-supports-bib-07a).

Un dépôt refusé ne crée ni support, ni document, ni fichier. Si le fichier est écrit puis que la base refuse l'enregistrement, le fichier est effacé.

## 3. Ouvrir un support

| Route | Effet |
|---|---|
| `GET /api/supports-cours/:id/ouvrir` | Rend l'adresse à ouvrir |
| `POST /api/supports-cours/:id/ouvrir` | Même réponse, et note la première ouverture de l'étudiant si l'école a allumé ce suivi (COU-05) |

**Droit** : gérer la classe, ou en être étudiant (groupe ou sous-groupe). L'étudiant n'ouvre qu'un support visible, dans une section visible, aux dates d'ouverture. Sinon : 404.

**Réponse 200** : `{ "url": "…" }`, avec `Cache-Control: no-store`. Pour un lien, l'adresse du lien. Pour un document, une adresse GET signée qui vaut cinq minutes pour ce seul fichier, servie en pièce jointe. Le stockage y répond aux requêtes partielles (`Range`) : un client reprend un téléchargement coupé en demandant une nouvelle adresse puis les octets manquants.

Le poids d'un document vient de la vue de la classe (`taille` de chaque support), avant toute ouverture.

**Erreurs** : 401 ; 404 pour un support introuvable, fermé à l'étudiant, d'une autre école, ou dont le fichier n'existe plus ; 502 et 503 comme au § 2.

## 4. Choix du chemin de stockage

Le réglage d'installation `SUPPORTS_COURS_STOCKAGE` choisit le chemin de toutes les opérations des supports :

- `studylib` ou vide (défaut) : chemin historique, les fichiers restent dans StudyLib ;
- `bibliotheque` : chemin natif, les fichiers vont dans le stockage de Planner sous le préfixe de l'école, comme documents de portée `classe`. Le cours n'appelle jamais StudyLib, même pour connaître le poids d'un fichier.

Toute autre valeur répond 503 sans rien écrire. Le chef active le chemin natif sur une installation sans aucun support StudyLib, avant le premier dépôt (plan, § 6 et § 10).

En chemin natif, le dépôt et l'ouverture des documents de la classe restent possibles quand la Bibliothèque de l'école est éteinte. La recherche, l'épinglage et la publication vers la Bibliothèque répondent alors 503. Un document épinglé reste lisible par la classe tant qu'il est publié.

## 5. Retrait d'un document épinglé (chemin natif)

`DELETE /api/bibliotheque/documents/:uid` répond **409** tant qu'un support de cours de l'école référence ce document. L'auteur du support ou l'administration le détache d'abord par `DELETE /api/supports-cours/:id`, selon les droits de la classe.

## 6. « Je suis perdu » (COU-20)

| Route | Qui | Effet |
|---|---|---|
| `GET /api/classes/:idCours/:idGroupe/perdu` | étudiant ou enseignant de la séance | Lit l'état du cours en ce moment |
| `PUT` même adresse | étudiant de la séance | Signale, pour 5 minutes au plus |
| `DELETE` même adresse | étudiant de la séance | Retire son signal |

**Réponse 200** : `{ "en_cours": false }` hors du cours. Pendant le cours, l'étudiant lit `{ en_cours, reste_s, signale_s }` (secondes ; `signale_s` est nul sans signal) et l'enseignant `{ en_cours, reste_s, effectif, seuil, perdus }`. `perdus` est nul sous le seuil de 3, zéro compris. Aucune réponse ne porte un nom. `Cache-Control: no-store`.

**Erreurs** : 400 pour un corps ou un paramètre non vide, ou une classe illisible ; 401 ; 403 pour un autre rôle ; 404 hors de ses classes ; 409 `HORS_SEANCE` pour un signal hors du cours.
