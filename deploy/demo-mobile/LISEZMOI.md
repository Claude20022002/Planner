# Installation de démonstration de l'application mobile (MOB-14)

Une copie de Planner à part de la production, avec des données fictives, pour des testeurs à distance. Conception : [mob-14-demo-testeurs.md](../../docs/conception/application/mob-14-demo-testeurs.md).

Seul le chef lance les commandes du serveur. Rien ne s'ouvre sans son accord.

## 1. Préparer sur le PC

La base s'appelle `planner_mob_demo`. Elle est remplie par `backend/demo/demoComplete.js`, `annoncesDemo.js` et `stagesDemo.js`, depuis des fichiers gardés hors du dépôt.

1. Fermer les autres comptes, depuis `backend/`, avec `DB_NAME=planner_mob_demo` :

   ```bash
   node ../deploy/demo-mobile/fermer-comptes.mjs <adresse étudiant> <adresse enseignant>
   ```

   Les deux mots de passe s'affichent une fois. `MDP_ETUDIANT` et `MDP_ENSEIGNANT` permettent d'en choisir de simples : deux mots, sans nom d'école, sans rôle et sans année, jamais utilisés ailleurs. Les garder hors du dépôt.
2. Exporter la base dans `reference/base.sql.gz` et le dossier du seau dans `reference/fichiers.tar.gz`.

## 2. Installer sur le serveur

1. Créer trois sous-domaines vers le serveur : l'application, les fichiers, Expo.
2. Relever les conteneurs en marche, pour comparer à la fin :

   ```bash
   docker ps --format '{{.Names}} {{.Status}}' | sort > /root/avant-demo.txt
   ```

3. Poser le code du commit choisi dans `/opt/planner-demo`, puis copier `reference/` dans `deploy/demo-mobile/`.
4. Créer les secrets, depuis `/opt/planner-demo/deploy/demo-mobile` :

   ```bash
   sh generer-env.sh <commit> <adresse appli> <adresse fichiers> <adresse expo> <fuseau>
   ```

   Ajouter ensuite la ligne `EXPO_TOKEN=…` du compte Expo de test. Ce compte ne sert qu'à ce test.
5. Démarrer sans ouvrir au public et charger les données :

   ```bash
   docker compose up -d demo-base demo-fichiers demo-serveur demo-fichiers-init
   docker wait demo_fichiers_init && docker logs demo_fichiers_init   # attendre 0 et « seau prêt »
   bash remise-a-zero.sh
   docker compose build demo-expo
   docker compose up -d demo-expo
   ```

   Construire à une heure creuse : cette étape n'est pas bornée en processeur. Poser ensuite les deux tâches du § 4, puis ouvrir :

   ```bash
   docker compose up -d demo-caddy
   ```

## 3. Vérifier

| Contrôle | Attendu |
|---|---|
| `https://<adresse appli>/api/etablissement` | 200 et le nom de l'école |
| `https://<adresse appli>/` | « Le site est fermé pendant ce test » |
| `curl -X POST https://<adresse appli>/api/auth/change-password` | 403 |
| `curl -X PUT https://<adresse appli>/api/users/1` | 403 |
| `curl https://<adresse appli>/api/auth/sessions` | 403 |
| `curl -X PUT https://<adresse fichiers>/planner/essai` | 405 |
| `curl -X POST https://<adresse expo>/_expo/touch` | 405 |
| `SHOW VARIABLES LIKE 'log_bin'` dans `demo_base` | `OFF` |
| `bash garde-disque.sh 9999` | `demo_caddy` s'arrête, le reste continue ; rouvrir ensuite |
| connexion d'un autre compte avec le mot de passe public du jeu fictif | refusée |
| `docker ps`, comparé à `/root/avant-demo.txt` | seuls les conteneurs `demo_` s'ajoutent |

## 4. Remise à zéro et garde du disque

```bash
cat > /etc/cron.d/planner-demo <<'FIN'
0 4 * * * root bash /opt/planner-demo/deploy/demo-mobile/remise-a-zero.sh >> /var/log/planner-demo.log 2>&1
* * * * * root bash /opt/planner-demo/deploy/demo-mobile/garde-disque.sh >> /var/log/planner-demo.log 2>&1
FIN
```

- **Remise à zéro** : chaque nuit à 4 h, ou à la demande par `bash remise-a-zero.sh`. Les testeurs doivent ensuite se reconnecter.
- **Garde du disque** : sous 20 Go libres, elle arrête `demo_caddy` et l'écrit dans `/var/log/planner-demo.log`. Le disque est partagé avec la production. Pour rouvrir, chercher d'abord ce qui l'a rempli, puis `docker compose up -d demo-caddy`.

## 5. Fermer et retirer

Fermer tout de suite, sans rien effacer :

```bash
docker compose stop demo-caddy
```

Tout retirer, à la date choisie. Les données de la démonstration sont effacées :

```bash
rm /etc/cron.d/planner-demo
docker compose down --volumes
```

`down` ne touche que le projet `planner-demo`. Retirer ensuite les trois sous-domaines, `/opt/planner-demo`, et révoquer le jeton Expo.
