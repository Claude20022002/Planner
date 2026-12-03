"""Captures CU-02 : methodologie.html clair/sombre × 1280/390."""
from __future__ import annotations

import http.server
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

RACINE = Path(__file__).resolve().parent.parent
OUT = RACINE / "captures"
OUT.mkdir(exist_ok=True)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RACINE), **kwargs)

    def log_message(self, fmt, *args):
        pass


def main() -> None:
    httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}/methodologie.html"

    scenarios = [
        ("methodo-clair-1280", 1280, 900, "clair"),
        ("methodo-sombre-1280", 1280, 900, "sombre"),
        ("methodo-clair-390", 390, 900, "clair"),
        ("methodo-sombre-390", 390, 900, "sombre"),
    ]

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for nom, w, h, theme in scenarios:
            page = browser.new_page(viewport={"width": w, "height": h})
            page.goto(base, wait_until="networkidle")
            page.evaluate(
                """(t) => {
                  document.documentElement.setAttribute('data-theme', t);
                  const btn = document.getElementById('btn-theme');
                  if (btn) {
                    btn.textContent = t === 'sombre' ? 'Clair' : 'Sombre';
                    btn.setAttribute('aria-pressed', t === 'sombre' ? 'true' : 'false');
                  }
                }""",
                theme,
            )
            page.screenshot(path=str(OUT / f"{nom}.png"), full_page=True)
            page.close()
            print("écrit", f"{nom}.png")
        browser.close()

    httpd.shutdown()
    print("captures dans", OUT)


if __name__ == "__main__":
    main()
