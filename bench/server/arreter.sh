#!/usr/bin/env bash
# Arrête la campagne et retire les seuls conteneurs du banc (étiquette planner.bench=mot-14).
. "$(dirname "$0")/commun.sh"
pkill -f "$VENV/bin/python -m bench.runner" 2>/dev/null || true
ids="$(docker ps -q --filter label=planner.bench=mot-14 --filter name=planner_bench_)"; [ -z "$ids" ] || docker rm -f $ids >/dev/null
[ "${1:-}" = "--garde-fou" ] && prevenir "Banc du solveur : garde-fou mémoire" "La campagne a été arrêtée pour protéger les autres services."
echo "Arrêté."
