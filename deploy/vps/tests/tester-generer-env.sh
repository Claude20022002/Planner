#!/bin/sh
# Vérifie le générateur dans une copie temporaire, sans afficher les secrets produits.
set -eu

script="$(dirname "$0")/../generer-env.sh"
temporaire="$(mktemp -d)"
trap 'rm -rf -- "$temporaire"' EXIT

preparer() {
    dossier="$temporaire/$1"
    mkdir -p "$dossier/deploy/vps"
    cp "$script" "$dossier/deploy/vps/generer-env.sh"
}

generer() {
    sh "$dossier/deploy/vps/generer-env.sh" planner.test fichiers.test quiz.test Africa/Casablanca
}

preparer neuf
generer > /dev/null
grep -Eq '^DOCUMENTS_CLE_HMAC=v1:[0-9a-f]{64}$' "$dossier/.env.docker"
[ -d "$dossier/secrets/google" ]
grep -Fxq "GOOGLE_DRIVE_KEY_DIR=$dossier/secrets/google" "$dossier/.env.docker"
echo 'OK : clé HMAC et dossier Google générés'

preparer bloque
touch "$dossier/secrets"
if generer > "$dossier/sortie" 2>&1; then
    echo 'Échec : génération acceptée alors que secrets/google est impossible à créer.' >&2
    exit 1
fi
[ ! -e "$dossier/.env.docker" ]
grep -q 'sudo' "$dossier/sortie"
echo 'OK : dossier bloqué, conseil sudo et aucun fichier écrit'

preparer existant
printf '%s\n' 'FICHIER=existant' > "$dossier/.env.docker"
if generer > "$dossier/sortie" 2>&1; then
    echo 'Échec : génération acceptée alors que le fichier existe déjà.' >&2
    exit 1
fi
[ "$(cat "$dossier/.env.docker")" = 'FICHIER=existant' ]
[ ! -e "$dossier/secrets" ]
echo 'OK : fichier existant conservé'
