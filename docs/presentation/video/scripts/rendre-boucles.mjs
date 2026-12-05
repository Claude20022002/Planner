// Rend des aperçus FR/EN hors dépôt. Les captures et le rendu sont soumis au visa avant intégration.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RenderInternals } from '@remotion/renderer';

const projet = fileURLToPath(new URL('../', import.meta.url));
const options = process.argv.slice(2);
const imagesSeules = options.includes('--images-seules');
const [captures, sortie, chrome, langueUnique] = options.filter((option) => option !== '--images-seules');
if (!captures || !sortie) throw new Error('Usage : node rendre-boucles.mjs <captures> <sortie> [Chrome] [fr|en] [--images-seules]');
const langues = langueUnique ? [langueUnique] : ['fr', 'en'];
if (langues.some((langue) => !['fr', 'en'].includes(langue))) throw new Error('Langue attendue : fr ou en');
const cli = join(projet, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const paquet = join(resolve(sortie), 'paquet');
const navigateur = chrome ? ['--browser-executable=' + resolve(chrome)] : [];
const scenes = {
  calcul: { etats: [['calcul-periode', 28, true], ['calcul-filiere', 27, true], ['calcul-choix', 30, true], ['calcul-attente', 35]], poster: 64 },
  rapport: { etats: [['rapport-resume', 45], ['rapport-ouvrir', 37, true], ['rapport-details', 38]], poster: 10 },
  publication: { etats: [['publication-changements', 40, true], ['publication-confirmer', 40, true], ['publication-publiee', 40]], poster: 10 },
  report: { etats: [['report-nouvelle', 28, true], ['report-ouvrir', 21], ['report-proposer', 42, true], ['report-recu', 49]], poster: 58 },
};
const lancer = (args) => {
  const resultat = spawnSync(process.execPath, [cli, ...args, '--log=error'], { cwd: projet, stdio: 'inherit' });
  if (resultat.status !== 0) throw new Error('Échec de Remotion : ' + args[0], { cause: resultat.error });
};
mkdirSync(resolve(sortie), { recursive: true });
if (!imagesSeules) lancer(['bundle', 'src/boucles/index.tsx', '--out-dir=' + paquet, '--public-dir=' + resolve(captures)]);

const ffmpeg = RenderInternals.getExecutablePath({ type: 'ffmpeg', indent: false, logLevel: 'error', binariesDirectory: null });

function rendreImage(video, image, poster) {
  const extraction = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-ss', String(poster / 20),
    '-i', video, '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', 'pipe:1'],
    { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 4 * 1024 * 1024 });
  if (extraction.status !== 0) throw new Error('Échec de FFmpeg : ' + image, { cause: extraction.error });
  const resultat = spawnSync('python', [join(projet, 'scripts', 'rendre-guide.py'), '--image', image],
    { input: extraction.stdout, stdio: ['pipe', 'inherit', 'inherit'] });
  if (resultat.status !== 0) throw new Error('Échec de Pillow : ' + image, { cause: resultat.error });
}

const poids = {};
for (const langue of langues) {
  const positions = JSON.parse(readFileSync(join(resolve(captures), langue, 'positions.json'), 'utf8'));
  for (const [scene, { etats, poster }] of Object.entries(scenes)) {
    const nom = scene + '-' + langue;
    const props = {
      etats: etats.map(([image, images, clic]) => {
        if (!positions[image]) throw new Error('Capture manquante : ' + langue + '/' + image);
        return { fichier: langue + '/' + image + '.png', cible: positions[image], images, clic: Boolean(clic) };
      }),
    };
    const base = join(resolve(sortie), nom);
    const propsFichier = base + '.json';
    writeFileSync(propsFichier, JSON.stringify(props));
    const args = [paquet, 'BoucleEmploiDuTemps', '--props=' + propsFichier, ...navigateur];
    const video = base + '.mp4';
    const image = base + '.webp';
    if (!imagesSeules) {
      for (const qualite of [30, 34, 38, 42]) {
        lancer(['render', ...args, video, '--codec=h264', '--muted', '--pixel-format=yuv420p', '--image-format=jpeg',
          '--concurrency=3', '--crf=' + qualite]);
        if (statSync(video).size <= 80_000) break;
      }
    }
    rendreImage(video, image, poster);
    poids[nom] = { mp4: statSync(video).size, webp: statSync(image).size };
    console.log(nom, poids[nom]);
  }
}
writeFileSync(join(resolve(sortie), 'poids.json'), JSON.stringify(poids, null, 2) + '\n');
if (Object.values(poids).some(({ mp4, webp }) => mp4 > 80_000 || webp > 11_000)) {
  process.exitCode = 1;
}
