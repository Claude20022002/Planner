// Rôle : n’autorise un fichier local que sous un dossier du compte courant, chemin résolu.
import { File, Paths } from 'expo-file-system';
import { origine } from '../config';
import { empreinte, titulaireCourant } from './dossier';
import { premiersOctets } from './octets';
import { natureDe } from './signatures';

const uriDe = (base) => (typeof base === 'string' ? base : base?.uri ?? '');

const sansFin = (valeur) => String(valeur ?? '').replace(/\\/g, '/').replace(/\/+$/, '');

const decoderUneFois = (uri) => {
  try {
    return decodeURIComponent(uri);
  } catch {
    return uri;
  }
};

const sousDossier = (chemin, dossier) => {
  const c = sansFin(chemin);
  const d = sansFin(dossier);
  return Boolean(d) && (c === d || c.startsWith(`${d}/`));
};

/** MIME des quatre types lus dans l’application. */
export const mimeDeNature = (nature) => ({
  pdf: 'application/pdf',
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}[nature] ?? null);

/**
 * Fichier du compte, ou null. Session et titulaire exigés. `..` refusé.
 * `compte/` et `compte-photos/` : le nom porte l’identifiant courant.
 */
export const fichierLocalAutorise = (uri) => {
  const id = titulaireCourant();
  if (!id || typeof uri !== 'string' || !uri) return null;
  const decodee = decoderUneFois(uri);
  if (decodee.includes('..') || uri.includes('..')) return null;
  let fichier;
  try {
    fichier = new File(decodee);
  } catch {
    return null;
  }
  if (!fichier.exists) return null;
  const resolu = sansFin(fichier.uri || decodee);
  const racineDocs = uriDe(Paths.document);
  const racineCache = uriDe(Paths.cache);
  const compte = `${sansFin(racineDocs)}/compte`;
  const photos = `${sansFin(racineDocs)}/compte-photos`;
  const copies = `${sansFin(racineCache)}/apercu/${empreinte(origine())}/${id}`;
  const nom = resolu.split('/').pop();
  if (sousDossier(resolu, compte)) return nom === `cv-${id}.pdf` ? fichier : null;
  if (sousDossier(resolu, photos)) return nom === `${id}.jpg` ? fichier : null;
  if (sousDossier(resolu, copies)) return fichier;
  return null;
};

/** Nature lue dans les premiers octets, une fois le fichier accepté. */
export const natureDuFichier = async (fichier) => natureDe(await premiersOctets(fichier.uri));
