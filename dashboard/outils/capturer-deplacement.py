"""Captures CU-03 : 1280 et 390, clair et sombre → dashboard/captures/."""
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


def preparer_scene(page) -> None:
    """Glisse Algèbre vers une case, puis ouvre les propositions (orange)."""
    src = page.locator(".seance:not(.seance-epinglee)").first
    src.click()
    page.locator("#btn-deplacer").click()
    # Case orange : Lun 10h = Analyse (même groupe G1 → rouge) ; viser Mar 14h Physique
    orange = page.locator("#liste-cibles button", has_text="Mar 14:00")
    if orange.count():
        orange.first.click()
    else:
        cible = page.locator("#liste-cibles button.cible-orange").first
        if cible.count():
            cible.click()
        else:
            page.locator("#liste-cibles button.cible-vert").first.click()
    page.wait_for_timeout(300)


def peindre_glisse(page) -> None:
    """Déclenche le peignage des cases comme pendant un glisser (sans drop)."""
    page.evaluate(
        """() => {
          const btn = document.querySelector('.seance:not(.seance-epinglee)');
          if (!btn) return;
          btn.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
        }"""
    )
    page.wait_for_timeout(200)


def main() -> None:
    httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}/deplacement.html"

    scenarios = [
        ("clair-1280", 1280, 900, "clair"),
        ("sombre-1280", 1280, 900, "sombre"),
        ("clair-390", 390, 900, "clair"),
        ("sombre-390", 390, 900, "sombre"),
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
            peindre_glisse(page)
            preparer_scene(page)
            # Re-peindre après ouverture du panneau pour montrer les couleurs + propositions
            peindre_glisse(page)
            page.screenshot(path=str(OUT / f"{nom}.png"), full_page=True)
            page.close()
            print("écrit", f"{nom}.png")
        browser.close()

    httpd.shutdown()
    print("captures dans", OUT)


if __name__ == "__main__":
    main()
