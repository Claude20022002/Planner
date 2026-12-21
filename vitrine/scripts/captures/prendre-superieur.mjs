// Capture les écrans du supérieur et des trois pages VIT-29c. Playwright sert le frontend et répond à l'API avec des données fictives.
import { spawn } from 'node:child_process';
import { mkdir, rm, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { creerDemo, HORLOGE } from './donnees-superieur.mjs';
import { ECRANS, LANGUES, LANGUES_PUBLIEES, exigerEcrans, nomFichier } from './ecrans-attendus.mjs';
import { ecrireDeuxWebp } from './ecrire-webp.mjs';
import { textesArabe } from './textes-arabe.mjs';

const ici = dirname(fileURLToPath(import.meta.url));
const depot = resolve(ici, '../../..');
const frontend = resolve(depot, 'frontend');
const destination = resolve(depot, 'vitrine/public/captures');
const port = process.env.PORT_CAPTURES || '5196';
const origine = `http://127.0.0.1:${port}`;
const require = createRequire(resolve(frontend, 'package.json'));
const { chromium } = require('playwright');

const langues = process.argv.includes('--arabe') ? LANGUES : LANGUES_PUBLIEES;

const PARCOURS = [
  { ecran: 'semaine-groupe', adresse: '/gestion/emplois-du-temps', preuve: 'semaine' },
  { ecran: 'seance-non-placee', adresse: '/gestion/generation-automatique', preuve: 'raison', preparer: preparerRaison },
  { ecran: 'report-valide', adresse: '/gestion/demandes-report', preuve: 'report' },
  { ecran: 'appel-seance', adresse: '/appel/1', preuve: 'appel', preparer: preparerAppel },
  { ecran: 'occupation-salles', adresse: '/statistiques', preuve: 'occupation', preparer: preparerOccupation, preparerDabord: true },
  { ecran: 'supports-publies', adresse: '/mes-cours/1/1', preuve: 'supports', role: 'etudiant' },
  { ecran: 'liste-annonces', adresse: '/annonces', preuve: 'annonces', role: 'etudiant' },
  // VIT-30, onglets de la page Planification : plusieurs campus, vacataires
  { ecran: 'campus-trajets', adresse: '/gestion/campus', preuve: 'campus' },
  { ecran: 'disponibilites-vacataire', adresse: '/disponibilites', preuve: 'disponibilites', role: 'enseignant' },
];

const INTERDIT = /@(gmail|hotmail|outlook|yahoo|hec|edu)\b|\b(?:\d{1,3}\.){3}\d{1,3}\b|hestim/i;

function attendrePort(enfant) {
  return new Promise((ok, echec) => {
    const timer = setTimeout(() => echec(new Error('Le frontend ne répond pas.')), 120000);
    const lire = (texte) => {
      const ligne = String(texte);
      if (process.env.CAPTURE_LOG) process.stdout.write(ligne);
      if (!new RegExp(`Local:\\s+http://127\\.0\\.0\\.1:${port}/`).test(ligne)) return;
      clearTimeout(timer);
      ok();
    };
    enfant.stdout.on('data', lire);
    enfant.stderr.on('data', lire);
    enfant.on('exit', (code) => {
      clearTimeout(timer);
      echec(new Error(`Le frontend s'est arrêté (${code}).`));
    });
  });
}

async function appliquerArabe(page) {
  await page.evaluate(async (textes) => {
    const i18n = (await import('/src/i18n/index.js')).default;
    i18n.addResourceBundle('ar', 'translation', textes, true, true);
    await i18n.changeLanguage('ar');
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, textesArabe);
}

async function preparerRaison(page) {
  await page.getByRole('button', { name: /Détail|Detail|تفصيل/ }).click();
}

async function preparerAppel(page) {
  await page.getByRole('img', { name: /QR|رمز/ }).waitFor();
}

async function centrer(page, texte) {
  const cible = page.getByText(texte, { exact: false }).first();
  await cible.waitFor();
  await cible.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
}

async function preparerOccupation(page) {
  await page.getByRole('tab', { name: /Occupation des salles|Room occupancy/ }).click();
  await centrer(page, 'C12');
}

async function capturer(page, langue, demo, parcours) {
  demo.profil.role = parcours.role || 'admin';
  const inconnues = new Set();
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origine) return route.abort();
    const corps = demo.repondre(url.pathname);
    if (corps === null) inconnues.add(`${route.request().method()} ${url.pathname}`);
    return route.fulfill({ json: corps ?? [] });
  });
  await page.clock.setFixedTime(new Date(HORLOGE));
  await page.goto(origine + parcours.adresse, { waitUntil: 'domcontentloaded', timeout: 180000 });
  if (langue === 'ar') await appliquerArabe(page);
  if (parcours.preparer && parcours.preparerDabord) await parcours.preparer(page, demo);
  const textes = [].concat(demo.preuves[parcours.preuve]);
  for (const texte of textes) {
    await page.getByText(texte, { exact: false }).first().waitFor({ timeout: 20000 });
  }
  if (parcours.preparer && !parcours.preparerDabord) await parcours.preparer(page, demo);
  const ancre = parcours.ecran === 'semaine-groupe' ? textes[0] : textes.at(-1);
  const ligne = page.getByText(ancre, { exact: false });
  await (parcours.ecran === 'semaine-groupe' ? ligne.first() : ligne.last()).scrollIntoViewIfNeeded();
  const visible = await page.locator('body').innerText();
  if (INTERDIT.test(visible)) throw new Error(`Texte interdit sur ${parcours.ecran} (${langue}).`);
  await page.evaluate(() => document.fonts.ready);
  const dossier = resolve(destination, parcours.ecran);
  await mkdir(dossier, { recursive: true });
  await ecrireDeuxWebp(await page.screenshot({ animations: 'disabled' }), dossier, langue);
  if (inconnues.size) console.log('API sans réponse dédiée', langue, parcours.ecran, [...inconnues].join(' | '));
  console.log(langue, parcours.ecran);
}

async function ouvrirPage(navigateur, langue) {
  const contexte = await navigateur.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    timezoneId: 'UTC',
    locale: langue === 'en' ? 'en-GB' : langue === 'ar' ? 'ar-MA' : 'fr-FR',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await contexte.addInitScript((code) => {
    localStorage.setItem('hp.lang', code === 'ar' ? 'fr' : code);
    localStorage.setItem('themeMode', 'light');
  }, langue);
  const page = await contexte.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (erreur) => console.error('Frontend :', erreur.message));
  return page;
}

const vite = spawn(process.execPath, [resolve(frontend, 'node_modules/vite/bin/vite.js'), '--port', port, '--strictPort', '--host', '127.0.0.1'], {
  cwd: frontend,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let navigateur;
try {
  await attendrePort(vite);
  for (const ecran of ECRANS) await rm(resolve(destination, ecran), { recursive: true, force: true });
  try {
    navigateur = await chromium.launch();
  } catch {
    navigateur = await chromium.launch({ channel: 'chrome' });
  }
  for (const langue of langues) {
    const demo = creerDemo(langue);
    for (const parcours of PARCOURS) {
      const page = await ouvrirPage(navigateur, langue);
      try {
        await capturer(page, langue, demo, parcours);
      } catch (erreur) {
        const extrait = await page.locator('body').innerText().catch(() => '');
        console.error(extrait.slice(0, 1500));
        throw erreur;
      } finally {
        await page.context().close();
      }
    }
  }
  const presents = new Set();
  for (const ecran of ECRANS) {
    for (const langue of langues) {
      for (const taille of [1440, 720]) {
        const relatif = `${ecran}/${nomFichier(langue, taille)}`;
        const fichier = resolve(destination, relatif);
        const info = await stat(fichier);
        if (info.size < 1000) throw new Error(`Capture trop légère : ${relatif}`);
        presents.add(relatif);
        console.log(relatif, info.size);
      }
    }
  }
  exigerEcrans(presents, langues);
} finally {
  await navigateur?.close();
  vite.kill();
}
