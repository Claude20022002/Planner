// Rôle : la barre de la version A a trois onglets (question 17 du plan mob-version-a.md) ; Semaine et
// Scanner n'ont plus de route d'onglet ; Réglages et Bibliothèque sont des pages de la pile.
import fs from 'fs';
import path from 'path';

const app = path.join(__dirname, '..', '..', 'src', 'app');
const onglets = path.join(app, '(onglets)');

test('trois onglets : Maintenant, Mes cours, Moi', () => {
  const routes = fs
    .readdirSync(onglets)
    .filter((f) => f.endsWith('.jsx') && f !== '_layout.jsx')
    .sort();
  expect(routes).toEqual(['cours.jsx', 'index.jsx', 'moi.jsx']);
  const layout = fs.readFileSync(path.join(onglets, '_layout.jsx'), 'utf8');
  expect([...layout.matchAll(/<Tabs\.Screen name="(\w+)"/g)].map((m) => m[1])).toEqual(['index', 'cours', 'moi']);
  // Barre à fond plein : plus de verre ni de barre posée par-dessus le contenu
  expect(layout).not.toMatch(/Verre|position: 'absolute'/);
});

test('Réglages et Bibliothèque sont des pages de la pile', () => {
  expect(fs.existsSync(path.join(app, 'moi', 'reglages.jsx'))).toBe(true);
  expect(fs.existsSync(path.join(app, 'bibliotheque.jsx'))).toBe(true);
});
