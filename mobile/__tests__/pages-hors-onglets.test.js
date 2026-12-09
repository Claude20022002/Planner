// Rôle : Compte, Bibliothèque et Jeux sont des pages de la pile. Un onglet href nul est injoignable depuis la SDK 58.
import fs from 'fs';
import path from 'path';

const app = path.join(__dirname, '..', 'src', 'app');

test('aucun onglet caché, et Compte, Bibliothèque et Jeux sont hors du groupe des onglets', () => {
  const layout = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  expect(layout).not.toMatch(/href:\s*null/);
  for (const nom of ['compte', 'bibliotheque', 'jeux']) {
    expect(fs.existsSync(path.join(app, `${nom}.jsx`))).toBe(true);
    expect(fs.existsSync(path.join(app, '(onglets)', `${nom}.jsx`))).toBe(false);
    const source = fs.readFileSync(path.join(app, `${nom}.jsx`), 'utf8');
    expect(source).not.toMatch(/useMargeOnglets/);
    expect(source).toMatch(/useSafeAreaInsets\(\)\.bottom \+ 16/);
  }
});
