// Empreinte de la démonstration Emploi du temps (VIT-25), lue par le test de la vitrine.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fr from '../../frontend/src/i18n/fr.js';
import en from '../../frontend/src/i18n/en.js';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const captures = 'docs/presentation/video/public/captures-site/emploi-du-temps';
const manifeste = join(racine, 'vitrine/public/videos/boucles/emploi-du-temps/empreinte.json');
const sources = [
  'docs/presentation/video/src/boucles/index.tsx',
  'docs/presentation/video/scripts/rendre-boucles.mjs',
  'docs/presentation/video/scripts/rendre-guide.py',
  'vitrine/scripts/captures/prendre.mjs',
  'vitrine/scripts/captures/donnees-emploi-du-temps.mjs',
  'frontend/src/i18n/attenteGeneration.fr.js',
  'frontend/src/i18n/attenteGeneration.en.js',
];
const cles = ['gen', 'monthly', 'vuesEdt', 'reports', 'assistant', 'ref.teaching.period'];
const lire = (dictionnaire, cle) => cle.split('.').reduce((courant, partie) => courant?.[partie], dictionnaire);

export function calculerEmpreinteEmploi() {
  const hash = createHash('sha256');
  for (const langue of ['fr', 'en']) {
    const dossier = join(captures, langue);
    for (const nom of readdirSync(join(racine, dossier)).sort()) {
      const contenu = readFileSync(join(racine, dossier, nom));
      hash.update(langue + '/' + nom + '\n');
      hash.update(nom.endsWith('.json') ? contenu.toString('utf8').replace(/\r\n/g, '\n') : contenu);
    }
    const dictionnaire = langue === 'fr' ? fr : en;
    for (const cle of cles) hash.update(JSON.stringify([langue, cle, lire(dictionnaire, cle)]) + '\n');
  }
  for (const nom of sources) {
    hash.update(nom + '\n');
    hash.update(readFileSync(join(racine, nom), 'utf8').replace(/\r\n/g, '\n'));
  }
  return hash.digest('hex');
}

if (process.argv.includes('--ecrire')) {
  writeFileSync(manifeste, JSON.stringify({ empreinte: calculerEmpreinteEmploi() }, null, 2) + '\n');
}
