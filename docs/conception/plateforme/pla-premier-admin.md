# Premier administrateur d'une base neuve — conception

| | |
|---|---|
| Module | [EXP](../../plan/modules/EXP-exploitation.md) (ligne **EXP-06**, chantier ouvert) et [PLA](../../plan/modules/PLA-plateforme.md) (brique reprise par **PLA-05**, après PLA-03) · voir la question 1 |
| Branche | `feat/pla-premier-admin` (nom donné par le coordinateur ; voir la question 1) |
| Rédigé par | Claude Code (Opus 5.5), sous-agent du coordinateur, le 2026-11-28 |
| **Validé** | par le chef (Claude20022002) le 2026-11-28, tel quel ; identifiant EXP-06 fixé par le coordinateur |

## 1. Objet et critère de « terminé »

**Le manque.** Sur une base neuve, personne ne peut entrer :

- les migrations ne créent aucun compte ;
- seul le jeu de démonstration en crée (`SEED_ON_EMPTY=true`, `backend/server.js:29`). Il est refusé en production, et ses comptes ne doivent jamais exister chez une vraie école ;
- la création d'un compte depuis l'écran suppose un administrateur déjà connecté (`backend/routes/userRoutes.js:40`, `requireAdmin`).

L'étude des parcours par rôle (Codex, 28 nov.) classe ce manque **bloquant**. C'est aussi la première étape de la recette automatique QUA-13 (« de la création d'un compte administrateur… »).

**Ce qui sera vrai à la fin :**

1. Sur une base neuve et migrée, **une commande d'exploitation** crée le premier administrateur. Elle affiche un **lien d'invitation à usage unique et à durée courte** : aucun mot de passe n'est choisi ni connu par l'équipe qui lance la commande.
2. Avec ce lien, la personne choisit son mot de passe (politique en vigueur). Elle se connecte, puis configure la **double authentification**, obligatoire pour l'administration. Elle arrive enfin sur le tableau de l'administration, vide.
3. La commande **refuse** dès qu'un administrateur existe. Deux commandes lancées ensemble ne créent qu'un administrateur.
4. Chaque étape s'écrit dans le **journal de sécurité**. Le jeton n'apparaît dans aucun journal.
5. `DEPLOIEMENT.md` décrit la commande. La recette QUA-13 et un parcours Playwright créent leur administrateur **par la même commande**, sans porte réservée aux tests.

**Vérification** : les tests du § 8 (intégration, commande, parcours) passent dans la CI. Le critère de PLA-05 (« `creer-ecole <code>` donne une école utilisable ») s'appuiera sur cette brique.

## 2. Ce qui existe

Tout le parcours après la création est déjà codé. Il manque seulement **la naissance du premier compte** sans administrateur existant.

| Élément | Où | Ce qu'il fait, et ce qu'on en reprend |
|---|---|---|
| Compte sans mot de passe connu | `services/comptes.js:20`, `empreinteInutilisable()` | empreinte d'un mot de passe aléatoire jeté aussitôt : **repris** |
| Lien d'invitation | `services/comptes.js:50`, `creerLienInvitation(user, transaction)` | jeton de 32 octets. Seule son empreinte SHA-256 est gardée (`PasswordResetToken`). Les jetons non utilisés du compte sont détruits. Durée figée à **7 jours**. Lien `FRONTEND_URL/reinitialiser-mot-de-passe?token=…&id=…&invitation=1`. **Repris**, avec une durée en option (le défaut ne change pas) |
| Envoi de l'invitation | `services/comptes.js:62`, `envoyerInvitation` | courriel par `sendEmail`. Il ne lève jamais d'erreur et rend `false` sans adresse ou sans SMTP. Repris pour l'option `--envoyer` (question 4) |
| Choix du mot de passe par le lien | `authController.js:695`, `resetPassword` ; page `frontend/src/pages/ResetPassword.jsx` (titre « choisir » si `invitation=1`) | usage unique par une mise à jour conditionnelle (`used: false`). L'expiration est vérifiée, la politique appliquée. Toutes les sessions du compte sont fermées. `must_change_password` passe à faux. Le journal reçoit `mot_de_passe_reinitialise`. **Inchangé** |
| Politique du mot de passe | `utils/passwordHelper.js` | 12 à 64 caractères, sans règle de composition. Sont refusés : les mots de passe courants, ceux qui contiennent le nom ou l'identifiant, et les mots de passe divulgués (Have I Been Pwned par k-anonymat, désactivable). **Inchangée** |
| Connexion | `authController.js:166`, `login` | identifiant d'abord, adresse ensuite ; bcrypt exécuté même pour un compte inconnu. Sans double authentification active, la session s'ouvre. **Inchangée** |
| Double authentification des administrateurs | `services/mfa.js:32` (`MFA_ADMINS_OBLIGATOIRE`, vrai par défaut) ; `middleware/mfaMiddleware.js` ; `PrivateRoute.jsx:43` ; `pages/Securite.jsx` | un administrateur sans double authentification ne reçoit que les routes de session et d'inscription (403 `MFA_SETUP_REQUIRED`), et le site l'envoie sur `/securite`. La page montre un QR code et le secret en clair (`Securite.jsx:165`), puis 10 codes de secours affichés une seule fois. **Inchangée** |
| Changement obligatoire | `middleware/passwordChangeMiddleware.js` ; `PrivateRoute.jsx:38` | `must_change_password` ne laisse passer que la session et le changement de mot de passe. Le compte naît avec ce drapeau : sécurité de plus si un mot de passe y était posé autrement que par le lien |
| Journal de sécurité | `services/journalSecurite.js` | liste fermée `EVENEMENTS` ; colonne `evenement` en `STRING(40)` (`models/JournalSecurite.js:9`). Un événement nouveau ne demande **aucune migration**. Jamais de mot de passe, de code ni de jeton dans les détails |
| Verrou d'exclusion | `services/taches/periodiques.js:19`, `tacheUnique` | `GET_LOCK` MySQL dont le nom porte celui de la base. La forme est reprise, mais sur la connexion du contexte (règle R-2, ci-dessous) |
| Contexte d'école | `contexte/etablissement.js` (`dansEtablissement`, `etablissementParDefaut`) ; `models/acces.js` (`enTransaction`, `requete`) | une seule base aujourd'hui (contexte par défaut). PLA-05 lancera le même service dans le contexte de l'école neuve |
| Règle de lint R-2 | `backend/eslint.config.js:84` | seul `models/` importe la connexion. La commande passe par `models/acces.js` et ferme la connexion par le contexte par défaut, sans importer `config/db.js` |
| Scripts d'exploitation existants | `deploy/vps/reinitialiser-mfa.mjs`, `mots-de-passe-demo.mjs` | lancés par `docker compose … exec -T backend node --input-type=module - < script`. Ils sont hors de l'image, sans test, et lisent des chemins `/app/…` en dur. **Ce modèle n'est pas repris** : la nouvelle commande vit dans `backend/`, donc dans l'image, et elle est testée |
| Masquage des jetons | `frontend/nginx.conf`, `map $request $requete_masquee` | le journal d'accès du site remplace `token=…` par `***` : le lien ouvert ne laisse pas son jeton dans les journaux de Nginx. Caddy n'a pas de directive `log` (`deploy/vps/Caddyfile.vps`) |
| Parcours Playwright | `frontend/tests/parcours/donnees.mjs:38` | l'administrateur des parcours naît en base, par `createUser` des tests du serveur, avant l'ouverture du navigateur. QUA-13 doit au contraire partir d'une base neuve, sans ce raccourci |

**Ce qui gêne :**

- `creerCompte` (`comptes.js:121`) envoie l'invitation **d'office** dès qu'il y a une adresse, avec une durée de 7 jours. Il exige aussi un administrateur en amont (contrôleur). La commande ne le reprend donc pas tel quel : elle reprend ses morceaux (`verifierIdentifiant`, `collisionCleConnexion`, `empreinteInutilisable`, `creerLienInvitation`).
- `FRONTEND_URL` vaut `http://localhost:5173` par défaut (`comptes.js:55`). En production, un lien vers cette adresse serait inutilisable : la commande refuse si la variable manque.
- Le message d'un lien expiré dit « faites une nouvelle demande » (`authController.js:735`). Pour le premier administrateur, cela marche si l'adresse reçoit le courriel de « mot de passe oublié ». Sinon, l'équipe relance la commande avec `--nouveau-lien` (§ 4.3).
- **Production actuelle** : la base de l'école d'origine a déjà ses administrateurs. La commande sert aux écoles neuves (PLA-05), aux installations neuves et à la recette. Sur la base d'origine, elle refusera (un administrateur existe).

## 3. Questions et réponses

Questions numérotées pour le chef, chacune avec une proposition. Les questions 2 à 8 touchent à la sécurité de la connexion.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Sous quel identifiant livrer cette fonction ? La ligne **EXP-06** existe déjà : « Premier administrateur d'une vraie école, sans le jeu de démonstration ». **PLA-05** la cite parmi ses étapes | livrer **EXP-06** (chantier EXP ouvert, taille S à M) comme brique que PLA-05 appellera. Le plan reste à ce chemin. La branche peut garder son nom ou devenir `feat/exp-06-premier-admin` | **EXP-06**, branche gardée (coordinateur, 28 nov.) | — |
| 2 | Quelle voie pour créer le premier administrateur ? | **la commande d'exploitation** (§ 4.1, voie A). Pas d'assistant web de première installation (voie B, écartée au § 4.2). Pas de variables d'environnement lues au démarrage (voie C) | **proposition retenue** (28 nov.) | — |
| 3 | Durée du lien d'invitation du premier administrateur ? | **24 heures**. L'invitation ordinaire dure 7 jours et « mot de passe oublié » 1 heure. 24 heures laissent à la personne le temps de l'ouvrir le lendemain, sans laisser traîner un lien qui ouvre un compte d'administration | **proposition retenue** (28 nov.) | — |
| 4 | Comment le lien arrive-t-il à la personne ? | **affiché dans le terminal** de celui qui lance la commande, qui le remet par un canal sûr. Une option `--envoyer` l'envoie aussi par courriel quand le SMTP de l'école est réglé (sur une installation neuve, il ne l'est pas toujours, QUA-10). Le courriel seul ferait dépendre la mise en route du SMTP | **proposition retenue** (28 nov.) | — |
| 5 | L'adresse électronique est-elle obligatoire pour le premier administrateur ? | **oui**. Sans adresse, un mot de passe perdu ne se récupère que par une intervention sur le serveur. L'identifiant est facultatif : à défaut, l'adresse en tient lieu (même règle que `creerCompte`) | **proposition retenue** (28 nov.) | — |
| 6 | Que faire si le lien a été intercepté ? La personne trouve « lien déjà utilisé », quelqu'un d'autre a pris le compte | une option **`--reprendre <identifiant>`**, permise seulement si ce compte est **le seul administrateur** et qu'il a été **créé par la commande depuis moins de 7 jours**. Elle ferme les sessions, retire la double authentification, rend le mot de passe inutilisable et donne un nouveau lien. Elle est journalisée. Au-delà de 7 jours, ou avec un autre administrateur, la voie normale s'applique (page Utilisateurs, `reinitialiser-mfa.mjs`) | **chef, 28 nov. : validé tel quel** (question du coordinateur citant `--reprendre` ; commit `b2a218cb`) | — |
| 7 | La commande refuse-t-elle dès qu'un administrateur existe, **même désactivé** ? | **oui**. Le cas « tous les administrateurs sont désactivés » est un secours à concevoir à part s'il se présente : la commande ne doit pas devenir un moyen d'ajouter des administrateurs | **proposition retenue** (28 nov.) | — |
| 8 | Que fait la commande en production si `MFA_ADMINS_OBLIGATOIRE=false` ? | elle **refuse**, avec un message qui nomme la variable. Le premier administrateur d'une école réelle doit avoir sa double authentification dès sa première connexion. Hors production (développement, recette), elle avertit seulement | **proposition retenue** (28 nov.) | — |
| 9 | La recette QUA-13 crée-t-elle son administrateur par la même commande ? | **oui**, sans aucune route ni variable réservée aux tests. La recette lit le lien en JSON (`--json`) et ne l'écrit jamais dans les journaux de la CI : le dépôt est public, ses journaux d'Actions aussi | **proposition retenue** (28 nov.) | — |
| 10 | Le message d'un lien d'invitation expiré change-t-il (« demandez un nouveau lien à l'équipe qui a créé votre compte » au lieu de « faites une nouvelle demande ») ? | **non** dans cette fonction. « Mot de passe oublié » marche avec l'adresse (question 5). Le texte de l'invitation ordinaire relève de la décision rouverte sur le premier accès (28 nov.) | **proposition retenue** (28 nov.) | — |

Ce qui est tranché ici, à l'intérieur du module (le coordinateur peut le revoir) : noms des fichiers et des options, emplacement `backend/outils/`, format de sortie, découpage des tests.

## 4. Solution

### 4.1 La voie retenue : une commande d'exploitation (voie A)

Une commande Node dans l'image du serveur, lancée par le chef avec `docker compose exec`, comme les autres commandes d'exploitation :

```
npm run premier-admin -- --email prenom.nom@exemple.org --prenom Prénom --nom Nom [--identifiant pnom] [--telephone …] [--envoyer] [--json]
npm run premier-admin -- --nouveau-lien pnom
npm run premier-admin -- --reprendre pnom        (si la question 6 est acceptée)
```

**Ce qu'elle fait, dans l'ordre :**

1. **Refus avant toute écriture** :
   - `FRONTEND_URL` absente en production ;
   - `MFA_ADMINS_OBLIGATOIRE=false` en production (question 8) ;
   - table `Users` absente, c'est-à-dire migrations non passées (message : « démarrez le serveur une fois, il applique les migrations ») ;
   - adresse manquante ou mal formée ;
   - identifiant non conforme (`verifierIdentifiant`) ;
   - collision de clé de connexion (`collisionCleConnexion`).
2. **Verrou** : `GET_LOCK('<base>:premier-admin', 10)`, pris dans une transaction de `enTransaction` (même connexion du début à la fin).
3. **Dans le verrou et la transaction**, la commande recompte les administrateurs (`role = 'admin'`, actifs ou non). S'il y en a un, elle **refuse** (code de sortie 2, message « un administrateur existe déjà : la commande ne sert qu'au premier »).
4. **Création du compte**, dans la même transaction :
   - `role: 'admin'`, `actif: true` ;
   - `password_hash` = `empreinteInutilisable()` ;
   - `must_change_password: true`, `mfa_active: false`.
   
   Puis `creerLienInvitation(user, transaction, { dureeMs: 24 h })`. La transaction est validée, puis le verrou est rendu.
5. **Journal** :
   - `compte_cree`, avec `details: { role: 'admin', origine: 'commande', premier_admin: true }` ;
   - contexte `{ ip: null, user_agent: 'commande premier-admin' }` ;
   - aucun jeton dans le journal.
6. **Sortie** :
   - le lien sur la sortie standard. Le texte du § 4.5 s'adresse à un humain ; `--json` donne `{ id_user, identifiant, lien, expire_le }` pour la recette ;
   - avec `--envoyer`, l'invitation part aussi par `envoyerInvitation`, et la sortie dit si l'envoi a abouti.
   
   Le lien ne s'écrit **jamais** sur la sortie d'erreur, ni par `console.log` du serveur. La commande est un processus lancé par `exec` : sa sortie va au terminal qui la lance, pas aux journaux du conteneur (`docker logs`).

**`--nouveau-lien <identifiant>`** : permis si ce compte est un administrateur qui n'a **pas encore choisi** son mot de passe (`must_change_password` vrai). L'ancien jeton est détruit (comportement actuel de `creerLienInvitation`), puis un nouveau lien de 24 heures est créé. Journal : `invitation_renouvelee` (événement nouveau).

**`--reprendre <identifiant>`** (question 6), dans une transaction :

- le mot de passe redevient inutilisable et `must_change_password` repasse à vrai ;
- la double authentification est retirée (même effet que `retirer` de `services/mfa.js`) ;
- les sessions sont fermées (`revoked_reason: 'premier_admin_repris'`) ;
- un nouveau lien est créé.

Journal : `premier_admin_repris`. Conditions : le compte est le seul administrateur, et son `compte_cree` d'origine `commande` date de moins de 7 jours.

**Pour PLA-05 et plusieurs écoles** : la logique vit dans un service, `services/premierAdmin.js`, qui travaille sur le contexte courant. La commande l'appelle dans le contexte par défaut. Plus tard, `creer-ecole <code> --admin-email …` l'appellera dans `dansEtablissement(ecoleNeuve, …)`. Le nom du verrou porte celui de la base : deux écoles ne se bloquent pas entre elles. L'adresse du lien suivra l'adresse de l'école quand PLA-10 la donnera ; aujourd'hui, c'est `FRONTEND_URL`.

```mermaid
sequenceDiagram
    autonumber
    actor Chef as Chef (serveur)
    participant Cmd as Commande premier-admin
    participant Base as Base de l'école
    actor Adm as Premier administrateur
    participant Site as Site Planner
    participant API as Serveur Planner

    Chef->>Cmd: docker compose exec … npm run premier-admin -- --email …
    Cmd->>Cmd: contrôles (FRONTEND_URL, MFA, adresse, identifiant)
    Cmd->>Base: GET_LOCK(base:premier-admin) + transaction
    Cmd->>Base: compter les administrateurs
    alt un administrateur existe
        Cmd-->>Chef: refus (code 2), rien d'écrit
    else aucun
        Cmd->>Base: Users (admin, mot de passe inutilisable, must_change_password)
        Cmd->>Base: PasswordResetToken (empreinte, 24 h)
        Cmd->>Base: JournalSecurite compte_cree (origine commande)
        Cmd-->>Chef: lien à usage unique (terminal seulement)
    end
    Chef-->>Adm: lien remis par un canal sûr
    Adm->>Site: ouvre le lien (jeton masqué dans le journal Nginx)
    Adm->>API: POST /auth/reset-password (mot de passe choisi)
    API->>Base: jeton consommé (une seule fois), sessions fermées, journal
    Adm->>API: POST /auth/login
    API-->>Adm: session ouverte, mfa_a_configurer
    Adm->>Site: /securite : QR code ou secret, premier code
    API->>Base: mfa_active, 10 codes de secours, journal mfa_activee
    Adm->>Site: tableau de l'administration (base vide)
```

### 4.2 Les autres voies et leurs risques

| Risque | **A. Commande d'exploitation** (retenue) | **B. Assistant web de première installation**, ouvert tant que la base n'a aucun administrateur, protégé par un jeton d'installation | **C. Variables d'environnement** lues au démarrage (`PREMIER_ADMIN_EMAIL`…), compte créé si la base est vide | **D. Ligne écrite à la main en SQL** |
|---|---|---|---|---|
| Prise de contrôle d'une base vide exposée | **nulle** : aucune route nouvelle. Il faut déjà avoir la main sur le serveur, donc être le chef | **réelle** : la route est publique. Entre la mise en ligne et l'installation, quiconque a le jeton, ou trouve une faille de la route, prend l'école. Avec PLA-05, chaque école neuve ouvre cette fenêtre | faible : le compte naît au démarrage. Mais le lien ou le mot de passe doit sortir quelque part (voir la ligne suivante) | nulle |
| Jeton qui fuit dans les journaux | faible : le lien ne va qu'au terminal du chef. Nginx masque `token=` à l'ouverture. La recette ne l'écrit pas (question 9) | **élevé** : le jeton d'installation vit dans `.env.docker` ou dans `docker logs`. Il passe dans l'adresse (`?jeton=`), donc dans l'historique du navigateur et les journaux du proxy de n8n (Traefik), que Planner ne règle pas | **élevé** : le lien s'écrit dans `docker logs` (json-file gardé, 5 × 10 Mo). La variable reste dans `.env.docker` après usage | — |
| Rejeu | le jeton est à usage unique (`used` conditionnel), garde seulement son empreinte et expire en 24 heures. La commande refuse dès qu'un administrateur existe | il faut fermer l'assistant de façon sûre. « Aucun administrateur » peut redevenir vrai : désactiver ou supprimer le dernier administrateur **rouvrirait** l'assistant, donc une élévation de droits | la variable relue à chaque démarrage recrée le compte si on le supprime | — |
| Course entre deux installations | deux commandes ensemble : un verrou nommé, plus un recomptage dans la transaction, donc un seul administrateur | deux navigateurs ensemble : il faut un verrou côté serveur sur une route publique, ce qui est plus difficile à tester | deux instances du serveur au démarrage (lot A-7) : il faut aussi un verrou | — |
| Politique, journal, double authentification | tous appliqués : le mot de passe est choisi par la page existante | à recoder dans un nouvel écran | mot de passe dans une variable, ou lien dans les journaux | **aucun** : ni politique, ni journal, ni double authentification garantie |
| Surface de code et EP-15 (aucune route ouverte par erreur) | aucune route ajoutée, la liste des routes publiques ne change pas | une route publique de plus, et des écrans (taille M) | aucune route | — |
| Coût | S à M | M à L (écrans, route, jeton, fermeture, tests, traductions) | S | nul, mais interdit |

**Recommandation : la voie A.**

La voie B serait utile pour une installation en libre service, sans équipe Planner (une école qui installerait seule Planner chez elle). Ce n'est pas le cas aujourd'hui : seul le chef lance les commandes du serveur (AGENTS.md). Si ce besoin vient, la console de l'équipe (PLA-08) appellera le même service, derrière sa propre authentification, sans ouvrir de route publique dans la base de l'école.

### 4.3 Le parcours exact

| Étape | Qui | Écran ou commande | Résultat | Journal |
|---|---|---|---|---|
| 0 | chef | le serveur démarre sur la base neuve, les migrations passent (PLA-03) | base sans compte | — |
| 1 | chef | `docker compose … exec -T backend npm run premier-admin -- --email … --prenom … --nom …` | compte créé, lien de 24 heures affiché | `compte_cree` (origine `commande`) |
| 2 | chef | il remet le lien à la personne par un canal sûr (voir le § 4.5) | — | — |
| 3 | administrateur | il ouvre le lien : page « Choisir votre mot de passe » (`ResetPassword.jsx`, `invitation=1`) | — | — |
| 4 | administrateur | il saisit et confirme un mot de passe de 12 caractères au moins | jeton consommé, sessions fermées, `must_change_password` faux, renvoi vers `/connexion` après 3 s | `mot_de_passe_reinitialise` |
| 5 | administrateur | `/connexion` : identifiant (ou adresse) et mot de passe | session ouverte, `mfa_a_configurer` vrai | `connexion_reussie` (`mfa: false`) |
| 6 | administrateur | le site l'envoie sur `/securite`, et le serveur refuse le reste (`MFA_SETUP_REQUIRED`) | — | — |
| 7 | administrateur | il scanne le QR code ou saisit le secret affiché, puis entre le premier code | double authentification active, 10 codes de secours affichés **une fois** | `mfa_activee` |
| 8 | administrateur | `/applications`, puis le tableau de l'administration | base vide : la mise en place commence (identité, année, campus… ADM-02 à ADM-04) | — |
| 9 | administrateur, aux connexions suivantes | mot de passe, puis code | session | `connexion_reussie` (`mfa: true`) |

**Les cas d'écart :**

- **Lien expiré** : message actuel. La personne passe par « mot de passe oublié » (si l'adresse reçoit le courriel), ou le chef relance `--nouveau-lien`.
- **Lien déjà utilisé, sans que la personne l'ait ouvert** : soupçon d'interception. Le chef lit le journal (`mot_de_passe_reinitialise`, avec l'adresse IP), puis lance `--reprendre` (question 6).
- **Commande relancée alors qu'un administrateur existe** : refus, rien d'écrit.

### 4.4 Ce que voit la personne

- **Le chef, dans son terminal** (texte proposé, sans emoji) :
  ```
  Premier administrateur créé : Prénom Nom (identifiant : pnom)
  Lien à usage unique, valable 24 heures (jusqu'au 29/11/2026 à 14:05, heure de l'école) :
  https://<adresse du site>/reinitialiser-mot-de-passe?token=…&id=1&invitation=1
  Remettez-le à la personne seule, par un canal sûr. Ne le collez ni dans un ticket ni dans une discussion de groupe.
  À sa première connexion, elle configurera la double authentification (application d'authentification).
  ```
  L'heure est donnée dans le fuseau de l'école (`config/fuseau.js`). Les refus tiennent en une phrase qui dit quoi faire, avec un code de sortie non nul.
- **Le premier administrateur** : uniquement des écrans qui existent déjà et sont traduits (choix du mot de passe, connexion, Sécurité, tableau). Rien de nouveau à traduire côté site.

### 4.5 Ce qui s'écrit dans `DEPLOIEMENT.md`

Une section **« Premier administrateur d'une école neuve »**, juste après « Ce que contient une base neuve (PLA-03) » :

1. **Quand** : une fois, sur une base neuve et migrée. Jamais sur une base qui a déjà un administrateur : la commande refuse.
2. **Avant** : `FRONTEND_URL` est l'adresse publique du site. `MFA_ADMINS_OBLIGATOIRE` n'est pas à `false`. Si l'invitation doit partir par courriel (`--envoyer`), le SMTP est réglé.
3. **La commande**, depuis `/opt/hestim` (chemin actuel, renommé par EXP-07) :
   ```bash
   docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
     exec -T backend npm run --silent premier-admin -- --email prenom.nom@exemple.org --prenom Prénom --nom Nom
   ```
4. **Remettre le lien** à la personne seule, par un canal sûr, et lui dire qu'il faut une application d'authentification (sur téléphone ou sur ordinateur).
5. **Contrôle** : la personne arrive sur son tableau. Le journal de sécurité montre `compte_cree`, `mot_de_passe_reinitialise`, `connexion_reussie` et `mfa_activee`.
6. **Écarts** : `--nouveau-lien` (lien expiré, mot de passe pas encore choisi), `--reprendre` (lien utilisé par un autre).
7. **À ne pas faire** :
   - lancer `npm run seed` ou `SEED_ON_EMPTY=true` sur la base d'une vraie école ;
   - écrire un compte en SQL ;
   - copier le lien dans un journal ou un ticket.

La liste de contrôle de fin de fichier (hébergement d'origine) reçoit une ligne qui renvoie à cette section.

### 4.6 La recette QUA-13 et les parcours

- **Données de la recette** : un fichier de préparation (`donneesPremierAdmin.mjs`, sur le modèle de `donnees.mjs`) vide la base (`resetDatabase({ neuve: true })`). Il lance la commande en sous-processus avec `--json`, garde le lien **en mémoire** et le passe au parcours. Il ne l'écrit dans aucun fichier ni journal de la CI.
- **Le parcours** ouvre le lien, choisit un mot de passe fictif conforme à la politique, se connecte, puis va sur `/securite`. Il lit le secret affiché en clair, calcule le code avec l'algorithme RFC 6238, qui est celui de `utils/totp.js`, et active la double authentification. Il garde un code de secours, se déconnecte, se reconnecte avec un code, puis arrive sur le tableau.
  - Le serveur des parcours tourne avec `MFA_ADMINS_OBLIGATOIRE=false` (`tests/integration/setupEnv.js:37`). Le parcours active donc la double authentification **lui-même**, ce qui est permis aux administrateurs, sans changer le réglage des autres parcours.
- **QUA-13** reprendra ce parcours comme **étape 1 de son profil « administrateur »**, avec une capture par étape. Les captures montrent des codes de secours fictifs d'une base jetable. Le rapport est hors du dépôt (fiche QUA-13).
- Aucune porte réservée aux tests : la recette passe par la commande et les écrans réels (question 9).

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/premierAdmin.js` | créé | `creerPremierAdmin`, `renouvelerLien`, `reprendre` : contrôles, verrou, transaction, journal. Travaille sur le contexte courant | environ 170 lignes |
| `backend/outils/premier-admin.js` | créé | commande : lecture des options (`node:util` `parseArgs`), appel du service dans le contexte par défaut, sortie texte ou JSON, codes de sortie, fermeture de la connexion par le contexte (R-2) | environ 120 lignes |
| `backend/services/comptes.js` | modifié | `creerLienInvitation(user, transaction, { dureeMs })` : durée en option, défaut de 7 jours inchangé | + 3 lignes |
| `backend/services/journalSecurite.js` | modifié | événements `invitation_renouvelee` et `premier_admin_repris` (le second si la question 6 est acceptée) | + 2 lignes |
| `backend/package.json` | modifié | script `premier-admin` | + 1 ligne |
| `backend/tests/integration/premierAdmin.test.js` | créé | service et parcours serveur complet (§ 8) | environ 220 lignes |
| `backend/tests/integration/premierAdminCommande.test.js` | créé | la commande en sous-processus : sorties, codes, rien sur la sortie d'erreur | environ 110 lignes |
| `frontend/tests/parcours/donneesPremierAdmin.mjs` | créé | base neuve et lien par la commande, pour le parcours | environ 60 lignes |
| `frontend/tests/parcours/premierAdmin.spec.cjs` | créé | parcours du lien jusqu'au tableau, double authentification comprise | environ 120 lignes |
| `DEPLOIEMENT.md` | modifié | section du § 4.5 et ligne de la liste de contrôle | environ 30 lignes |
| `docs/plan/modules/EXP-exploitation.md` (ou `PLA-plateforme.md`, selon la question 1) | modifié | « Ce qui existe » et état | quelques lignes |

**Non touchés** :

- `authController.js`, `mfa.js`, les intergiciels, les routes et les écrans : aucune route ajoutée, et la liste des routes publiques (EP-15) ne change pas ;
- `seed.js` et `server.js` : `SEED_ON_EMPTY` reste réservé au développement ;
- `docs/envois-sortants.md` : le courriel d'invitation y figure déjà (ligne 61).

## 6. Données et migration

- **Aucune migration, aucun numéro à réserver** :
  - tables écrites : `Users`, `PasswordResetToken` et `JournalSecurite`, dans le schéma actuel ;
  - les événements nouveaux tiennent dans `evenement` (`STRING(40)`, liste contrôlée par le code seulement).
- **Base qui a déjà des comptes** : si elle a un administrateur, la commande refuse sans rien écrire. Si elle a des comptes mais aucun administrateur (cas anormal), elle crée l'administrateur. Ce cas est couvert par un test.
- **Développement** : avec `SEED_ON_EMPTY=true`, une base où la commande a créé un administrateur n'est plus vide, et le seed ne s'y lance plus. C'est voulu : la démonstration et une vraie école ne se mélangent pas. Le point est écrit dans `DEPLOIEMENT.md`.

## 7. Sécurité, isolation et exigences produit

**Menaces et parades :**

| Menace | Parade |
|---|---|
| Prise de contrôle d'une base vide exposée | aucune route nouvelle. Une base sans administrateur n'offre aucune entrée par le site : la connexion échoue, et la création de compte exige un administrateur. Il faut la main sur le serveur |
| Fuite du jeton | 32 octets aléatoires ; seule l'empreinte SHA-256 est gardée. Le lien sort au seul terminal (`exec`), et ne passe ni par `docker logs` ni par le journal de sécurité. Nginx le masque à l'ouverture (`requete_masquee`). `Referrer-Policy: strict-origin-when-cross-origin` : le jeton ne part pas vers un autre site. La recette ne l'écrit pas dans la CI. **À vérifier par le chef** : si le Traefik de n8n tient un journal d'accès, il contient l'adresse complète. La procédure le fait contrôler (ou masquer) avant la première école |
| Rejeu | usage unique (mise à jour conditionnelle existante) ; 24 heures (question 3) ; un nouveau lien détruit l'ancien ; le mot de passe choisi ferme toutes les sessions ; la commande refuse dès qu'un administrateur existe |
| Course | `GET_LOCK` nommé par base, et recomptage dans la transaction. Un test lance deux créations ensemble et attend un seul administrateur |
| Lien intercepté avant la personne | durée courte, remise à la personne seule, journal (adresse IP du choix du mot de passe), `--reprendre` (question 6). La double authentification arrive juste après : celui qui intercepte doit agir dans la fenêtre, et il laisse une trace |
| Commande détournée pour ajouter des administrateurs | refus dès qu'un administrateur existe, même désactivé (question 7). `--nouveau-lien` et `--reprendre` ne valent que pour un administrateur qui n'a pas fini sa mise en route |
| Double authentification contournée | `MFA_ADMINS_OBLIGATOIRE` vrai par défaut ; refus en production si elle est éteinte (question 8). L'intergiciel existant bloque tout jusqu'à l'inscription |

**Ce qui n'est pas touché :**

- **Isolation** : aucun canal I-1 à I-16 n'est touché. Le service travaille dans le contexte de l'école (D-03) et le verrou porte le nom de la base. Avec PLA-05, chaque école a son premier administrateur dans sa base (D-01, EP-12).
- **Droits** : aucun rôle ni aucune route ne change.

**Exigences produit :**

- **EP-1** : c'est la première minute de la mise en route chronométrée.
- **EP-9** : rien ne change pour une base existante.
- **EP-13** : aucun envoi nouveau. Le courriel d'invitation est déjà listé, et Have I Been Pwned l'est aussi.
- **EP-15** : aucune route ouverte.

## 7 bis. Ce que disent les études

Public servi d'abord : **le supérieur** (étape 3, « une deuxième école se configure seule »). Rien n'est propre au supérieur : la commande sert toute école (scolaire, formation), sans pays ni vocabulaire d'école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Administration, « Premier compte d'une base neuve », bloquant | étude des parcours par rôle (`docs/recette/parcours-par-role.md`, branche `etude/parcours-par-role`) | **appliquée** | c'est l'objet du plan : la voie « EXP-06 et PLA-05 pour l'amorçage », taille S. L'« entrée depuis l'écran » proposée sans numéro est écartée (voie B, § 4.2), sauf si le chef la retient |
| Question 1 de l'étude, premier accès depuis un téléphone seul | étude des parcours ; décision rouverte du chef (28 nov.) | **hors périmètre** | elle vise l'élève et l'application mobile. L'administrateur passe par le site : téléphone ou ordinateur (§ 7 ter) |
| M4, une route ouverte sans connexion | `14-reprendre-et-depasser.md`, § 3 | **appliquée** | la voie retenue n'ajoute aucune route publique. C'est la raison première d'écarter l'assistant web |
| M7 et R8, mise en route lourde ; mise en route annoncée en heures | id., § 3 et § 2 | **appliquée en partie** | la naissance du compte se fait en une commande et quelques écrans. L'assistant de démarrage reste ADM-04 |
| R19, mise en route incluse | id., § 2 | sans objet ici | question de vente (gelée) ; la commande est lancée par l'équipe Planner |
| M6, données envoyées en cachette | id., § 3 | **appliquée** | aucun envoi nouveau ; `--envoyer` reprend l'invitation déjà listée |
| M17, un pays écrit dans le produit | id., § 3 | **appliquée** | heure dans le fuseau de l'école ; aucun format de téléphone ni domaine imposé |
| M8, mises à jour qui cassent | id., § 3 | **appliquée** | aucune migration ; une base existante n'est pas touchée |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : la fonction ne concerne que le premier administrateur de l'école, aucun élève | — |
| **B. Connexion lente ou coupée** | la commande tourne sur le serveur. Les écrans de la personne sont ceux qui existent déjà (choix du mot de passe, connexion, Sécurité) : aucun poids ajouté. Le premier chargement de l'application web est inchangé et noté dans la PR (EP-19). Sans réseau, rien ne se fait : le compte se crée sur le serveur. Les 24 heures du lien permettent d'attendre le retour du réseau, et `--nouveau-lien` couvre un dépassement. La double authentification par application (TOTP) marche **sans réseau sur le téléphone**, et sans SMS | parcours `premierAdmin.spec.cjs` ; poids relevé dans la PR |
| **C. Ce qu'a l'école (C1, C2)** | sans objet pour la salle de classe. Il faut à l'administrateur un navigateur (ordinateur, ou téléphone seul) et une application d'authentification. Sur un téléphone seul, il ne peut pas scanner son propre écran : il saisit le **secret affiché en clair**. Sans téléphone, une application d'authentification sur ordinateur convient. Les codes de secours s'impriment ou se recopient sur papier. Ces points sont écrits dans la section de `DEPLOIEMENT.md` | `Securite.jsx:165` (secret en clair) ; parcours (code calculé depuis le secret) |

Aucun pays supposé : ni devise, ni fuseau en dur (celui de l'école), ni férié, ni format de téléphone, ni outil de l'État.

## 8. Tests

**Intégration du serveur** (`premierAdmin.test.js`, base de test, `resetDatabase({ neuve: true })`) :

1. **Création sur une base neuve** :
   - un compte `admin`, actif, `must_change_password` vrai, `mfa_active` faux ;
   - une connexion avec n'importe quel mot de passe rend 401 ;
   - un seul `PasswordResetToken` non utilisé, qui expire dans 24 heures (à une minute près) et ne contient pas le jeton en clair ;
   - `compte_cree` avec `origine: 'commande'`, et aucun jeton dans les détails du journal.
2. **Refus** :
   - un administrateur existe (actif, puis désactivé) : rien d'écrit ;
   - adresse absente ou mal formée ;
   - identifiant avec espace ;
   - collision identifiant et adresse ;
   - production sans `FRONTEND_URL` ;
   - production avec `MFA_ADMINS_OBLIGATOIRE=false`.
3. **Course** : deux `creerPremierAdmin` lancés ensemble (`Promise.all`) donnent exactement un administrateur et un refus.
4. **Base avec des comptes et sans administrateur** : création permise. Base avec un administrateur : refus.
5. **Parcours serveur complet** :
   - `POST /api/auth/reset-password` avec le lien rend 200 ;
   - le même lien une seconde fois rend 400 (rejeu) ;
   - un lien de plus de 24 heures (horloge décalée) rend 400 ;
   - avec `MFA_ADMINS_OBLIGATOIRE=true`, après la connexion, `GET /api/users` rend 403 `MFA_SETUP_REQUIRED` ;
   - après inscription et confirmation (code calculé par `utils/totp.js`), `GET /api/users` rend 200 ;
   - le journal contient `compte_cree`, `mot_de_passe_reinitialise`, `connexion_reussie` et `mfa_activee`, dans l'ordre.
6. **`renouvelerLien`** : l'ancien lien ne vaut plus, le nouveau marche, et le journal reçoit `invitation_renouvelee`. Refus si le mot de passe a déjà été choisi, ou si le compte n'est pas administrateur.
7. **`reprendre`** (si la question 6 est acceptée) :
   - sessions fermées, double authentification retirée, ancien mot de passe refusé, nouveau lien utilisable, journal ;
   - refus avec un second administrateur, ou au-delà de 7 jours.
8. **`creerLienInvitation` sans option** : toujours 7 jours. Les tests existants des invitations restent verts.

**Commande** (`premierAdminCommande.test.js`, sous-processus sur la base de test) :

- code 0 et lien sur la sortie standard ; sortie d'erreur vide ;
- `--json` donne un JSON valide avec `lien` et `expire_le` ;
- code 2 quand un administrateur existe ;
- code 1 sur une option manquante, avec un message d'aide ;
- le lien n'apparaît sur la sortie d'erreur dans aucun cas.

**Parcours Playwright** (`premierAdmin.spec.cjs`) : base neuve, puis la commande, puis le lien. Ensuite : choix du mot de passe, connexion, Sécurité (code calculé depuis le secret affiché), codes de secours, déconnexion, connexion avec un code, et enfin le tableau de l'administration. Pas de capture d'écran gardée dans le dépôt.

**Suite complète** du serveur en local, puis les parcours dans la CI de la PR. `node scripts/verifier-neutre.mjs` et le lint (R-2) doivent être verts.

## 9. Étapes de livraison

1. Conception (ce document), relue par le coordinateur, **validée par le chef**. Le coordinateur inscrit l'état dans `suivi.md`.
2. Tests d'intégration du service, d'abord en échec (points 1 à 6 et 8 du § 8).
3. `creerLienInvitation` avec sa durée en option, les événements du journal, puis `services/premierAdmin.js` (création et nouveau lien).
4. `--reprendre` et ses tests, si la question 6 est acceptée.
5. La commande `backend/outils/premier-admin.js`, le script npm et les tests de la commande.
6. Le fichier de préparation et le parcours Playwright.
7. `DEPLOIEMENT.md`, le fichier du module, la fiche de session et les commandes pour le chef. La relecture de sécurité du coordinateur porte sur la PR.
8. Ensuite, hors de cette fonction : PLA-05 appelle le service dans le contexte de l'école neuve, et QUA-13 reprend le parcours comme première étape de son profil « administrateur ».

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Le journal d'accès de Traefik (n8n) garde l'adresse du lien avec son jeton | contrôle écrit dans la procédure, à faire par le chef avant la première école. Le jeton est à usage unique et dure 24 heures : une lecture tardive du journal ne sert à rien |
| Le chef colle le lien dans un canal partagé | consigne affichée par la commande et écrite dans la procédure ; `--reprendre` en cas de doute |
| `FRONTEND_URL` erronée : le lien ne s'ouvre pas | refus si elle est absente en production. Le lien affiché montre l'adresse, que le chef peut corriger avant de le remettre (`--nouveau-lien` après correction) |
| Une prochaine fonction réutilise la commande pour créer d'autres administrateurs | refus codé et testé (questions 7 et 9). Le service n'exporte rien d'autre |
| Le parcours dépend du calcul du code de double authentification | même algorithme que `utils/totp.js`, et un test serveur le vérifie déjà (`mfa.test.js`) |
| Le verrou nommé est spécifique à MySQL (essai PostgreSQL ouvert, #194) | il est isolé dans le service. L'équivalent PostgreSQL est `pg_advisory_xact_lock`, à reprendre si le moteur change |

**Retour arrière** : annuler la PR. Il n'y a ni migration ni route : aucune base ne change de schéma. Un administrateur déjà créé par la commande reste un compte ordinaire. Il se désactive depuis la page Utilisateurs (D-18, désactiver plutôt que supprimer).

## 11. Hors périmètre

- Le registre des écoles et `creer-ecole <code>` : PLA-05, qui appellera ce service.
- L'assistant de démarrage de l'école (identité, année, campus, import) : ADM-02 à ADM-04.
- Un assistant web de première installation, ou une console de l'équipe : PLA-08, s'il est retenu un jour (§ 4.2).
- Le secours « tous les administrateurs sont désactivés », et la reprise d'un compte au-delà de la mise en route : une fonction à part si le besoin se présente (question 7).
- Le premier accès et la récupération du mot de passe depuis l'application mobile : décision rouverte du 28 nov., avec son plan de produit.
- Le texte du lien d'invitation expiré (question 10).
- Les noms techniques `hestim` (chemins, conteneurs) : EXP-07.
