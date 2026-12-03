#!/usr/bin/env bash
# Lance une campagne en tâche de fond, reprise possible. Usage : lancer.sh <campagne>
. "$(dirname "$0")/commun.sh"
campagne="${1:?campagne attendue (smoke, pilot…)}"
if [ -f "$ETAT/en-cours.pid" ] && kill -0 "$(cat "$ETAT/en-cours.pid")" 2>/dev/null; then echo "Une campagne tourne déjà."; exit 1; fi
[ "$(memoire_libre_mo)" -ge "$MEMOIRE_MIN_MO" ] || { echo "Mémoire libre insuffisante."; exit 1; }
photo_voisins > "$ETAT/voisins-avant.txt"
nohup setsid "$RACINE/bench/server/_executer.sh" "$campagne" > "$ETAT/$campagne.log" 2>&1 &
echo $! > "$ETAT/en-cours.pid"
echo "Campagne $campagne lancée. Suivre : tail -f $ETAT/$campagne.log   Arrêter : bench/server/arreter.sh"
