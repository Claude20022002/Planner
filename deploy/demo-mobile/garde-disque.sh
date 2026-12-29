#!/usr/bin/env bash
# Rôle : fermer la démonstration quand le disque se remplit (MOB-14). Lancé chaque minute (minuteries.sh).
# Le disque est partagé avec la production, qui passe toujours avant la démonstration.
# N'arrête que demo_caddy, la seule entrée. La réouverture se fait à la main (LISEZMOI.md, § 4).
# Usage : bash garde-disque.sh [seuil en Go libres, 20 par défaut]
set -euo pipefail
SEUIL="${1:-20}"
[[ "$SEUIL" =~ ^[0-9]+$ ]] || { echo "usage : garde-disque.sh [seuil en Go]" >&2; exit 2; }

etat="$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}} {{.State.Running}}' demo_caddy 2>/dev/null || true)"
[ "$etat" = "planner-demo true" ] || exit 0

DOSSIER="$(docker info -f '{{.DockerRootDir}}' 2>/dev/null || true)"
libre="$(df --output=avail -BG "${DOSSIER:-/}" 2>/dev/null | tail -n 1 | tr -dc '0-9' || true)"
# Une mesure illisible ferme aussi
if [ -z "$libre" ] || [ "$libre" -lt "$SEUIL" ]; then
    docker stop demo_caddy >/dev/null
    echo "$(date '+%F %H:%M') : ${libre:-?} Go libres, moins de $SEUIL. Démonstration fermée."
fi
