/**
 * Captures CU-03 (1280 et 390, clair/sombre) via Playwright si disponible.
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

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    console.error('Playwright absent : installez-le ou capturez à la main dans dashboard/captures/.');
    server.close();
    process.exit(2);
  }
}

const browser = await chromium.launch();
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
  // Scénario visible : sélection + panneau propositions (dépôt orange/rouge simulé via UI)
  await page.click('.seance:not(.seance-epinglee)');
  await page.click('#btn-deplacer');
  await page.waitForSelector('#liste-cibles button.cible-rouge, #liste-cibles button.cible-orange', { timeout: 3000 }).catch(() => {});
  const cible = page.locator('#liste-cibles button.cible-rouge, #liste-cibles button.cible-orange').first();
  if (await cible.count()) {
    await cible.click();
    await page.waitForSelector('#panneau-propositions:not([hidden])', { timeout: 2000 }).catch(() => {});
  } else {
    await page.click('#btn-fermer-dialogue').catch(() => {});
  }
  await page.screenshot({ path: join(out, `${s.nom}.png`), fullPage: true });
  await page.close();
  console.log('écrit', `${s.nom}.png`);
}

await browser.close();
server.close();
console.log('captures dans', out);
