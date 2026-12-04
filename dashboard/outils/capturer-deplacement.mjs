/**
 * Captures (1280 et 390, clair/sombre) via Playwright si disponible.
 * 390 px est en consultation (seuil 600).
 * Usage : node dashboard/outils/capturer-deplacement.mjs
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(racine, 'captures');
mkdirSync(out, { recursive: true });

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/deplacement.html';
  const fichier = join(racine, rel.replace(/^\//, ''));
  if (!fichier.startsWith(racine)) {
    res.writeHead(403); res.end(); return;
  }
  try {
    const buf = await readFile(fichier);
    res.writeHead(200, { 'Content-Type': types[extname(fichier)] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404); res.end('introuvable');
  }
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/deplacement.html`;

async function chargerNavigateurs(spec) {
  const mod = await import(spec);
  return mod.chromium ? mod : mod.default;
}

let chromium;
try {
  const spec = process.env.PLAYWRIGHT_MODULE || 'playwright';
  ({ chromium } = await chargerNavigateurs(spec));
} catch {
  try {
    ({ chromium } = await chargerNavigateurs('playwright-core'));
  } catch {
    console.error('Playwright absent : installez-le ou capturez à la main dans dashboard/captures/.');
    server.close();
    process.exit(2);
  }
}

let browser;
try {
  browser = await chromium.launch();
  const scenarios = [
    { nom: 'clair-1280', w: 1280, h: 800, theme: 'clair' },
    { nom: 'sombre-1280', w: 1280, h: 800, theme: 'sombre' },
    { nom: 'clair-390', w: 390, h: 844, theme: 'clair' },
    { nom: 'sombre-390', w: 390, h: 844, theme: 'sombre' },
  ];

  for (const s of scenarios) {
    const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate((theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      const btn = document.getElementById('btn-theme');
      if (btn) {
        btn.textContent = theme === 'sombre' ? 'Clair' : 'Sombre';
        btn.setAttribute('aria-pressed', theme === 'sombre' ? 'true' : 'false');
      }
    }, s.theme);
    // Carte puis case vide « fin de journée » (règle réglable), même aperçu que le glisser.
    // À 600 px ou moins la consultation bloque le dépôt : la capture montre la grille seule.
    if (s.w > 600) {
      await page.click('.seance[data-id="s1"] .seance-choix');
      await page.waitForSelector('.case-impossible', { timeout: 3000 });
      await page.click('.case[data-jour="mer"][data-creneau="c16"]');
      await page.waitForSelector('#panneau-propositions:not([hidden])', { timeout: 2000 });
    }
    await page.screenshot({ path: join(out, `${s.nom}.png`), fullPage: true });
    await page.close();
    console.log('écrit', `${s.nom}.png`);
  }
  console.log('captures dans', out);
} finally {
  if (browser) await browser.close();
  server.close();
}
