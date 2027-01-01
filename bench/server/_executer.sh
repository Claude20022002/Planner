#!/usr/bin/env bash
# Exécution surveillée (lancée par lancer.sh) : cœurs épinglés, première victime si la mémoire manque, garde-fou, messages.
. "$(dirname "$0")/commun.sh"
campagne="$1"; cd "$RACINE"
prevenir "Campagne $campagne : départ" "$("$VENV/bin/python" -m bench.runner "$campagne" --estimate 2>/dev/null || true)"
# Garde-fou : sous 900 Mio libres, la campagne s'arrête proprement plutôt que de mettre n8n en danger
( while sleep 5; do
    if [ "$(memoire_libre_mo)" -lt 900 ]; then
      echo "GARDE-FOU : mémoire libre $(memoire_libre_mo) Mio, arrêt"; "$RACINE/bench/server/arreter.sh" --garde-fou; break
    fi
  done ) & gardien=$!
code=0
choom -n 1000 -- taskset -c "$BENCH_CPUSET" nice -n 10 "$VENV/bin/python" -m bench.runner "$campagne" || code=$?
kill "$gardien" 2>/dev/null || true
if photo_voisins | diff -q "$ETAT/voisins-avant.txt" - >/dev/null; then voisins="autres services inchangés"; else voisins="ATTENTION : la liste des autres conteneurs a changé"; fi
bilan="$("$VENV/bin/python" - "$campagne" <<'PY'
import collections, json, os, pathlib, sys
p = pathlib.Path("results/raw") / f"{sys.argv[1]}.{os.environ['BENCH_HOST_ID']}.jsonl"
r = [json.loads(x) for x in p.read_text(encoding="utf8").splitlines()] if p.exists() else []
print(len(r), "calculs :", dict(collections.Counter(x["status"] for x in r)), "; invalides :", sum(x["invalid"] for x in r))
PY
)"
rm -f "$ETAT/en-cours.pid"
tar -czf "$ETAT/resultats-$campagne.tar.gz" -C "$RACINE" results/raw
if [ "$code" = 0 ]; then prevenir "Campagne $campagne : terminée" "$bilan ; $voisins."; else prevenir "Campagne $campagne : arrêtée (code $code)" "$bilan ; $voisins. Relancer la même commande reprend où elle en était."; fi
