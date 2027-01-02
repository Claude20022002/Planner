"""Message de fin ou d'incident : Telegram direct (TELEGRAM_TOKEN et TELEGRAM_CHAT_ID) ou webhook (NOTIFY_URL). Sans réglage : rien n'est envoyé.

Le message ne porte ni adresse, ni nom de machine, ni chemin : seulement la campagne, l'avancement et des compteurs. Les secrets viennent d'un
fichier hors du dépôt, lisible par le compte seul ; ils ne sont jamais affichés, même en cas d'erreur.
    python -m bench.server.notify "titre" "texte"
"""
from __future__ import annotations

import json
import os
import sys
import urllib.request


def _target(title: str, text: str) -> tuple[str, dict] | None:
    token, chat, url = (os.environ.get(k, "") for k in ("TELEGRAM_TOKEN", "TELEGRAM_CHAT_ID", "NOTIFY_URL"))
    if token and chat:
        return f"https://api.telegram.org/bot{token}/sendMessage", {"chat_id": chat, "text": f"{title[:120]}\n{text[:1500]}"}
    if url.startswith(("https://", "http://127.0.0.1")):
        return url, {"titre": title[:120], "texte": text[:1500]}
    return None


def send(title: str, text: str) -> bool:
    target = _target(title, text)
    if target is None:
        return False
    request = urllib.request.Request(target[0], data=json.dumps(target[1], ensure_ascii=False).encode(), method="POST",
                                     headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=15) as answer:
            return answer.status < 300
    except OSError as error:
        print(f"notification non envoyée : {type(error).__name__}", file=sys.stderr)
        return False


if __name__ == "__main__":
    sys.exit(0 if send(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "") else 1)
