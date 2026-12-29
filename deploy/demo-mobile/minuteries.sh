#!/usr/bin/env bash
# Rôle : lancer la garde du disque chaque minute et la remise à zéro chaque nuit à 4 h (MOB-14).
# Par systemd : cron n'est pas installé sur le serveur (constaté le 29 décembre).
# Usage, en root : bash minuteries.sh installer [seuil de la garde en Go] | retirer
set -euo pipefail
ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UNITES=/etc/systemd/system
JOURNAL=/var/log/planner-demo.log

# nom, script et ses arguments, moment, précision
poser() {
    cat > "$UNITES/planner-demo-$1.service" <<FIN
[Unit]
Description=Démonstration mobile de Planner : $1
After=docker.service

[Service]
Type=oneshot
ExecStart=/usr/bin/bash $ICI/$2
StandardOutput=append:$JOURNAL
StandardError=append:$JOURNAL
FIN
    cat > "$UNITES/planner-demo-$1.timer" <<FIN
[Unit]
Description=Démonstration mobile de Planner : $1

[Timer]
OnCalendar=$3
AccuracySec=$4

[Install]
WantedBy=timers.target
FIN
}

case "${1:-}" in
    installer)
        SEUIL="${2:-20}"
        [[ "$SEUIL" =~ ^[0-9]+$ ]] || { echo "Le seuil est un nombre de Go." >&2; exit 2; }
        poser garde "garde-disque.sh $SEUIL" minutely 1s
        poser nuit remise-a-zero.sh "*-*-* 04:00:00" 1min
        systemctl daemon-reload
        systemctl enable --now planner-demo-garde.timer planner-demo-nuit.timer
        ;;
    retirer)
        systemctl disable --now planner-demo-garde.timer planner-demo-nuit.timer
        rm -f "$UNITES"/planner-demo-{garde,nuit}.{service,timer}
        systemctl daemon-reload
        ;;
    *)
        echo "usage : minuteries.sh installer [seuil en Go] | retirer" >&2
        exit 2
        ;;
esac
