#!/bin/sh
# Génère .env.docker à la racine du déploiement : tous les secrets sont tirés au hasard ici,
# ne transitent jamais ailleurs, et le fichier n'est lisible que par root.
# Ne remplace jamais un fichier existant (les bases sont chiffrées avec ces valeurs).
# Usage : sh deploy/vps/generer-env.sh planner.finadmintech.fr fichiers.finadmintech.fr quiz.finadmintech.fr <fuseau>
# <fuseau> : celui de l'école, nom de la base des fuseaux (Africa/Casablanca, Africa/Kinshasa…). Sans lui,
# le serveur de Planner refuse de démarrer (M-10) : il n'y a pas de fuseau par défaut.
set -eu
SITE="$1"; FICHIERS="$2"; QUIZ="$3"; FUSEAU="${4:-}"
[ -n "$FUSEAU" ] || { echo "Donnez le fuseau de l'école en quatrième argument (par exemple Africa/Casablanca)." >&2; exit 1; }
DOSSIER="$(cd "$(dirname "$0")/../.." && pwd)"
CIBLE="$DOSSIER/.env.docker"
[ -e "$CIBLE" ] && { echo "$CIBLE existe déjà : rien n'est modifié." >&2; exit 1; }

umask 077
if ! mkdir -p "$DOSSIER/secrets/google" || ! chmod 700 "$DOSSIER/secrets"; then
    echo "Impossible de préparer $DOSSIER/secrets/google. Relancez ce script avec sudo." >&2
    exit 1
fi

hex() { openssl rand -hex "${1:-32}"; }
CLE_DOCUMENTS="$(hex 32)"
# Clé RSA des jetons (PKCS#8), sur une ligne avec des \n littéraux comme l'attend le backend
JWT_KEY="$(openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 2>/dev/null | awk 'BEGIN{ORS="\\n"} {print}')"

set -C
cat > "$CIBLE" <<EOF
# Généré le $(date -u +%Y-%m-%dT%H:%MZ) par deploy/vps/generer-env.sh — secrets, ne pas copier ailleurs
DB_NAME=hestim_planner
DB_USER=hestim
DB_PASSWORD=$(hex 24)
DB_ROOT_PASSWORD=$(hex 24)
JWT_PRIVATE_KEY="$JWT_KEY"
DOCUMENTS_CLE_HMAC=v1:$CLE_DOCUMENTS
CSRF_SECRET=$(hex)
INTEGRATION_TOKEN=$(hex)
SOLVER_TOKEN=$(hex)
SITE_ADDRESS=$SITE
FICHIERS_ADDRESS=$FICHIERS
QUIZ_ADDRESS=$QUIZ
APP_TIMEZONE=$FUSEAU
STUDYLIB_APP_KEY=base64:$(openssl rand -base64 32)
STUDYLIB_DB_PASSWORD=$(hex 24)
REDIS_PASSWORD=$(hex 24)
MINIO_ROOT_USER=hestim$(hex 4)
MINIO_ROOT_PASSWORD=$(hex 24)
MEILI_MASTER_KEY=$(hex)
GOOGLE_DRIVE_KEY_DIR=$DOSSIER/secrets/google
QUIZ_SECRET_KEY=$(hex)
QUIZ_DB_PASSWORD=$(hex 24)
CLASSQUIZ_OIDC_CLIENT_SECRET=$(hex)
QUIZ_WEBHOOK_SECRET=$(hex)
OIDC_COOKIE_KEYS=$(hex)
SUPERVISION_TOKEN=$(hex)
VITE_API_URL=/api
EOF
echo "$CIBLE créé (lisible par root seulement)."
