// Page du module Planification (VIT-30) sur le site construit : nom, adresse et renvois, puis le test des liens internes
// de tout le site (chaque href et src interne mène à un fichier construit). Lancer après npm run build.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync, statSync } = require('node:fs');
const { resolve, join, relative, sep } = require('node:path');

const DIST = resolve(__dirname, '../dist');
const lire = (adresse) => readFileSync(join(DIST, adresse, 'index.html'), 'utf8');
const NOMS = { fr: 'Planification', en: 'Scheduling' };

test('le site est construit', () => assert.ok(existsSync(DIST), 'lancer npm run build'));

for (const [langue, nom] of Object.entries(NOMS)) {
  test(`${langue} · la page s'appelle ${nom} : titre, h1, menu`, () => {
    const html = lire(`${langue}/applications/planification`);
    assert.match(html, new RegExp(`<title>${nom} · Planner</title>`));
    assert.match(html, new RegExp(`<h1[^>]*>\\s*${nom}\\s*</h1>`));
    assert.ok(html.includes(`href="/${langue}/applications/planification/"`), 'lien du menu');
    assert.equal(html.includes(`/${langue}/applications/emploi-du-temps/"`), false, 'aucun lien vers l\'ancienne adresse');
  });

  test(`${langue} · les deux anciennes adresses mènent directement à la nouvelle`, () => {
    for (const ancienne of [`${langue}/emploi-du-temps`, `${langue}/applications/emploi-du-temps`]) {
      const html = lire(ancienne);
      assert.match(html, new RegExp(`http-equiv="refresh" content="0;url=/${langue}/applications/planification/"`), ancienne);
      assert.doesNotMatch(html, /<script/, `${ancienne} : renvoi sans script`);
    }
  });
}

/** Toutes les pages HTML construites, en chemins relatifs à dist/ */
const pages = (dossier = DIST) => readdirSync(dossier).flatMap((nom) => {
  const chemin = join(dossier, nom);
  if (statSync(chemin).isDirectory()) return pages(chemin);
  return nom.endsWith('.html') ? [relative(DIST, chemin).split(sep).join('/')] : [];
});

/** Un chemin interne du site mène à un fichier construit (une adresse en / mène à son index.html) */
const existe = (adresse) => {
  const chemin = decodeURI(adresse.split(/[?#]/)[0]);
  const fichier = join(DIST, chemin, chemin.endsWith('/') ? 'index.html' : '');
  return fichier.startsWith(DIST + sep) && existsSync(fichier);
};

test('test des liens : chaque href, src et srcset interne de chaque page mène à un fichier construit', () => {
  const casses = [];
  for (const page of pages()) {
    const html = readFileSync(join(DIST, page), 'utf8');
    const cibles = [
      ...[...html.matchAll(/\s(?:href|src|data-src|data-fichier|poster)="(\/[^"/][^"]*)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/\s(?:srcset|data-srcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((c) => c.trim().split(/\s+/)[0])),
    ].filter((cible) => cible.startsWith('/') && !cible.startsWith('//'));
    for (const cible of new Set(cibles)) if (!existe(cible)) casses.push(`${page} → ${cible}`);
  }
  assert.deepEqual(casses, []);
});
