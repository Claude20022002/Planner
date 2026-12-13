// Rôle : Bibliothèque et Jeux sont des pages de la pile, le Compte un onglet (avenant 5, § 3.1). Un onglet href nul est injoignable depuis la SDK 58.
import fs from 'fs';
import path from 'path';

const app = path.join(__dirname, '..', 'src', 'app');

test('aucun onglet caché, et Bibliothèque et Jeux sont hors du groupe des onglets', () => {
  const layout = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  expect(layout).not.toMatch(/href:\s*null/);
  for (const nom of ['bibliotheque', 'jeux']) {
    expect(fs.existsSync(path.join(app, `${nom}.jsx`))).toBe(true);
    expect(fs.existsSync(path.join(app, '(onglets)', `${nom}.jsx`))).toBe(false);
    const source = fs.readFileSync(path.join(app, `${nom}.jsx`), 'utf8');
    expect(source).not.toMatch(/useMargeOnglets/);
    expect(source).toMatch(/useSafeAreaInsets\(\)\.bottom \+ 16/);
  }
});

test('le Compte est un onglet : une seule route, la marge de la barre, pas de retour', () => {
  expect(fs.existsSync(path.join(app, 'compte.jsx'))).toBe(false);
  const source = fs.readFileSync(path.join(app, '(onglets)', 'compte.jsx'), 'utf8');
  expect(source).toMatch(/useMargeOnglets\(\)/);
  expect(source).not.toMatch(/router\.back\(\)|espaces=\{false\}/);
});
