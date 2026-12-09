// Rôle : tout import relatif de mobile/src mène à un fichier qui existe. Un écran qu'aucun test n'importe passait
// les tests avec un chemin faux, et l'application ne démarrait plus (shared/anciens.js, 9 déc.).
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const EXTENSIONS = ['', '.js', '.jsx', '.ts', '.tsx', '.json', '/index.js', '/index.jsx'];
const IMPORT = /(?:from\s+|import\s*\(\s*|require\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;

const fichiers = (dossier) =>
  fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const chemin = path.join(dossier, e.name);
    if (e.isDirectory()) return fichiers(chemin);
    return /\.(jsx?|tsx?)$/.test(e.name) ? [chemin] : [];
  });

const existe = (cible) => EXTENSIONS.some((ext) => fs.existsSync(cible + ext) && fs.statSync(cible + ext).isFile());

test('aucun import relatif cassé dans mobile/src', () => {
  const casses = [];
  for (const fichier of fichiers(SRC)) {
    for (const [, chemin] of fs.readFileSync(fichier, 'utf8').matchAll(IMPORT)) {
      if (!existe(path.resolve(path.dirname(fichier), chemin))) casses.push(`${path.relative(SRC, fichier)} -> ${chemin}`);
    }
  }
  expect(casses).toEqual([]);
});
