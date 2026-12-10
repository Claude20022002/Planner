// Rôle : régression du passage à la SDK 58. Depuis expo-router 58, un onglet caché (href nul) n'est
// plus joignable : la page des activités (jeux) doit vivre dans la pile, hors du groupe des onglets.
import fs from 'fs';
import path from 'path';

const app = path.join(__dirname, '..', 'src', 'app');

test('aucun onglet caché ; les activités sont une page de la pile', () => {
  const layout = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  expect(layout).not.toMatch(/href:\s*null/);
  expect(fs.existsSync(path.join(app, 'jeux.jsx'))).toBe(true);
  expect(fs.existsSync(path.join(app, '(onglets)', 'jeux.jsx'))).toBe(false);
});
