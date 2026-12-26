#!/usr/bin/env bash
# Prépare le banc dans ~/planner-bench, sans sudo et sans rien changer aux autres services. Rejouable.
. "$(dirname "$0")/commun.sh"
echo "— Contrôles"
[ "$(nproc)" -ge 4 ] || { echo "Moins de 4 cœurs : arrêt."; exit 1; }
[ "$(memoire_libre_mo)" -ge 3500 ] || { echo "Moins de 3,5 Gio libres ($(memoire_libre_mo) Mio) : arrêt."; exit 1; }
[ "$(df --output=avail -BG "$HOME" | tail -1 | tr -dc 0-9)" -ge 15 ] || { echo "Moins de 15 Go libres : arrêt."; exit 1; }
docker info >/dev/null
photo_voisins > "$ETAT/voisins-avant.txt"; echo "Voisins relevés : $(wc -l < "$ETAT/voisins-avant.txt") conteneurs"
echo "— Python (uv, dans $TRAVAIL)"
if [ ! -x "$TRAVAIL/bin/uv" ]; then
  mkdir -p "$TRAVAIL/bin"
  curl -fsSL https://github.com/astral-sh/uv/releases/download/0.13.10/uv-x86_64-unknown-linux-gnu.tar.gz | tar -xz -C "$TRAVAIL/bin" --strip-components=1
fi
export UV_PYTHON_INSTALL_DIR="$TRAVAIL/python" UV_CACHE_DIR="$TRAVAIL/cache"
[ -x "$VENV/bin/python" ] || "$TRAVAIL/bin/uv" venv -q --python 3.13 "$VENV"
"$TRAVAIL/bin/uv" pip install -q --python "$VENV/bin/python" -r "$RACINE/bench/requirements.lock"
echo "— Images du solveur (deux versions), un cœur du banc"
for paire in "mot-14:dd5401c8" "mot-14-fix:17f16d79"; do
  nom="${paire%%:*}"; sha="${paire##*:}"
  if ! docker image inspect "planner-solver:$nom" >/dev/null 2>&1; then
    dossier="$(mktemp -d)"; git -C "$RACINE" archive "$sha" solver | tar -x -C "$dossier"
    nice -n 10 docker build -q --label planner.bench=mot-14 --label "git.sha=$sha" -t "planner-solver:$nom" "$dossier/solver"; rm -rf "$dossier"
  fi
  docker image inspect "planner-solver:$nom" --format "planner-solver:$nom {{.Id}}"
done
echo "— Tests du banc et essai court"
cd "$RACINE"
taskset -c "$BENCH_CPUSET" nice -n 10 "$VENV/bin/python" -m pytest bench/generator bench/verifier -q -p no:cacheprovider
taskset -c "$BENCH_CPUSET" nice -n 10 "$VENV/bin/python" -m bench.runner smoke
photo_voisins | diff "$ETAT/voisins-avant.txt" - && echo "Voisins inchangés."
prevenir "Banc du solveur prêt" "Préparation et essai court terminés."
echo "Prêt. Lancer une campagne : bench/server/lancer.sh pilot"
