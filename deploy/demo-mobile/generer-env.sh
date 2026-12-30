#!/bin/sh
# Rôle : créer le fichier .env de la démonstration, avec des secrets tirés au hasard sur le serveur.
# Il ne remplace jamais un fichier existant.
# Usage : sh generer-env.sh <commit> <adresse appli> <adresse fichiers> <adresse expo> <fuseau>
set -eu
[ $# -eq 5 ] || { echo "usage : generer-env.sh <commit> <adresse appli> <adresse fichiers> <adresse expo> <fuseau>" >&2; exit 2; }
CIBLE="$(cd "$(dirname "$0")" && pwd)/.env"
[ -e "$CIBLE" ] && { echo "$CIBLE existe déjà : rien n'est modifié." >&2; exit 1; }
umask 077
hex() { openssl rand -hex "${1:-32}"; }
JWT="$(openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 2>/dev/null | awk 'BEGIN{ORS="\\n"} {print}')"
set -C
cat > "$CIBLE" <<FIN
VERSION=$1
APPLI_ADDRESS=$2
FICHIERS_ADDRESS=$3
EXPO_ADDRESS=$4
APP_TIMEZONE=$5
DB_ROOT_PASSWORD=$(hex 24)
DB_PASSWORD=$(hex 24)
JWT_PRIVATE_KEY="$JWT"
DOCUMENTS_CLE_HMAC=v1:$(hex)
CSRF_SECRET=$(hex)
INTEGRATION_TOKEN=$(hex)
SOLVER_TOKEN=$(hex)
MINIO_ROOT_USER=demo$(hex 4)
MINIO_ROOT_PASSWORD=$(hex 24)
S3_CLE_ACCES=planner$(hex 6)
S3_CLE_SECRETE=$(hex 20)
FIN
echo "$CIBLE créé. Ajouter EXPO_TOKEN à la main, pour les iPhone."
