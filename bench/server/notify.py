"""Message de fin ou d'incident vers une adresse secrète (webhook n8n), lue dans NOTIFY_URL. Sans elle : rien n'est envoyé.

Le message ne porte ni adresse, ni nom de machine, ni chemin : seulement la campagne, l'avancement et des compteurs.
    python -m bench.server.notify "titre" "texte"
"""
from __future__ import annotations

import json
import os
import sys
import urllib.request


def send(title: str, text: str) -> bool:
    url = os.environ.get("NOTIFY_URL", "")
    if not url.startswith(("https://", "http://127.0.0.1")):
        return False
    body = json.dumps({"titre": title[:120], "texte": text[:1500]}, ensure_ascii=False).encode()
    request = urllib.request.Request(url, data=body, method="POST", headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=15) as answer:
            return answer.status < 300
    except OSError as error:
        print(f"notification non envoyée : {type(error).__name__}", file=sys.stderr)
        return False


if __name__ == "__main__":
    sys.exit(0 if send(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "") else 1)
