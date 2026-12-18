# Première mise en ligne de Planner sur le Debian (démo + essai MOB-01)

Runbook préparé par le coordinateur le 17 déc. 2026, à la demande du chef. **Le chef lance toutes les commandes** (serveur). Le coordinateur ne se connecte pas et ne pousse rien.

But : faire tourner la pile Planner sur `debian@51.81.84.192` avec les **données de démonstration** (école fictive, Campus Nova), pour **voir la version prof de l'app** et faire **l'essai MOB-01 sur l'Android du chef**, le téléphone se connectant au serveur par HTTPS depuis Internet.

C'est l'étape **EXP-02b** (le premier `up`), jamais faite : EXP-02a n'a préparé que les fichiers. Référence canonique : [DEPLOIEMENT.md](../../DEPLOIEMENT.md), § « Nouveau serveur Debian, à côté de n8n ».

## Trois décisions du chef, avant tout

1. **Noms de domaine et DNS.** La pile attend trois hôtes qui pointent vers `51.81.84.192` (enregistrements A), par exemple `planner.finadmintech.fr`, `fichiers.finadmintech.fr`, `quiz.finadmintech.fr`. Traefik (de n8n) termine le HTTPS automatiquement. **Sans DNS, le téléphone ne peut pas se connecter en HTTPS**, et l'app refuse `http://` hors build de développement. → confirmer les trois noms et créer les A avant de commencer.
2. **Démo ou base réelle.** Pour voir l'app et l'essai MOB-01 : **la démo** (comptes à mot de passe connu, école fictive). Elle ne s'active jamais sur une vraie base. L'autre voie (base vide + `premier-admin`) est pour un vrai pilote, pas pour cet essai.
3. **Fuseau de l'école.** `APP_TIMEZONE`, obligatoire (ex. `Africa/Casablanca`). Sans lui le serveur refuse de démarrer.

## Garde-fous n8n (DEPLOIEMENT.md)

- Ne pas réinstaller ni mettre à jour Docker (n8n redémarrerait). Ne pas éditer le compose de n8n, ne pas toucher ses conteneurs.
- Planner se lance **toujours** avec les deux fichiers : `-f docker-compose.yml -f deploy/vps/docker-compose.vps.yml`. Le fichier de base seul publierait 80 et 443 et entrerait en conflit avec Traefik.
- La surcharge retire les ports publics de Caddy, pose les labels Traefik, et rejoint le réseau externe `n8n_default`.

## Étapes (toutes par le chef, en SSH `ssh debian@51.81.84.192`, scripts `deploy/vps/` avec `sudo`)

### 1. Le code sur le serveur
Dans `/opt/hestim` (ou le dossier retenu), cloner/mettre à jour le dépôt Planner sur le commit de `main` dont le job « Publier » de la CI est vert (ici `bf700917`). StudyLib et ClassQuiz : seulement si la Bibliothèque et les jeux sont voulus dans la démo ; sinon la pile Planner (site + app + API) suffit à l'essai.

### 2. Écrire `.env.docker`
```sh
sh deploy/vps/generer-env.sh planner.finadmintech.fr fichiers.finadmintech.fr quiz.finadmintech.fr Africa/Casablanca
```
Le script crée `.env.docker` (secrets aléatoires, fuseau, trois hôtes). Il refuse d'écraser un fichier existant.

### 3. Contrôle à blanc (ne démarre rien)
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml config
docker network inspect n8n_default
docker ps --format '{{.Names}} {{.CreatedAt}}' | grep -i n8n   # photo AVANT
```
Dans la sortie `config`, le bloc Caddy **ne doit montrer ni port 80 ni port 443** sur l'hôte.

### 4. Le premier `up` (EXP-02b)
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml up -d
```
Les images du backend, du site, de StudyLib et de ClassQuiz se tirent (Docker Hub `claude20022002/*`) ; le solveur et Caddy se construisent. Puis :
```sh
docker ps --format '{{.Names}} {{.CreatedAt}}' | grep -i n8n   # photo APRÈS : n8n inchangé
docker logs hestim_backend 2>&1 | grep "fuseau de l'école"
curl -sSI https://planner.finadmintech.fr/ | head
```

### 5. Amorcer la démonstration (NODE_ENV=production : le seed ne part pas tout seul)
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
  exec -T backend npm run seed
```
Mots de passe de démonstration : `deploy/vps/renouveler-demo.sh` (voir son en-tête) ; la liste des comptes et de leurs mots de passe est donnée par `deploy/vps/mots-de-passe-demo.mjs`. L'identité « Campus Nova » est celle du jeu de démonstration.

### 6. Pointer l'application mobile
- Build de production : l'adresse par défaut est dans `mobile/eas.json` (`EXPO_PUBLIC_API_URL`) ; sinon l'app demande l'adresse de l'école au premier lancement → saisir `https://planner.finadmintech.fr`.
- Pour un essai rapide par l'émulateur du PC, sans build : `EXPO_PUBLIC_API_URL=https://planner.finadmintech.fr npx expo start` dans `mobile/`.
- **Version prof** : se connecter avec un compte enseignant de la démo (MOB-02, PR #544, base `feat/mob-ab-c`) — à fusionner avant si on la veut dans le build.

## Vérifier, puis l'essai MOB-01
- Site joignable en HTTPS, connexion d'un compte de démo, Tableau et Semaine qui chargent.
- Sur l'Android du chef : installer l'APK de démonstration (MOB-03), ouvrir trois fois à froid, se connecter en enseignant, parcourir Accueil / Semaine / Appel. **Ne jamais filmer la frappe du mot de passe.**

## Retour arrière
- Arrêter sans toucher n8n :
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml down
```
(garder les volumes ; `down -v` effacerait la base de démo). Vérifier que n8n est intact.
- Mises à jour ultérieures : `bash deploy/vps/deployer.sh --essai <commit>` puis `… <commit>` ; retour `… --retour` (voir DEPLOIEMENT.md, § ME-0b).

## À confirmer par le chef / points non tranchés par le coordinateur
- Les trois noms de domaine et leurs A (étape 1 des décisions).
- StudyLib + ClassQuiz dans la démo, ou pile Planner seule.
- Déployer par `up -d` (images `:latest` de Docker Hub) ou par `deployer.sh <commit>` (images ghcr au commit) : la doc décrit `up -d` pour EXP-02b ; au chef de choisir la source d'images.
