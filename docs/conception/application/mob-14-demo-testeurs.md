# MOB-14 · Installation de démonstration pour des testeurs à distance : conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) et [EXP](../../plan/modules/EXP-exploitation.md) |
| Branche | plan : `doc/mob-14-demo-testeurs` ; fichiers : `feat/mob-14-demo-testeurs` |
| Rédigé par | Claude (Opus 5.6), le 2026-12-29 |
| Déjà décidé par le chef | 10 déc. : instance à part sur le VPS. 29 déc. : école pilote, deux comptes partagés (un étudiant, un enseignant), choix de l'école compris dans le test, Expo Go gratuit sur iPhone ; l'application seule, sans le site |
| **Validé** | par Claude20022002 le 2026-12-29 (« Je valide tes propositions allonsy ») ; accord distinct à demander avant l'installation sur le serveur et avant l'ouverture aux testeurs |

## 1. Objet et critère de « terminé »

Des membres de l'école pilote essaient toute l'application mobile chez eux, sur leur téléphone, avec des données fictives.

C'est terminé quand :

1. un Android et un iPhone, chacun sur son réseau mobile, choisissent l'école, se connectent avec chacun des deux comptes et suivent la fiche de parcours ;
2. la production et les autres applications du serveur ont les mêmes conteneurs avant et après ;
3. aucun autre compte de la base de démonstration ne peut se connecter ;
4. le chef sait installer, remettre à zéro, arrêter et tout retirer avec une procédure écrite.

## 2. Ce qui existe

- `docker-compose.yml` et `deploy/vps/docker-compose.vps.yml` décrivent la production derrière Traefik. Les noms de conteneurs y sont fixes (`hestim_…`) : relancer ces fichiers sous un autre projet entrerait en conflit avec elle.
- `backend/seed.js` crée une école fictive complète. Tous ses comptes ont le même mot de passe, écrit dans le dépôt public, et il refuse `NODE_ENV=production`.
- `backend/demo/stagesDemo.js` ajoute des stages fictifs. `demoComplete.js` ajoute devoirs, questions, sondage, examens et supports, depuis un fichier gardé hors du dépôt.
- L'application demande l'adresse de l'installation, puis la vérifie (`mobile/src/installation.js`). Hors développement, elle exige HTTPS.
- Limites de débit (`backend/middleware/rateLimiterMiddleware.js`) : 500 requêtes par quart d'heure et par compte, réglable par `RATE_LIMIT_API_MAX` ; 10 échecs de connexion par compte, puis 15 minutes de blocage ; 30 échecs par adresse.
- Un APK de production a été construit sur le PC le 25 décembre. L'application n'a pas de version pour navigateur (`react-native-web` absent).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Combien de temps l'installation reste-t-elle ouverte ? | 7 jours, puis arrêt et retrait | oui (29 déc.) | non |
| 2 | Quels noms publics ? | trois sous-domaines neufs du domaine actuel : l'application, les fichiers, Expo ; jamais écrits dans le dépôt | oui (29 déc.) | l'installation |
| 3 | Où tourne Expo, pour les iPhone ? | sur le serveur aussi, puisqu'il a la place : les iPhone testent quand ils veulent, PC éteint. Si l'essai échoue, Expo tourne sur le PC du chef, à des créneaux annoncés | oui (29 déc.) | non |
| 4 | Remise à zéro ? | chaque nuit à 4 h, et à la demande | oui (29 déc.) | non |
| 5 | Le site web est-il ouvert aussi ? | oui | **non** (29 déc. : « C'est juste l'app mobile que l'on veut faire tester ») | non |

## 4. Solution

Un projet Compose séparé, `planner-demo`, avec sa base, son stockage, ses secrets et son réseau. La base est préparée sur le PC, contrôlée, puis chargée sur le serveur : `seed.js` n'y tourne jamais.

```mermaid
flowchart LR
    A[Android, APK] -->|HTTPS| T[Traefik du serveur]
    I[iPhone, Expo Go] -->|HTTPS| T
    C -->|code de l'application, pour Expo Go| X[demo-expo]
    T --> C[demo-caddy]
    C -->|api seulement| B[demo-serveur]
    C -->|lecture seule| M[demo-fichiers]
    B --> D[(demo-base)]
    B --> M
```

- **Services** : base (512 Mo au plus), serveur (384), fichiers (256), Caddy (128), Expo (1 536), soit environ 2,8 Go. Ni site, ni solveur, ni StudyLib, ni ClassQuiz : l'emploi du temps est déjà dans la base.
- **Place** : mesurée par la coordination sur le serveur le 29 décembre, avec l'accord du chef : 5,9 Go de mémoire disponible sur 7,6, 53 Go de disque libre.
- **Site fermé** : Caddy ne sert que `/api`. Toute autre page répond « Le site est fermé pendant ce test ». C'est ce que montrent les liens de l'écran Compte qui ouvrent le site.
- **Noms** : tous commencent par `demo-`. Caddy rejoint aussi le réseau de Traefik ; un service nommé `caddy` ou `frontend` y porterait le même nom que ceux de la production. Les routeurs Traefik ont aussi des noms neufs.
- **Version** : les images de `main` publiées par la CI, au commit exact, une fois les PR du mobile fusionnées. L'APK et Expo partent du même commit.
- **Réglages** : `RATE_LIMIT_API_MAX=20000`, `PUSH_DISABLED=true`, `DEVOIRS_FICHIER_ACTIFS=true`, `SUPPORTS_COURS_STOCKAGE=bibliotheque`, aucun SMTP, aucune clé d'IA.
- **Android** : APK de production construit sur le PC, avec l'adresse de la démonstration proposée à l'ouverture. Le chef l'envoie lui-même aux testeurs.
- **iPhone** : `demo-expo` lance `expo start --no-dev --minify` derrière `demo-caddy`, sur un réseau qui n'atteint ni la base ni les fichiers ; Expo lit son adresse publique dans `EXPO_PACKAGER_PROXY_URL`. Un compte Expo est créé pour ces tests, et le testeur s'y connecte dans Expo Go. Le conteneur ne contient que le code du dossier `mobile/`, déjà public, et le jeton de ce compte. **Ce montage n'a pas encore été essayé** : il l'est d'abord sur le PC, puis sur l'iPhone du chef hors du Wi-Fi. Repli : `npx expo start --tunnel` sur le PC du chef.

### Données

- Un étudiant et un enseignant du jeu fictif qui ont des séances ensemble. Aucune donnée du dossier privé du chef.
- Emploi du temps de la période du test, supports, annonces avec pièce jointe, questions, sondage ouvert, stages, examens, absences.
- Au moins cinq devoirs à rendre et trois quiz, car un devoir rendu l'est pour tous ceux qui partagent le compte.

### Comptes partagés

- Tous les autres comptes reçoivent un mot de passe aléatoire que personne ne connaît. Ceux de l'administration sont aussi désactivés. Étudiants et enseignants restent actifs, sinon les listes de classe seraient vides (corrigé en codant, le 29 décembre). Les deux comptes de test reçoivent un mot de passe neuf, donné par le chef.
- Caddy refuse (403) les actions qui priveraient les autres testeurs du compte : changer ou réinitialiser le mot de passe, activer la double authentification, déconnecter tous les appareils, voir ou fermer les sessions, modifier le compte par `/api/users`. Aucun code de Planner ne change.
- Ajouts de la relecture de sécurité du 29 décembre : processeur et mémoire bornés sur chaque conteneur, Expo en lecture seule, journal binaire de la base coupé, quota du seau, et une garde qui ferme la démonstration sous 20 Go libres.
- Dix erreurs de mot de passe bloquent le compte 15 minutes pour tous. La fiche conseille de copier le mot de passe.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `deploy/demo-mobile/docker-compose.yml` | créé | les cinq services, limites, routes Traefik | 130 lignes |
| `deploy/demo-mobile/Caddyfile` | créé | `/api`, fichiers en lecture seule, routes refusées | 50 |
| `deploy/demo-mobile/Dockerfile.expo` | créé | Expo et le code de l'application | 30 |
| `deploy/demo-mobile/generer-env.sh` | créé | secrets propres, tirés au hasard sur le serveur | 50 |
| `deploy/demo-mobile/fermer-comptes.mjs` | créé | ne laisse que les deux comptes ; refuse une base qui n'est pas la démonstration | 60 |
| `deploy/demo-mobile/preparer-seau.sh` | créé | seau et clé limitée à ce seau | 20 |
| `deploy/demo-mobile/remise-a-zero.sh` | créé | recharge la base et les fichiers de référence, recrée Expo | 60 |
| `deploy/demo-mobile/minuteries.sh` | créé | garde chaque minute et remise à zéro chaque nuit, par systemd | 55 |
| `deploy/demo-mobile/prechauffer-expo.mjs` | créé | assemble le code iPhone après la remise à zéro | 25 |
| `deploy/demo-mobile/garde-disque.sh` | créé | ferme la démonstration quand le disque se remplit | 30 |
| `deploy/demo-mobile/LISEZMOI.md` | créé | procédure du chef : installer, vérifier, arrêter, retirer | 120 |
| `docs/recette/demo-mobile.md` | créé | parcours étudiant et enseignant, à remettre aux testeurs | 100 |

`deploy/vps/` et le code de l'application ne changent pas. `.gitignore` écarte `deploy/demo-mobile/reference/`.

## 6. Données et migration

Aucune migration nouvelle. Le serveur de démonstration applique celles de `main` à sa propre base.

## 7. Sécurité, isolation et exigences produit

- Base, volumes, secrets et réseau séparés. Aucun port publié sur l'hôte : seul Traefik atteint `demo-caddy`.
- `fermer-comptes.mjs` tourne sur le PC, **avant** l'envoi de la base. Un test essaie ensuite l'ancien mot de passe sur chaque rôle : refus attendu.
- Les testeurs partagent les comptes, donc voient ce que les autres déposent. La fiche demande de ne mettre ni photo, ni document, ni nom personnels. La remise à zéro efface tout dépôt.
- Le mot de passe du compte Expo de test est connu des testeurs : ce compte ne sert à rien d'autre et n'a accès à aucun projet.
- **Données des testeurs** : aucun nom ni courriel de testeur n'entre dans la base. Les journaux du serveur gardent leur adresse IP, et les photos déposées peuvent les montrer. La remise à zéro efface les dépôts et le journal de sécurité chaque nuit ; les journaux des conteneurs partent au retrait, 7 jours au plus.
- **Envois à des tiers** : sur iPhone, le testeur utilise Expo Go et le compte Expo de test ; avec le repli, le code de l'application passe aussi par le tunnel d'Expo. Les données de Planner vont directement au serveur de démonstration. Aucun courriel, aucune notification, aucune IA.
- Relecture de sécurité du Compose, du Caddyfile et de la fermeture des comptes avant toute ouverture. L'ouverture demande l'accord exprès du chef.
- Ni adresse, ni nom d'école, ni mot de passe dans le dépôt.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M18 | 14-reprendre-et-depasser | appliquée | le jeu a des CM, TD, TP, groupes et vacataires |
| R9, N2 | idem | en partie | l'appel à la main se teste ; sans réseau, seulement si la version essayée le contient |
| N3 | idem | appliquée | la fiche fait vérifier le poids affiché avant un téléchargement |

Public servi d'abord : le supérieur.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | sans objet pour l'installation ; l'enseignant peut essayer l'appel à la main | étape de la fiche |
| **B. Connexion lente ou coupée** | l'APK se télécharge une fois ; Expo Go recharge le code à l'ouverture, donc plus lent | poids de l'APK et du code notés |
| **C. Équipement de l'école** | rien à installer à l'école | sans objet |

## 8. Tests

- Sur le PC, le Compose sans Traefik : les deux comptes se connectent, les autres sont refusés, les routes fermées répondent 403, un dépôt puis une remise à zéro ramènent l'état de départ.
- `fermer-comptes.mjs` refuse une base dont le nom n'est pas celui de la démonstration.
- Plusieurs sessions en même temps sur un compte : pas de réponse 429.
- L'écran Compte reste clair quand une action est refusée par Caddy.
- Sur téléphone, par le chef, hors Wi-Fi : le parcours entier sur iPhone et sur Android.

## 9. Étapes de livraison

1. Le chef valide ce plan. La mémoire et le disque du serveur suffisent (§ 4).
2. Base et données sur le PC, fermeture des comptes, fiche de parcours.
3. Fichiers de `deploy/demo-mobile/`, essai complet sur le PC, relecture de sécurité.
4. APK, puis essai d'Expo derrière une adresse HTTPS sur l'iPhone du chef.
5. Accord du chef, noms publics, installation par le chef, contrôle.
6. Un enseignant et deux étudiants, puis tous les testeurs.
7. Retrait à la date choisie.

## 10. Risques et retour arrière

- **Mémoire du serveur** : la remesurer avant l'installation, car la production aura changé de version. Sous 2 Go disponibles, ne pas installer.
- **Expo refusé ou trop lent sur iPhone** : Android d'abord ; TestFlight, payant, reste possible pour les iPhone.
- **Retour arrière** : arrêter le projet `planner-demo` et supprimer ses volumes. La production n'est pas concernée.

## 11. Hors périmètre

Google Play, TestFlight, EAS, notifications push, appel par QR à distance, données réelles, plusieurs écoles.
