// Rôle : les icônes livrées sont le logo officiel, aux dimensions voulues, telles que le script les rend.
import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { createHash } from 'crypto';

const mobile = path.join(__dirname, '..');
const assets = path.join(mobile, 'assets');
const empreinte = (contenu) => createHash('sha256').update(contenu).digest('hex');

/** Largeur, hauteur et type de couleur lus dans l'en-tête PNG (IHDR) */
const entetePng = (contenu) => {
  expect(contenu.slice(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(contenu.slice(12, 16).toString('ascii')).toBe('IHDR');
  return {
    largeur: contenu.readUInt32BE(16),
    hauteur: contenu.readUInt32BE(20),
    couleur: contenu[25],
  };
};

describe('icônes de l\'application', () => {
  const dossier = mkdtempSync(path.join(tmpdir(), 'icones-planner-'));
  beforeAll(() => {
    execFileSync(process.execPath, ['outils/icones.mjs', '--sortie', dossier], { cwd: mobile, stdio: 'pipe' });
  }, 60000);
  afterAll(() => rmSync(dossier, { recursive: true, force: true }));

  test.each([
    ['icon.png', 1024, 1024, 2],
    ['adaptive-icon.png', 1024, 1024, 6],
    ['favicon.png', 48, 48, 2],
    ['splash-icon.png', 512, 512, 2],
  ])('%s a les dimensions, le type de couleur et l\'empreinte du script', (nom, largeur, hauteur, couleur) => {
    const fichier = readFileSync(path.join(assets, nom));
    const rendu = readFileSync(path.join(dossier, nom));
    expect(entetePng(fichier)).toEqual({ largeur, hauteur, couleur });
    expect(entetePng(rendu)).toEqual({ largeur, hauteur, couleur });
    expect(empreinte(fichier)).toBe(empreinte(rendu));
  });

  test('le fond Android de l\'icône adaptative est le bleu du logo', () => {
    const app = JSON.parse(readFileSync(path.join(mobile, 'app.json'), 'utf8'));
    expect(app.expo.android.adaptiveIcon.backgroundColor).toBe('#17395C');
  });
});
