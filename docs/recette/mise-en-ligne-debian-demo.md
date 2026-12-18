# Première mise en ligne de Planner sur le Debian (pilote iplanner.fr + essai MOB-01)

Runbook préparé par le coordinateur le 17 déc. 2026, à la demande du chef, mis à jour avec ses choix (18 déc.) : **domaine `iplanner.fr`**, **base vide + premier administrateur**, **pile Planner seule** (sans StudyLib ni ClassQuiz). **Le chef lance toutes les commandes** (serveur). Le coordinateur ne se connecte pas et ne pousse rien.

Ce parcours permet de voir la version prof de l'app et de faire l'essai MOB-01 sur l'Android du chef, connecté à `iplanner.fr` par HTTPS.

> **Base vide = écrans vides.** Avec le choix « base vide + premier admin » (et non la démo), l'app se connecte mais le Tableau et la Semaine n'affichent rien tant que l'école n'est pas configurée. Pour voir la version prof avec du contenu, il faut, après l'étape 5 : créer un campus et des salles, un enseignant, une filière/un groupe, puis **générer et publier un emploi du temps**. Sinon, choisir plutôt la démo (`npm run seed`) sur cette base.

Cette procédure reprend le premier démarrage EXP-02b du 18 décembre avec les correctifs EXP-02c. La section « Nouveau serveur Debian, à côté de n8n » décrit les mêmes commandes de démarrage. [DEPLOIEMENT.md](../../DEPLOIEMENT.md)

## Décisions du chef (prises le 18 déc.)

1. **Domaine `iplanner.fr`** pour le site et l'API. L'enregistrement **A** pointe vers l'adresse IPv4 du Debian. Traefik termine le HTTPS. Il demande aussi des certificats pour `fichiers.iplanner.fr` et `quiz.iplanner.fr`. Sans DNS pour ces deux hôtes, Let's Encrypt refuse leurs certificats. `iplanner.fr` et n8n continuent de fonctionner. Ajouter les enregistrements de ces sous-domaines lors de la mise en service de leurs modules. `iplanner.fr` va aussi avec le lien profond `iplanner://` de l'app.
2. **Base vide + premier administrateur** (vrai pilote, pas la démo). Voir l'encadré ci-dessus : écrans vides tant que l'école n'est pas configurée.
3. **Pile Planner seule** : MySQL, backend, solveur, site, Caddy. StudyLib et ClassQuiz ne sont pas démarrés (la tuile Bibliothèque et les jeux répondront indisponibles).
4. **Fuseau** : `APP_TIMEZONE=Africa/Casablanca` (choix du chef, 18 déc. — Maroc). Obligatoire ; sans lui le serveur refuse de démarrer.

## Garde-fous n8n (DEPLOIEMENT.md)

- Ne pas réinstaller ni mettre à jour Docker (n8n redémarrerait). Ne pas éditer le compose de n8n, ne pas toucher ses conteneurs.
- Planner se lance **toujours** avec les deux fichiers : `-f docker-compose.yml -f deploy/vps/docker-compose.vps.yml`. Le fichier de base seul publierait 80 et 443 et entrerait en conflit avec Traefik.
- La surcharge retire les ports publics de Caddy, pose les labels Traefik, et rejoint le réseau externe `n8n_default`.

## Connexion depuis le poste du chef

Remplacer `ADRESSE_DU_VPS` par l'adresse du Debian et lancer la connexion seule depuis PowerShell.

```powershell
ssh debian@ADRESSE_DU_VPS
```

## Étapes sur Debian

Exécuter les commandes suivantes **une fois connecté en SSH**, depuis le dossier du déploiement Planner.

### 1. Le code sur le serveur
Dans `/opt/hestim` (ou le dossier retenu), cloner le dépôt Planner ou le mettre à jour sur le commit de `main` qui contient EXP-02c et dont le job de publication GHCR est vert.

### 2. Écrire `.env.docker`
```sh
sudo sh deploy/vps/generer-env.sh iplanner.fr fichiers.iplanner.fr quiz.iplanner.fr Africa/Casablanca
```
Sur un nouvel environnement, le script prépare `secrets/google` et crée `.env.docker` avec les secrets aléatoires, dont `DOCUMENTS_CLE_HMAC`, le fuseau et les trois hôtes. Il refuse d'écraser un fichier existant. Compose déduit `FRONTEND_URL` de `SITE_ADDRESS` pour le lien du premier administrateur.

### 3. Contrôle à blanc (ne démarre rien)
```sh
sudo docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml config --quiet
sudo docker network inspect n8n_default
sudo docker ps -q --filter name=n8n | xargs -r sudo docker inspect --format '{{.Id}} {{.State.StartedAt}}'
```
Conserver le relevé des conteneurs n8n pour la comparaison après le démarrage. La surcharge Compose retire les ports publics de Caddy.

### 4. Le premier `up` (EXP-02b), pile Planner seule
```sh
commit=$(git rev-parse HEAD | cut -c1-7)
sudo bash deploy/vps/deployer.sh --essai "$commit" &&
sudo docker pull mysql:8.4.13 &&
sudo docker pull caddy:2-alpine &&
(
  for service in backend frontend solver; do
    sudo docker tag "ghcr.io/claude20022002/hestim-$service:$commit" "claude20022002/hestim-$service:latest" || exit 1
  done
  sudo docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
    up -d --pull never mysql backend solver frontend caddy
)
```
`--essai` vérifie les quatre images GHCR du commit. Utiliser exactement les 7 premiers caractères, même si `git log --oneline` en affiche 8. Les cinq services nommés suffisent au pilote. Après leur démarrage, comparer le relevé n8n au précédent et vérifier le site. La racine répond 200 et `/biblio/` répond 502 tant que StudyLib est absent.
```sh
sudo docker ps -q --filter name=n8n | xargs -r sudo docker inspect --format '{{.Id}} {{.State.StartedAt}}'
sudo docker logs hestim_backend 2>&1 | grep "fuseau de l'école"
curl -sS -o /dev/null -w '%{http_code}\n' https://iplanner.fr/
curl -sS -o /dev/null -w '%{http_code}\n' https://iplanner.fr/biblio/
```

### 5. Créer le premier administrateur (base vide)
Une fois le serveur démarré (base migrée). Depuis le dossier du déploiement :
```sh
sudo docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml \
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
sudo docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml down
```
(garder les volumes ; `down -v` effacerait la base de démo). Vérifier que n8n est intact.
- Pour les mises à jour ultérieures, exécuter `sudo bash deploy/vps/deployer.sh --essai <commit>` puis `sudo bash deploy/vps/deployer.sh <commit>`. Le retour utilise `sudo bash deploy/vps/deployer.sh --retour`. [DEPLOIEMENT.md, § ME-0b](../../DEPLOIEMENT.md)

## Reste au chef
- Sur une nouvelle installation, vérifier l'enregistrement A de `iplanner.fr` vers l'IPv4 du Debian.
- Décider plus tard de l'ajout de StudyLib et ClassQuiz (ils demandent Redis, MinIO, Meilisearch et leurs images).
