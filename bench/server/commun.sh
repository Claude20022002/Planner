# Réglages communs des scripts du serveur. Rien ici ne touche n8n, Traefik, sudo, ni la configuration de Docker.
set -euo pipefail
RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TRAVAIL="${BENCH_TRAVAIL:-$HOME/planner-bench}"
VENV="$TRAVAIL/venv"
ETAT="$TRAVAIL/etat"
export BENCH_CPUSET="${BENCH_CPUSET:-2,3}"          # deux cœurs sur quatre : les deux autres restent à n8n
export BENCH_HOST_ID="${BENCH_HOST_ID:-serveur-1}"  # jamais le nom réel de la machine dans les résultats
export BENCH_THREADS_MAX="${BENCH_THREADS_MAX:-2}"
MEMOIRE_MIN_MO="${BENCH_MEMOIRE_MIN_MO:-2500}"      # en dessous, on ne lance pas ; pas d'échange sur ce serveur
export BENCH_INSTANCES="${BENCH_INSTANCES:-$TRAVAIL/instances}"  # instances simulées envoyées du poste, hors dépôt
for jdk in "$TRAVAIL"/jdk/jdk-*/bin; do [ -d "$jdk" ] && export PATH="$jdk:$PATH"; done  # JDK 21 du noyau, sans installation système
mkdir -p "$ETAT"
# L'adresse du webhook est secrète : fichier lisible par le compte seul, hors du dépôt
[ -f "$TRAVAIL/notify.env" ] && { set -a; . "$TRAVAIL/notify.env"; set +a; }

memoire_libre_mo() { awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo; }
photo_voisins() { docker ps --format '{{.ID}} {{.Names}} {{.Status}}' --no-trunc | grep -v 'planner_bench_' | awk '{print substr($1,1,12), $2}' | sort; }
prevenir() { (cd "$RACINE" && "$VENV/bin/python" -m bench.server.notify "$1" "${2:-}") || true; }
