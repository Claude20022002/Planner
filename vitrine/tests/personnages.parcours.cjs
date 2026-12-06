// VIT-29b : les personnages 3D sont retirés. Les images restent archivées hors du dépôt.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const vitrine = resolve(__dirname, '..');
const lire = (fichier) => readFileSync(resolve(vitrine, fichier), 'utf8');

test('le composant et les images des personnages ne sont plus dans le site', () => {
  assert.equal(existsSync(resolve(vitrine, 'src/components/personnages/Personnage.astro')), false);
  for (const pose of ['eleve-assis', 'enseignant-montrer', 'administration-montrer']) {
    assert.equal(existsSync(resolve(vitrine, `public/personnages/${pose}.webp`)), false, pose);
    assert.equal(existsSync(resolve(vitrine, `public/personnages/${pose}-geste.webp`)), false, pose);
  }
  for (const fichier of [
    'src/components/accueil/Pourquoi.astro',
    'src/components/comparer/TableauComparatif.astro',
    'src/components/comparer/CartesComparatif.astro',
    'src/pages/[lang]/applications/emploi-du-temps.astro',
  ]) {
    assert.equal(lire(fichier).includes('Personnage'), false, fichier);
  }
});
