// Vérifie les images décoratives et leurs dimensions dans la vitrine statique bilingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { resolve } = require('node:path');

const racine = resolve(__dirname, '../dist');
const placements = [
  { page: '', pose: 'eleve-assis', copies: 1 },
  { page: 'applications/emploi-du-temps', pose: 'enseignant-montrer', copies: 1 },
  { page: 'comparer', pose: 'administration-montrer', copies: 2 },
];

for (const langue of ['fr', 'en']) {
  test(`les personnages sont présents dans les pages construites en ${langue}`, async () => {
    const { mesurerPage, tailleTransferee, SEUIL_OCTETS } = await import('../scripts/verifier-poids-ep19.mjs');
    for (const { page, pose, copies } of placements) {
      const fichier = resolve(racine, langue, page, 'index.html');
      const html = await readFile(fichier, 'utf8');
      const figures = html.match(/<span\b[^>]*\bdata-personnage="[^"]+"[^>]*>\s*<img\b[^>]*>/g) ?? [];
      assert.equal(figures.length, copies, pose);

      const fixe = `personnages/${pose}.webp`;
      const planche = `personnages/${pose}-geste.webp`;
      const dimensions = (webp) => {
        assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8X');
        return [webp.readUIntLE(24, 3) + 1, webp.readUIntLE(27, 3) + 1];
      };
      const [largeur, hauteur] = dimensions(await readFile(resolve(racine, fixe)));
      assert.deepEqual(dimensions(await readFile(resolve(racine, planche))), [largeur, 8 * hauteur]);
      for (const figure of figures) {
        assert.ok(figure.includes(`data-planche="/${planche}"`));
        assert.ok(figure.includes(`src="/${fixe}"`));
        assert.match(figure, /\baria-hidden="true"/);
        assert.match(figure, /\balt=""/);
        assert.ok(figure.includes(`width="${largeur}" height="${hauteur}"`));
      }
      const poids = mesurerPage(racine, fichier);
      // Le vérificateur statique voit l’image finale, la planche arrive après le défilement.
      assert.ok(poids.details.some(({ fichier }) => fichier === fixe));
      assert.ok(!poids.details.some(({ fichier }) => fichier === planche));
      const total = poids.total + tailleTransferee(resolve(racine, planche));
      assert.ok(total <= SEUIL_OCTETS, `${poids.page} avec le geste : ${total} octets`);
    }
  });
}
