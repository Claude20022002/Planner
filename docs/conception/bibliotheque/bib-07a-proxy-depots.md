# BIB-07a · Transmettre les dépôts de supports au fil de l’eau

| | |
|---|---|
| Module | [BIB](../../plan/modules/BIB-bibliotheque.md) · bloc A |
| Branche | `fix/bib-07a-proxy-depots` |
| Date | 2026-12-13 |
| **Validé** | par Claude20022002 le 2026-12-13 (questions 1 à 3, propositions acceptées) |

## 1. Objet

Sur les deux routes ci-dessous, les octets doivent arriver à Node pendant le dépôt. En chemin natif,
Node doit pouvoir renvoyer le 408 JSON `DELAI_LECTURE_DEPOT` après 120 s sans nouvel octet ou 600 s
depuis le début de sa lecture. Le serveur HTTP Node borne aussi la réception à 660 s depuis la
requête. Le chemin StudyLib est le réglage en service avant le visa d’activation.

- `POST /api/classes/:idCours/:idGroupe/fichiers`
- `POST /api/sections-cours/:id/fichiers`

Le Nginx d’entrée et le Nginx du site mettent actuellement le corps complet en tampon et appliquent
par défaut 60 s d’inactivité pendant sa lecture. Le Nginx d’entrée attend jusqu’à 120 s en lecture de
l’amont. Le délai de lecture de l’amont vaut par défaut 60 s dans le Nginx du site. Le trajet VPS
passe aussi par Caddy, dont la configuration versionnée sur l’hôte Planner ne fixe ni tampon de
requête ni délai de lecture ou d’écriture du proxy. [Routes Express](../../../backend/routes/espaceCoursRoutes.js),
[lecture native](../../../backend/services/cours/depotSupport.js),
[délais du proxy Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout),
[transport Caddy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy#the-http-transport).

## 2. Questions au chef

| N° | Question | Proposition | Réponse |
|---|---|---|---|
| 1 | Valider l’aiguillage des seuls POST des deux routes sur l’hôte Planner ? | Utiliser un emplacement nommé par proxy, sélectionné par la méthode et le chemin. Inclure le slash final facultatif accepté par Express et couvrir cette variante par le test. | Oui (chef, 13 déc.) |
| 2 | Quelle marge donner aux proxys ? | Régler à 720 s les trois délais liés au transfert sur l’emplacement dédié. Cette borne dépasse de 60 s le délai de réception du serveur HTTP Node et laisse passer la réponse applicative. | Oui (chef, 13 déc.) |
| 3 | Quelle preuve autorise le déploiement, puis l’activation ? | Exiger le test de configuration aux versions réelles et une recette sur le trajet complet avec supports fictifs. Le chef décide ensuite de l’activation. | Oui (chef, 13 déc.) |

## 3. Solution

Dans chaque fichier Nginx, définir en contexte HTTP un `map` sur la méthode et l’URI normalisée.
L’expression est ancrée sur le chemin entier et demande un segment non vide par identifiant.
Elle couvre les deux formes `/api/classes/[^/]+/[^/]+/fichiers/?` et
`/api/sections-cours/[^/]+/fichiers/?`. La requête doit être un POST. Sur le VPS, ajouter le filtre
sur l’hôte Planner (`planner.finadmintech.fr`), puisque le bloc HTTPS sert aussi les fichiers et le quiz.

Dans le bloc existant (`location /` sur le VPS, `location /api/` dans le site), une condition limitée
à un `return` déclenche un code interne réservé, traité via `error_page … = @depot_support`. Le saut
vers cet emplacement nommé conserve la méthode et la cible, paramètres de requête inclus. Y reprendre
le proxy existant avec les mêmes destinations et en-têtes, la résolution DNS Docker dans le site,
le plafond de corps de 25 Mio et HTTP/1.1 vers l’amont. Désactiver `proxy_request_buffering`, y compris
pour les corps reçus en fragments HTTP/1.1. Laisser passer le statut et le corps JSON de Node.
[Aiguillage interne Nginx](https://nginx.org/en/docs/http/ngx_http_core_module.html#error_page),
[mise en tampon des requêtes](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_request_buffering).

Dans le seul emplacement nommé, régler `client_body_timeout` (lecture du corps par Nginx),
`proxy_send_timeout` (écriture vers l’amont) et `proxy_read_timeout` (lecture depuis l’amont) à 720 s.
Ce sont des délais entre opérations d’entrée ou de sortie. Le délai de connexion à l’amont, les règles
des autres routes, les contrôles d’authentification et de portée de Node et le stockage en service
gardent leurs réglages. Au rechargement, confirmer que la configuration effective du VPS ne surcharge
aucun réglage du trajet qui empêcherait la transmission du 408. [Lecture du corps](https://nginx.org/en/docs/http/ngx_http_core_module.html#client_body_timeout),
[écriture vers l’amont](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_send_timeout).

```mermaid
sequenceDiagram
    participant C as Site ou application
    participant V as Nginx VPS
    participant A as Caddy
    participant F as Nginx du site
    participant N as Node
    C->>V: POST et premiers octets
    V->>A: Corps au fil de l’eau
    A->>F: Corps au fil de l’eau
    F->>N: Corps au fil de l’eau
    N-->>C: Réponse du dépôt ou 408 JSON à travers les proxys
```

## 4. Vérifications et retour arrière

1. Après le visa, modifier les deux configurations puis décrire le réglage dans `DEPLOIEMENT.md` et
   `docs/api/espace-cours.md`. Tester la syntaxe à la version Nginx de chaque image en service
   (`nginx:1.30.9-alpine` pour le site d’après le Dockerfile, version du VPS à relever par le chef).
2. Sur une chaîne de test des deux configurations, prouver le choix de l’emplacement et l’arrivée
   des premiers octets à l’amont avant la fin du corps pour chacun des deux POST, avec et sans
   `Content-Length`, ainsi que pour le slash final et une chaîne de requête. Couvrir GET, OPTIONS,
   un POST sur une autre route, une route suffixée et un autre hôte du VPS. Contrôler dans chaque cas
   le routage, la méthode, les en-têtes et le plafond de 25 Mio. Ici, Docker est installé mais son
   moteur est inaccessible au compte de travail.
3. En recette, avec le chemin natif activé sur une installation de test, envoyer un support fictif à
   400 kbit/s. Un fichier de 20 Mio demande environ 419 s à ce débit, hors surcoût. Pour les deux
   routes, interrompre l’envoi après les premiers octets pendant plus de 120 s, puis faire un essai
   avec des octets réguliers pendant plus de 600 s. Vérifier dans chaque cas le 408 JSON de Node et
   l’affichage du message sur le site. Tester aussi le dépôt StudyLib sur ce trajet.
4. Le chef déploie l’image du site et installe le bloc VPS avec sauvegarde de l’ancien. Il exécute
   `docker exec finadmintech-web-1 nginx -t && docker exec finadmintech-web-1 nginx -s reload`.
   En cas de régression, rétablir le bloc VPS sauvegardé, le vérifier et le recharger, puis revenir à
   l’image précédente par `deployer.sh --retour`.

Le correctif sert d’abord le pilote du supérieur. EP-18 B guide la recette à 400 kbit/s. EP-18 A et C
concernent l’accès au support en classe. R10 et N3 portent sur le téléchargement, distinct du dépôt
traité ici. Aucun changement de données, de droits ou d’interface n’est nécessaire.
