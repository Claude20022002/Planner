// VIT-29b : la CSP n'autorise que img-src 'self'. Une image en data: est bloquée, et image.decode() échoue.
// Le test lit le HTML construit. Il échoue si Vite intègre encore une image sous le seuil de 4 Ko.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const { join, relative } = require('node:path');

const DIST = join(__dirname, '..', 'dist');

function pagesHtml(dossier) {
  const trouvees = [];
  for (const entree of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, entree.name);
    if (entree.isDirectory()) trouvees.push(...pagesHtml(chemin));
    else if (entree.name.endsWith('.html')) trouvees.push(chemin);
  }
  return trouvees;
}

function adressesImage(balise) {
  const adresses = [];
  for (const attribut of ['src', 'srcset']) {
    const trouve = new RegExp(`\\b${attribut}\\s*=\\s*["']([^"']*)["']`, 'i').exec(balise);
    if (trouve) adresses.push([attribut, trouve[1]]);
  }
  return adresses;
}

test('aucune image du site construit ne pointe vers data:', () => {
  const pages = pagesHtml(DIST);
  assert.ok(pages.length >= 43, `pages construites : ${pages.length}`);
  const fautes = [];
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    const balises = html.match(/<(?:img|source)\b[^>]*>/gi) || [];
    for (const balise of balises) {
      for (const [attribut, valeur] of adressesImage(balise)) {
        if (/(?:^|[\s,])data:/i.test(valeur)) {
          fautes.push(`${relative(DIST, page)} ${attribut}`);
        }
      }
    }
  }
  assert.deepEqual(fautes, []);
});
