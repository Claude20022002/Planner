// Écrit une capture PNG en deux WebP : 1440 px (largeur de la vue) et 720 px.
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nomFichier, TAILLES } from './ecrans-attendus.mjs';

const LARGEUR = TAILLES[0];
const REDUITE = TAILLES[1];
// 40 sur 1 440 px : à 74, une seule capture pleine fait dépasser 200 Ko (EP-19, cas le plus lourd).
const QUALITE_GRAND = 40;
const QUALITE_PETIT = 74;

function ffmpeg(source, cible, largeur) {
  const filtre = largeur === LARGEUR ? [] : ['-vf', `scale=${largeur}:-1`];
  const qualite = largeur === LARGEUR ? QUALITE_GRAND : QUALITE_PETIT;
  const resultat = spawnSync('ffmpeg', [
    '-y', '-i', source, ...filtre, '-c:v', 'libwebp', '-quality', String(qualite), cible,
  ], { stdio: 'pipe' });
  return resultat.status === 0;
}

function pillow(source, grand, petit) {
  const code = [
    'import sys',
    'from PIL import Image',
    'image = Image.open(sys.argv[1]).convert("RGB")',
    `image.save(sys.argv[2], "WEBP", quality=${QUALITE_GRAND}, method=6)`,
    'largeur = int(sys.argv[4])',
    `image.resize((largeur, round(image.height * largeur / image.width)), Image.Resampling.LANCZOS).save(sys.argv[3], "WEBP", quality=${QUALITE_PETIT}, method=6)`,
  ].join('\n');
  const resultat = spawnSync('python', ['-c', code, source, grand, petit, String(REDUITE)], { stdio: 'pipe' });
  return resultat.status === 0;
}

/** Écrit les deux tailles dans `dossier`. Lève une erreur si aucun encodeur n'est disponible. */
export async function ecrireDeuxWebp(png, dossier, langue) {
  const tmp = await mkdtemp(join(tmpdir(), 'planner-capture-'));
  const source = join(tmp, 'source.png');
  const fichiers = TAILLES.map((taille) => join(dossier, nomFichier(langue, taille)));
  await writeFile(source, png);
  try {
    const parFfmpeg = TAILLES.every((taille, index) => ffmpeg(source, fichiers[index], taille));
    if (!parFfmpeg && !pillow(source, fichiers[0], fichiers[1])) {
      throw new Error('WebP impossible : ffmpeg (libwebp) et Python Pillow ont échoué.');
    }
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}
