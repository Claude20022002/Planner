# Première mise en ligne de Planner sur le Debian (pilote iplanner.fr + essai MOB-01)

Runbook préparé par le coordinateur le 17 déc. 2026, à la demande du chef, mis à jour avec ses choix (18 déc.) : **domaine `iplanner.fr`**, **base vide + premier administrateur**, **pile Planner seule** (sans StudyLib ni ClassQuiz). **Le chef lance toutes les commandes** (serveur). Le coordinateur ne se connecte pas et ne pousse rien.

But : faire tourner la pile Planner sur `debian@51.81.84.192` sous `iplanner.fr`, pour **voir la version prof de l'app** et faire **l'essai MOB-01 sur l'Android du chef**, le téléphone se connectant au serveur par HTTPS depuis Internet.

> **Base vide = écrans vides.** Avec le choix « base vide + premier admin » (et non la démo), l'app se connecte mais le Tableau et la Semaine n'affichent rien tant que l'école n'est pas configurée. Pour voir la version prof avec du contenu, il faut, après l'étape 5 : créer un campus et des salles, un enseignant, une filière/un groupe, puis **générer et publier un emploi du temps**. Sinon, choisir plutôt la démo (`npm run seed`) sur cette base.

C'est l'étape **EXP-02b** (le premier `up`), jamais faite : EXP-02a n'a préparé que les fichiers. Référence canonique : [DEPLOIEMENT.md](../../DEPLOIEMENT.md), § « Nouveau serveur Debian, à côté de n8n ».

## Décisions du chef (prises le 18 déc.)

1. **Domaine `iplanner.fr`** = l'adresse de Planner elle-même (racine, pas un sous-domaine). La configuration attend trois noms, mais en pile Planner seule **seul `iplanner.fr` doit résoudre maintenant** (site + API) → un enregistrement **A** `iplanner.fr` vers `51.81.84.192`. `fichiers.iplanner.fr` et `quiz.iplanner.fr` sont écrits dans `.env.docker` par la configuration mais leurs services ne tournent pas ici : leurs A ne sont nécessaires qu'au jour où StudyLib et ClassQuiz seront ajoutés. Traefik (de n8n) termine le HTTPS. `iplanner.fr` va aussi avec le lien profond `iplanner://` de l'app.
2. **Base vide + premier administrateur** (vrai pilote, pas la démo). Voir l'encadré ci-dessus : écrans vides tant que l'école n'est pas configurée.
3. **Pile Planner seule** : MySQL, backend, solveur, site, Caddy. StudyLib et ClassQuiz ne sont pas démarrés (la tuile Bibliothèque et les jeux répondront indisponibles).
4. **Fuseau** : `APP_TIMEZONE=Africa/Casablanca` (choix du chef, 18 déc. — Maroc). Obligatoire ; sans lui le serveur refuse de démarrer.

## Garde-fous n8n (DEPLOIEMENT.md)

- Ne pas réinstaller ni mettre à jour Docker (n8n redémarrerait). Ne pas éditer le compose de n8n, ne pas toucher ses conteneurs.
- Planner se lance **toujours** avec les deux fichiers : `-f docker-compose.yml -f deploy/vps/docker-compose.vps.yml`. Le fichier de base seul publierait 80 et 443 et entrerait en conflit avec Traefik.
- La surcharge retire les ports publics de Caddy, pose les labels Traefik, et rejoint le réseau externe `n8n_default`.

## Étapes (toutes par le chef, en SSH `ssh debian@51.81.84.192`, scripts `deploy/vps/` avec `sudo`)

### 1. Le code sur le serveur
Dans `/opt/hestim` (ou le dossier retenu), cloner/mettre à jour le dépôt Planner sur le commit de `main` dont le job « Publier » de la CI est vert (ici `bf700917`). StudyLib et ClassQuiz : seulement si la Bibliothèque et les jeux sont voulus dans la démo ; sinon la pile Planner (site + app + API) suffit à l'essai.

### 2. Écrire `.env.docker`
```sh
sh deploy/vps/generer-env.sh iplanner.fr fichiers.iplanner.fr quiz.iplanner.fr Africa/Casablanca
```
Le script crée `.env.docker` (secrets aléatoires, fuseau, trois hôtes). Il refuse d'écraser un fichier existant. Vérifier ensuite `FRONTEND_URL=https://iplanner.fr` (base du lien du premier admin) ; l'ajouter si le script ne l'a pas posé.

### 3. Contrôle à blanc (ne démarre rien)
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml config
docker network inspect n8n_default
docker ps --format '{{.Names}} {{.CreatedAt}}' | grep -i n8n   # photo AVANT
```
Dans la sortie `config`, le bloc Caddy **ne doit montrer ni port 80 ni port 443** sur l'hôte.

### 4. Le premier `up` (EXP-02b), pile Planner seule
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
  up -d mysql backend solver frontend caddy
```
Nommer les services évite de démarrer StudyLib, ClassQuiz, Redis, MinIO et Meilisearch. Les images du backend et du site se tirent (Docker Hub `claude20022002/*`) ; le solveur et Caddy se construisent. Puis :
```sh
docker ps --format '{{.Names}} {{.CreatedAt}}' | grep -i n8n   # photo APRÈS : n8n inchangé
docker logs hestim_backend 2>&1 | grep "fuseau de l'école"
curl -sSI https://iplanner.fr/ | head
```

### 5. Créer le premier administrateur (base vide)
Une fois le serveur démarré (base migrée). Depuis le dossier du déploiement :
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
  exec -T backend npm run --silent premier-admin -- --email prenom.nom@exemple.org --prenom Prénom --nom Nom
```
La sortie donne un **lien à usage unique (24 h)** pour choisir le mot de passe, puis la double authentification. Le lien ne s'écrit que dans ce terminal. Détail et écarts : [DEPLOIEMENT.md](../../DEPLOIEMENT.md), § « Premier administrateur ». Avant : `MFA_ADMINS_OBLIGATOIRE` ≠ `false`, et vérifier qu'aucun journal d'accès de Traefik ne garde le lien (`token=`).

### 6. Configurer l'école, pour voir la version prof
Via le site `https://iplanner.fr`, en administrateur : un **campus** et des **salles**, un **enseignant** (compte), une **filière/un groupe**, puis **générer et publier un emploi du temps**. Sans cela, les écrans prof restent vides (encadré en tête).

### 7. Pointer l'application mobile
- Au premier lancement, l'app demande l'adresse de l'école → saisir `https://iplanner.fr` (l'adresse par défaut d'un build se fixe dans `mobile/eas.json`).
- Essai rapide par l'émulateur du PC, sans build : `EXPO_PUBLIC_API_URL=https://iplanner.fr npx expo start` dans `mobile/`.
- **Version prof** : elle est dans MOB-02 (PR #544, base `feat/mob-ab-c`), pas encore fusionnée. Pour la voir, construire l'APK depuis `feat/mob-02-ecrans` (ou fusionner #544 d'abord) ; sinon l'APK actuel est la version étudiante.

## Vérifier, puis l'essai MOB-01
- Site joignable en HTTPS, connexion de l'administrateur, école configurée, un emploi du temps publié.
- Sur l'Android du chef : installer l'APK (MOB-03), ouvrir trois fois à froid, se connecter en enseignant, parcourir Accueil / Semaine / Appel. **Ne jamais filmer la frappe du mot de passe.**

## Retour arrière
- Arrêter sans toucher n8n :
```sh
docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml down
```
(garder les volumes ; `down -v` effacerait la base de démo). Vérifier que n8n est intact.
- Mises à jour ultérieures : `bash deploy/vps/deployer.sh --essai <commit>` puis `… <commit>` ; retour `… --retour` (voir DEPLOIEMENT.md, § ME-0b).

## Reste au chef
- Créer l'enregistrement A `iplanner.fr` → `51.81.84.192` (les sous-domaines `fichiers.`/`quiz.` plus tard, avec StudyLib et ClassQuiz).
- Choisir la source des images : `up -d` (images `:latest` de Docker Hub, décrit ici pour EXP-02b) ou `deployer.sh <commit>` (images ghcr au commit de `main`, § ME-0b de DEPLOIEMENT.md).
- Décider plus tard de l'ajout de StudyLib et ClassQuiz (ils demandent Redis, MinIO, Meilisearch et leurs images).
