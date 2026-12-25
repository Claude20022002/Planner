/**
 * Rôle : MOB-03, l'image de lancement est déclarée et le fichier
 * est un PNG d'au moins 512 px de côté (en-tête IHDR, sans dépendance).
 */
import { closeSync, existsSync, openSync, readFileSync, readSync } from 'node:fs';
import path from 'node:path';

const RACINE = path.join(__dirname, '..');
const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const blocLancement = () => {
  const application = JSON.parse(readFileSync(path.join(RACINE, 'app.json'), 'utf8'));
  const plugin = application.expo.plugins.find(
    (entree) => Array.isArray(entree) && entree[0] === 'expo-splash-screen',
  );
  return plugin?.[1];
};

const taillePng = (chemin) => {
  const entete = Buffer.alloc(24);
  const fd = openSync(chemin, 'r');
  try {
    if (readSync(fd, entete, 0, 24, 0) < 24) return null;
  } finally {
    closeSync(fd);
  }
  if (!entete.subarray(0, 8).equals(SIGNATURE)) return null;
  if (entete.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  return { largeur: entete.readUInt32BE(16), hauteur: entete.readUInt32BE(20) };
};

test("le bloc expo-splash-screen déclare une image PNG d'au moins 512 px", () => {
  const bloc = blocLancement();
  expect(bloc).toMatchObject({
    image: './assets/splash-icon.png',
    imageWidth: 200,
    resizeMode: 'contain',
    backgroundColor: '#17395C',
  });
  const chemin = path.resolve(RACINE, bloc.image);
  expect(existsSync(chemin)).toBe(true);
  const taille = taillePng(chemin);
  expect(taille).not.toBeNull();
  expect(taille.largeur).toBeGreaterThanOrEqual(512);
  expect(taille.hauteur).toBeGreaterThanOrEqual(512);
});
