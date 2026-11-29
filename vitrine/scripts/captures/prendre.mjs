// Capture le frontend Planner compilé. Playwright intercepte toute requête, sans serveur.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import { creerDemo, origine, dateReference } from './donnees-emploi-du-temps.mjs';

const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');
const { expect } = require('@playwright/test');
const [dist, destination, navigateurLocal, langueUnique] = process.argv.slice(2);
if (!dist || !destination) throw new Error('Usage : node prendre.mjs <frontend compilé> <destination captures> [Chrome] [fr|en]');
if (langueUnique && !['fr', 'en'].includes(langueUnique)) throw new Error('Langue attendue : fr ou en');
const racine = resolve(dist);
await readFile(resolve(racine, 'index.html'));
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const libelles = {
  fr: { filieres: 'Filières', lancer: 'Lancer la génération', publier: 'Publier les changements',
    publie: 'Les étudiants voient la version à jour.', details: /Détail de.*enseignement.*incomplet/i, nouvelle: 'Nouvelle demande',
    seance: 'Séance', chercher: 'Chercher', choisir: /^Choisir/, motif: 'Motif', envoyer: 'Envoyer la demande',
    texte: 'Déplacer la séance après un atelier de la filière.' },
  en: { filieres: 'Programs', lancer: 'Start generation', publier: 'Publish the changes',
    publie: 'Students see the up-to-date version.', details: /Details of the incomplete course/i,
    nouvelle: /New request/i, seance: 'Session', chercher: /Search/i, choisir: /^(Choose|Select)/,
    motif: 'Reason', envoyer: 'Send the request', texte: 'Move the session after a programme workshop.' },
};

async function ouvrir(navigateur, langue, role, demo) {
  const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
    timezoneId: 'UTC', locale: langue === 'fr' ? 'fr-FR' : 'en-GB', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await contexte.routeWebSocket('**/*', (socket) => socket.close());
  await contexte.addInitScript((code) => {
    localStorage.setItem('hp.lang', code);
    localStorage.setItem('themeMode', 'light');
  }, langue);
  const page = await contexte.newPage();
  page.setDefaultTimeout(6500);
  page.on('pageerror', (e) => console.error('Frontend :', e.message));
  await page.clock.setFixedTime(new Date(dateReference));
  await page.route('**/*', async (route) => {
    const requete = route.request();
    const url = new URL(requete.url());
    if (url.origin !== origine) return route.abort();
    const p = url.pathname;
    if (p.startsWith('/api/')) {
      return route.fulfill({ json: demo.repondre(p, requete.method(), requete.postData() ? requete.postDataJSON() : null, role) });
    }
    const fichier = resolve(racine, extname(p) ? '.' + p : 'index.html');
    if (!fichier.startsWith(racine + sep)) return route.abort();
    try { return route.fulfill({ body: await readFile(fichier), contentType: types[extname(fichier)] }); }
    catch (erreur) {
      if (erreur.code !== 'ENOENT') throw erreur;
      return route.fulfill({ status: 404, body: '' });
    }
  });
  return page;
}

async function filmer(navigateur, langue) {
  const demo = creerDemo(langue);
  const t = libelles[langue];
  const sortie = resolve(destination, langue);
  await mkdir(sortie, { recursive: true });
  const page = await ouvrir(navigateur, langue, 'admin', demo);
  const prof = await ouvrir(navigateur, langue, 'enseignant', demo);
  const prises = {};
  async function prendre(ecran, nom, cible) {
    await ecran.evaluate(() => document.fonts.ready);
    if (cible) {
      await expect(cible).toBeVisible();
      await cible.scrollIntoViewIfNeeded();
      prises[nom] = await cible.boundingBox();
    }
    await ecran.screenshot({ path: resolve(sortie, nom + '.png'), animations: 'disabled' });
    console.log(langue, nom);
  }
  try {
    await page.goto(origine + '/gestion/generation-automatique');
    await page.getByRole('combobox', { name: /Période|Period/i }).click();
    const periode = page.getByRole('option', { name: /S2/ });
    await prendre(page, 'calcul-periode', periode);
    await periode.click();
    await page.getByRole('combobox', { name: new RegExp(t.filieres, 'i') }).click();
    const filiere = page.getByRole('option', { name: /NUM/ });
    await prendre(page, 'calcul-filiere', filiere);
    await filiere.click();
    await page.keyboard.press('Escape');
    const lancer = page.getByRole('button', { name: t.lancer });
    await prendre(page, 'calcul-choix', lancer);
    await lancer.click();
    await prendre(page, 'calcul-attente', page.getByRole('progressbar'));

    demo.ouvrirRapport();
    await page.reload();
    const corriger = page.getByRole('link', { name: /^(Corriger|Fix)$/ });
    await prendre(page, 'rapport-resume', corriger);
    const details = page.getByRole('button', { name: t.details });
    await prendre(page, 'rapport-ouvrir', details);
    await details.click();
    await prendre(page, 'rapport-details', details);
    await page.getByRole('button', { name: /Explorer les emplois du temps|Explore the timetables/ }).click();
    await prendre(page, 'guide-grille', page.locator('.edt-document'));


    await page.goto(origine + '/emploi-du-temps/mensuel?groupe=1&mois=2027-01');
    const publier = page.getByRole('button', { name: t.publier, exact: true });
    await prendre(page, 'publication-changements', publier);
    await publier.click();
    const confirmer = page.getByRole('dialog').getByRole('button', { name: t.publier, exact: true });
    await prendre(page, 'publication-confirmer', confirmer);
    await confirmer.click();
    await prendre(page, 'publication-publiee', page.getByText(t.publie, { exact: false }));

    await prof.goto(origine + '/demandes-report');
    const ouvrirDemande = prof.getByRole('button', { name: t.nouvelle });
    await prendre(prof, 'report-nouvelle', ouvrirDemande);
    await ouvrirDemande.click();
    const formulaire = prof.getByRole('dialog');
    const seance = formulaire.getByRole('combobox', { name: t.seance });
    await expect(seance.locator('option')).toHaveCount(2);
    await prendre(prof, 'report-ouvrir', seance);
    await seance.selectOption('7');
    const champsDates = formulaire.locator('input[type=date]');
    await champsDates.nth(0).fill('2027-01-14');
    await champsDates.nth(1).fill('2027-01-14');
    await formulaire.getByRole('button', { name: t.chercher, exact: true }).click();
    await formulaire.getByRole('list').getByRole('button', { name: t.choisir }).click();
    await formulaire.getByRole('textbox', { name: t.motif }).fill(t.texte);
    const envoyer = formulaire.getByRole('button', { name: t.envoyer });
    await prendre(prof, 'report-proposer', envoyer);
    await envoyer.click();
    await expect(formulaire).toBeHidden();

    await page.goto(origine + '/gestion/demandes-report');
    await prendre(page, 'report-recu', page.getByRole('row').filter({ hasText: 'Camille Arden' }));
    await prof.goto(origine + '/emploi-du-temps/enseignant?date=2027-01-11');
    const telecharger = prof.getByRole('button', { name: /^(Télécharger|Download)$/ });
    await expect(telecharger).toBeEnabled();
    await telecharger.click();
    await prendre(prof, 'guide-export', prof.getByRole('menu'));
    await writeFile(resolve(sortie, 'positions.json'), JSON.stringify(prises, null, 2) + '\n');
  } catch (erreur) {
    for (const [nom, ecran] of [['admin', page], ['enseignant', prof]]) {
      await ecran.screenshot({ path: resolve(sortie, 'diagnostic-' + nom + '.png') }).catch(() => {});
      console.error(nom, (await ecran.locator('body').innerText().catch(() => '')).slice(0, 1600));
    }
    throw erreur;
  } finally {
    await Promise.all([page.context().close(), prof.context().close()]);
  }
}

const navigateur = await chromium.launch(navigateurLocal ? { executablePath: navigateurLocal } : {});
try {
  for (const langue of langueUnique ? [langueUnique] : ['fr', 'en']) await filmer(navigateur, langue);
} finally {
  await navigateur.close();
}
