// Recette des poses et du geste CSS sur les pages construites, aux deux largeurs de la vitrine.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve, sep } = require('node:path');
const requireFrontend = createRequire(resolve(__dirname, '../../frontend/package.json'));
const { chromium } = requireFrontend('playwright');

const racine = resolve(__dirname, '../dist');
const origine = 'http://vitrine.test';
const placements = [
  ['', 'eleve-assis'],
  ['applications/emploi-du-temps/', 'enseignant-montrer'],
  ['comparer/', 'administration-montrer'],
];

async function servir(route) {
  const url = new URL(route.request().url());
  const fichier = resolve(racine, '.' + url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
  if (url.origin !== origine || !fichier.startsWith(racine + sep)) return route.abort();
  await route.fulfill({ path: fichier });
}

async function ouvrir(page, langue, adresse, pose) {
  await page.addInitScript(() => {
    window.gestes = [];
    document.addEventListener('animationstart', ({ target }) => {
      if (target.matches('[data-personnage]')) window.gestes.push(target.dataset.personnage);
    });
  });
  await page.route('**/*', servir);
  await page.goto(`${origine}/${langue}/${adresse}`);
  const figure = page.locator('[data-personnage]:visible');
  assert.equal(await figure.count(), 1);
  assert.equal(await figure.getAttribute('data-personnage'), pose);
  assert.equal(await figure.getAttribute('alt'), '');
  if (await figure.evaluate((image) => image.getBoundingClientRect().top >= innerHeight)) {
    assert.deepEqual(await page.evaluate(() => window.gestes), [], 'aucun geste hors écran');
  }
  return figure;
}

async function entrer(figure) {
  await figure.scrollIntoViewIfNeeded();
  const image = await figure.elementHandle();
  try {
    // Le défilement peut précéder le chargement d’une pose différée.
    await figure.page().waitForFunction((image) => image.complete && image.naturalWidth > 0, image, { timeout: 5000 });
  } finally {
    await image.dispose();
  }
  await figure.evaluate((image) => {
    // La notification garantit que l’image est assez visible pour déclencher le geste.
    return new Promise((reussir) => {
      const observation = new IntersectionObserver(([entree]) => {
        if (entree.intersectionRatio < 0.25) return;
        observation.disconnect();
        requestAnimationFrame(() => requestAnimationFrame(reussir));
      }, { threshold: 0.25 });
      observation.observe(image);
    });
  });
}

test('les personnages apparaissent et font un seul geste au défilement', async (t) => {
  const navigateur = await chromium.launch();
  t.after(() => navigateur.close());
  for (const [langue, largeur] of [['fr', 1440], ['en', 390]]) {
    for (const [adresse, pose] of placements) {
      await t.test(`${langue} · ${largeur} px · ${pose}`, async () => {
        const page = await navigateur.newPage({ viewport: { width: largeur, height: 844 } });
        try {
          const figure = await ouvrir(page, langue, adresse, pose);
          await entrer(figure);
          await page.waitForFunction(() => window.gestes.length === 1);
          await figure.evaluate(async (image) => { await Promise.all(image.getAnimations().map((a) => a.finished)); });
          await page.evaluate(() => scrollTo(0, 0));
          await page.waitForFunction(() => scrollY === 0);
          if (adresse === 'comparer/') await page.setViewportSize({ width: largeur === 390 ? 1440 : 390, height: 844 });
          await entrer(figure);
          assert.deepEqual(await page.evaluate(() => window.gestes), [pose]);
          assert.equal(await figure.evaluate((image) => getComputedStyle(image).animationName), 'none');
        } finally {
          await page.close();
        }
      });
    }
  }
});

test('le mouvement réduit laisse les trois figurines immobiles', async (t) => {
  const navigateur = await chromium.launch();
  t.after(() => navigateur.close());
  for (const largeur of [390, 1440]) {
    for (const [adresse, pose] of placements) {
      await t.test(`${largeur} px · ${pose}`, async () => {
        const page = await navigateur.newPage({ viewport: { width: largeur, height: 844 }, reducedMotion: 'reduce' });
        try {
          const figure = await ouvrir(page, 'fr', adresse, pose);
          await entrer(figure);
          assert.deepEqual(await page.evaluate(() => window.gestes), []);
          assert.equal(await figure.getAttribute('data-geste'), null);
          assert.equal(await figure.evaluate((image) => getComputedStyle(image).animationName), 'none');
        } finally {
          await page.close();
        }
      });
    }
  }
});
