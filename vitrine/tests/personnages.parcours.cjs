// Recette des planches Blender et de la pose finale, aux deux largeurs de la vitrine.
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
    window.fins = [];
    document.addEventListener('animationstart', ({ target }) => {
      if (!target.matches('.planche-personnage')) return;
      const figure = target.closest('[data-personnage]');
      const fixe = figure.querySelector('.pose-finale');
      const { naturalWidth: largeur, naturalHeight: hauteur } = fixe;
      const canevas = document.createElement('canvas');
      canevas.width = largeur;
      canevas.height = hauteur;
      const contexte = canevas.getContext('2d', { willReadFrequently: true });
      function pixels(image, decalage = 0) {
        contexte.clearRect(0, 0, largeur, hauteur);
        contexte.drawImage(image, 0, decalage, largeur, hauteur, 0, 0, largeur, hauteur);
        return contexte.getImageData(0, 0, largeur, hauteur).data;
      }
      const debut = pixels(target);
      const fin = pixels(target, target.naturalHeight - hauteur);
      const finale = pixels(fixe);
      const ecart = (a, b) => a.reduce((somme, octet, i) => somme + Math.abs(octet - b[i]), 0) / a.length;
      window.gestes.push({
        pose: figure.dataset.personnage,
        duree: target.getAnimations()[0]?.effect.getTiming().duration,
        nombre: target.naturalHeight / hauteur,
        evolution: ecart(debut, fin),
        raccord: ecart(fin, finale),
      });
    });
    document.addEventListener('animationend', ({ target }) => {
      if (target.matches('.planche-personnage')) window.fins.push(target.closest('[data-personnage]').dataset.personnage);
    }, true);
  });
  await page.route('**/*', servir);
  await page.goto(`${origine}/${langue}/${adresse}`);
  const figure = page.locator('[data-personnage]:visible');
  assert.equal(await figure.count(), 1);
  assert.equal(await figure.getAttribute('data-personnage'), pose);
  assert.equal(await figure.getAttribute('aria-hidden'), 'true');
  assert.equal(await figure.locator('.pose-finale').getAttribute('alt'), '');
  if (await figure.evaluate((image) => image.getBoundingClientRect().top >= innerHeight)) {
    assert.deepEqual(await page.evaluate(() => window.gestes), [], 'aucun geste hors écran');
  }
  return figure;
}

async function entrer(figure) {
  await figure.scrollIntoViewIfNeeded();
  const image = await figure.locator('.pose-finale').elementHandle();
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

async function verifierPoseFinale(figure, pose) {
  assert.equal(await figure.getAttribute('data-geste'), null);
  assert.equal(await figure.locator('.planche-personnage').count(), 0);
  const resultat = await figure.locator('.pose-finale').evaluate((image) => ({
    chemin: new URL(image.currentSrc).pathname,
    visible: getComputedStyle(image).visibility === 'visible',
    animation: getComputedStyle(image).animationName,
  }));
  assert.deepEqual(resultat, { chemin: `/personnages/${pose}.webp`, visible: true, animation: 'none' });
}

test('le geste se joue une fois au défilement et se raccorde à la pose finale', async (t) => {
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
          const [geste] = await page.evaluate(() => window.gestes);
          assert.equal(geste.pose, pose);
          assert.equal(geste.duree, 640);
          assert.equal(geste.nombre, 8);
          assert.ok(geste.evolution > 5, `distance entre repos et geste : ${geste.evolution}`);
          assert.ok(geste.raccord < 3, `distance entre planche et pose finale : ${geste.raccord}`);
          await page.waitForFunction((pose) => window.fins.includes(pose), pose);
          await verifierPoseFinale(figure, pose);
          await page.evaluate(() => scrollTo(0, 0));
          await page.waitForFunction(() => scrollY === 0);
          if (adresse === 'comparer/') await page.setViewportSize({ width: largeur === 390 ? 1440 : 390, height: 844 });
          await entrer(figure);
          assert.deepEqual(await page.evaluate(() => window.gestes), [geste]);
          assert.deepEqual(await page.evaluate(() => window.fins), [pose]);
          await verifierPoseFinale(figure, pose);
        } finally {
          await page.close();
        }
      });
    }
  }
});

test('le mouvement réduit affiche la pose finale dès l’entrée', async (t) => {
  const navigateur = await chromium.launch();
  t.after(() => navigateur.close());
  for (const largeur of [390, 1440]) {
    for (const [adresse, pose] of placements) {
      await t.test(`${largeur} px · ${pose}`, async () => {
        const page = await navigateur.newPage({ viewport: { width: largeur, height: 844 }, reducedMotion: 'reduce' });
        try {
          const planches = [];
          page.on('request', (requete) => {
            if (requete.url().endsWith('-geste.webp')) planches.push(requete.url());
          });
          const figure = await ouvrir(page, 'fr', adresse, pose);
          await entrer(figure);
          assert.deepEqual(await page.evaluate(() => window.gestes), []);
          assert.deepEqual(planches, []);
          await verifierPoseFinale(figure, pose);
        } finally {
          await page.close();
        }
      });
    }
  }
});
