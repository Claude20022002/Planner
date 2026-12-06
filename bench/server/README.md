# Banc sur le serveur partagé

Le chef lance ces commandes lui-même, avec le compte `debian`, sans `sudo`. Profil et règles : [SERVER_PROFILE.md](../../docs/SERVER_PROFILE.md).

Première fois (les deux branches doivent être sur GitHub) :

```bash
mkdir -p ~/planner-bench && cd ~/planner-bench
git clone https://github.com/Claude20022002/Planner.git depot
cd depot && git fetch origin fix/mot-14-score-stable && git checkout etude/mot-14-banc-solveur
bench/server/preparer.sh
```

Recevoir un message par Telegram : le propriétaire envoie d'abord un message à son bot, puis écrit deux lignes dans un fichier hors du dépôt.

```bash
umask 077; nano ~/planner-bench/notify.env      # TELEGRAM_TOKEN=…  puis  TELEGRAM_CHAT_ID=…
```

À la place, un webhook n8n (`n8n-notification.json`) : une ligne `NOTIFY_URL=https://…`.

Noyau Java (campagne `starts`) : décompresser un JDK 21 (Temurin, même version que l'image du solveur) dans `~/planner-bench/jdk/`, et les instances
simulées (`python -m bench.runner.starts --export`, sur le poste) dans `~/planner-bench/instances/`. Rien ne s'installe dans le système.

Lancer, suivre, arrêter :

```bash
bench/server/lancer.sh pilot
tail -f ~/planner-bench/etat/pilot.log
bench/server/arreter.sh
```

Relancer la même commande reprend où la campagne s'était arrêtée. À la fin, `~/planner-bench/etat/resultats-<campagne>.tar.gz` contient les résultats à rapatrier.
Tout retirer : `bench/server/arreter.sh && rm -rf ~/planner-bench` puis `docker rmi planner-solver:mot-14 planner-solver:mot-14-fix`.
