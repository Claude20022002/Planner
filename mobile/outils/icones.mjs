// Rôle : rend les icônes de l'application depuis le seul logo officiel (charte, variante 4).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';

const ICI = dirname(fileURLToPath(import.meta.url));
const DEPOT = join(ICI, '..', '..');
const SVG_OFFICIEL = join(DEPOT, 'shared', 'charte', 'logos-officiels', 'planner-variante-4-icone-app.svg');
const ASSETS = join(DEPOT, 'mobile', 'assets');

/** Bleu du logo ; fond plein des icônes opaques, et fond Android de l'icône adaptative */
export const FOND = '#17395C';
const FOND_RVB = [0x17, 0x39, 0x5c];
export const TAILLE = 1024;
/** Cercle central de 66 % (environ 680 px) : zone sûre de l'icône adaptative Android */
export const ZONE_SURE = 680;
export const TAILLE_FAVICON = 48;
export const TAILLE_SPLASH = 512;
const ALPHA_MIN = 16;

/** Retire le carré arrondi : l'icône adaptative ne garde que le livre et l'horloge */
const sansFond = (svg) => svg.replace(/<path\s+id="fond"[\s\S]*?\/>/, '');

const corpsSvg = (svg) => sansFond(svg)
  .replace(/<\?xml[\s\S]*?\?>/, '')
  .replace(/<svg[\s\S]*?>/, '')
  .replace(/<\/svg>\s*$/, '');

const rendre = (svg, taille, fond) => {
  const options = { fitTo: { mode: 'width', value: taille }, font: { loadSystemFonts: false } };
  if (fond) options.background = fond;
  const image = new Resvg(svg, options).render();
  return { largeur: image.width, hauteur: image.height, pixels: image.pixels, png: image.asPng() };
};

/** Centre et rayon du dessin opaque, en pixels du rendu (1 px = 1 unité du viewBox à cette taille) */
const boiteOpaque = (pixels, largeur, hauteur) => {
  let minX = largeur;
  let minY = hauteur;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < hauteur; y += 1) {
    for (let x = 0; x < largeur; x += 1) {
      if (pixels[(y * largeur + x) * 4 + 3] < ALPHA_MIN) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error('Le logo officiel ne contient aucun pixel opaque.');
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  let rayon = 0;
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (pixels[(y * largeur + x) * 4 + 3] < ALPHA_MIN) continue;
      const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (r > rayon) rayon = r;
    }
  }
  return { cx, cy, rayon };
};

const nombre = (n) => Number(n.toFixed(4));

/** Livre et horloge seuls, tenus dans le cercle sûr, sur un fond transparent */
const svgAdaptatif = (source, placement) => {
  const { taille, echelle, cx, cy } = placement;
  return `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 ${taille} ${taille}">
  <g transform="translate(${taille / 2} ${taille / 2}) scale(${echelle}) translate(${nombre(-cx)} ${nombre(-cy)})">
    ${corpsSvg(source)}
  </g>
</svg>`;
};

const svgApercu = (source, placement, rond) => {
  const { taille, echelle, cx, cy } = placement;
  const marque = `<g transform="translate(${taille / 2} ${taille / 2}) scale(${echelle}) translate(${nombre(-cx)} ${nombre(-cy)})">${corpsSvg(source)}</g>`;
  const bleu = `<rect width="${taille}" height="${taille}" fill="${FOND}"/>`;
  const interieur = rond
    ? `<rect width="${taille}" height="${taille}" fill="#E6E8EC"/>
       <defs><clipPath id="masque"><circle cx="${taille / 2}" cy="${taille / 2}" r="${taille / 2}"/></clipPath></defs>
       <g clip-path="url(#masque)">${bleu}${marque}</g>`
    : `${bleu}${marque}`;
  return `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 ${taille} ${taille}">
  ${interieur}
</svg>`;
};

const chunk = (type, donnees) => {
  const nom = Buffer.from(type);
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const somme = Buffer.alloc(4);
  somme.writeUInt32BE(crc32(Buffer.concat([nom, donnees])) >>> 0);
  return Buffer.concat([longueur, nom, donnees, somme]);
};

/** PNG RVB sans couche alpha : iOS refuse une icône transparente */
const pngRvb = (largeur, hauteur, pixels) => {
  const rangees = Buffer.alloc(hauteur * (1 + largeur * 3));
  for (let y = 0; y < hauteur; y += 1) {
    const debut = y * (1 + largeur * 3);
    rangees[debut] = 0;
    for (let x = 0; x < largeur; x += 1) {
      const source = (y * largeur + x) * 4;
      const alpha = pixels[source + 3] / 255;
      const dest = debut + 1 + x * 3;
      rangees[dest] = Math.round(pixels[source] * alpha + FOND_RVB[0] * (1 - alpha));
      rangees[dest + 1] = Math.round(pixels[source + 1] * alpha + FOND_RVB[1] * (1 - alpha));
      rangees[dest + 2] = Math.round(pixels[source + 2] * alpha + FOND_RVB[2] * (1 - alpha));
    }
  }
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(largeur, 0);
  entete.writeUInt32BE(hauteur, 4);
  entete[8] = 8;
  entete[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', entete),
    chunk('IDAT', deflateSync(rangees, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

const iconeOpaque = (source, taille) => {
  const image = rendre(source, taille, FOND);
  if (image.largeur !== taille || image.hauteur !== taille) {
    throw new Error(`Rendu ${image.largeur}×${image.hauteur}, attendu ${taille}×${taille}.`);
  }
  return pngRvb(image.largeur, image.hauteur, image.pixels);
};

const dansLaZone = (pixels, taille, zone) => {
  const rayon = zone / 2;
  const centre = taille / 2;
  for (let y = 0; y < taille; y += 1) {
    for (let x = 0; x < taille; x += 1) {
      if (pixels[(y * taille + x) * 4 + 3] < ALPHA_MIN) continue;
      if (Math.hypot(x + 0.5 - centre, y + 0.5 - centre) > rayon + 1) return false;
    }
  }
  return true;
};

const coteViewBox = (svg) => {
  const trouve = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!trouve || trouve[1] !== trouve[2]) throw new Error('viewBox carré absent du logo officiel.');
  return Number(trouve[1]);
};

/** Les quatre fichiers, et les deux aperçus masqués (rond, carré) */
export const produire = (source) => {
  // Mesure dans l'espace du viewBox : 1 px rendu = 1 unité, pour placer le livre et l'horloge
  const cote = coteViewBox(source);
  const mesure = rendre(sansFond(source), cote);
  if (mesure.largeur !== cote || mesure.hauteur !== cote) {
    throw new Error(`Mesure ${mesure.largeur}×${mesure.hauteur}, viewBox ${cote}.`);
  }
  const boite = boiteOpaque(mesure.pixels, mesure.largeur, mesure.hauteur);
  const placement = {
    taille: TAILLE,
    echelle: nombre((ZONE_SURE / 2 - 1) / boite.rayon),
    cx: boite.cx,
    cy: boite.cy,
  };
  const adaptatif = rendre(svgAdaptatif(source, placement), TAILLE);
  if (!dansLaZone(adaptatif.pixels, TAILLE, ZONE_SURE)) {
    throw new Error('Le livre et l\'horloge sortent de la zone sûre.');
  }
  return {
    'icon.png': iconeOpaque(source, TAILLE),
    'adaptive-icon.png': Buffer.from(adaptatif.png),
    'favicon.png': iconeOpaque(source, TAILLE_FAVICON),
    'splash-icon.png': iconeOpaque(source, TAILLE_SPLASH),
    'apercu-masque-rond.png': Buffer.from(rendre(svgApercu(source, placement, true), TAILLE).png),
    'apercu-masque-carre.png': Buffer.from(rendre(svgApercu(source, placement, false), TAILLE).png),
  };
};

const argument = (nom) => {
  const index = process.argv.indexOf(nom);
  return index >= 0 ? process.argv[index + 1] : null;
};

const ecrire = (dossier, fichiers) => {
  mkdirSync(dossier, { recursive: true });
  for (const [nom, contenu] of Object.entries(fichiers)) writeFileSync(join(dossier, nom), contenu);
};

const lanceDirectement = process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);

if (lanceDirectement) {
  const fichiers = produire(readFileSync(argument('--svg') ?? SVG_OFFICIEL, 'utf8'));
  const sortie = argument('--sortie') ?? ASSETS;
  const apercus = argument('--apercus');
  ecrire(sortie, {
    'icon.png': fichiers['icon.png'],
    'adaptive-icon.png': fichiers['adaptive-icon.png'],
    'favicon.png': fichiers['favicon.png'],
    'splash-icon.png': fichiers['splash-icon.png'],
  });
  if (apercus) {
    ecrire(apercus, {
      'apercu-masque-rond.png': fichiers['apercu-masque-rond.png'],
      'apercu-masque-carre.png': fichiers['apercu-masque-carre.png'],
    });
  }
}
