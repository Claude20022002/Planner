#!/usr/bin/env bash
# Rôle : remettre la démonstration dans son état de départ (MOB-14). Chaque nuit à 4 h, et à la demande.
# Lit reference/base.sql.gz et reference/fichiers.tar.gz, préparés sur le PC.
# Ne touche qu'aux conteneurs demo_ et à la base planner_mob_demo.
# Usage : bash remise-a-zero.sh
set -Eeuo pipefail
ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ICI"
BASE=reference/base.sql.gz
FICHIERS=reference/fichiers.tar.gz

# Les deux références sont contrôlées avant d'effacer quoi que ce soit
gzip -t "$BASE"
gzip -t "$FICHIERS"
gunzip -c "$BASE" | tail -n 1 | grep -q "Dump completed" || { echo "$BASE est incomplet : rien n'est modifié." >&2; exit 1; }
[ "$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' demo_base)" = planner-demo ] || { echo "demo_base n'appartient pas à planner-demo : rien n'est modifié." >&2; exit 1; }

# En cas d'échec, le serveur reste arrêté : un état à moitié chargé ne doit pas s'ouvrir
trap 'echo "Échec : demo_serveur reste arrêté. Corriger, puis relancer ce script." >&2' ERR

docker compose stop demo-serveur
docker compose exec -T demo-base sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -e "DROP DATABASE IF EXISTS planner_mob_demo; CREATE DATABASE planner_mob_demo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"'
gunzip -c "$BASE" | docker compose exec -T demo-base sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot planner_mob_demo'

docker compose stop demo-fichiers
# L'image du stockage n'a pas tar : celle de Caddy, déjà là, l'a
docker run --rm -i --network none -v planner-demo_demo_fichiers:/data caddy:2-alpine sh -c 'rm -rf /data/planner && tar xzf - -C /data' < "$FICHIERS"
docker compose up -d demo-fichiers demo-serveur

pret=non
for _ in $(seq 1 60); do
    if [ "$(docker inspect -f '{{.State.Health.Status}}' demo_serveur)" = healthy ]; then
        pret=oui
        break
    fi
    sleep 3
done
trap - ERR
[ "$pret" = oui ] || { echo "demo_serveur ne répond pas : docker logs --tail 50 demo_serveur" >&2; exit 1; }

# Un conteneur neuf efface le cache d'Expo et tout fichier ajouté dans la journée
if docker container inspect demo_expo >/dev/null 2>&1; then
    docker compose up -d --no-build --force-recreate demo-expo
    # Le premier assemblage du code prend deux minutes : fait ici, pas par le premier testeur
    docker exec -i demo_expo node --input-type=module - < prechauffer-expo.mjs || echo "Expo n'a pas assemblé le code : docker logs --tail 50 demo_expo" >&2
fi
echo "Démonstration remise à zéro le $(date '+%F à %H:%M')."
