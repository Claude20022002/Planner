// Rôle : obtenir une vignette (cache, téléchargement par les adresses de l'aperçu, rendu image ou pdf.js) ; rien ne part hors mode auto.
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import { copieAnnonce, dejaLa, lancerLien, telechargerAnnonce } from './charge';
import { modeDuType } from './signatures';
import { enfilerRendu } from './fileVignettes';
import { cleVignette, ecrireVignette, lireVignette } from './vignetteCache';
import { demanderRenduPdf } from './atelierPdf';
import { octetsDepuisBase64 } from './octetsBase64';

const LARGEUR = 480;

let renduPdf = (fichier) => demanderRenduPdf(fichier);
let renduImage = null;

/** PDF ou image : une vignette a un sens. Lien, vidéo, Word : la ligne actuelle reste. */
export const peutAvoirVignette = (mime) => {
  const mode = modeDuType(mime);
  return mode === 'pdf' || mode === 'image';
};

/** Tests : remplacer le rendu PDF (sinon le moteur WebView). */
export const definirRenduPdf = (fn) => {
  renduPdf = fn;
};

/** Tests : remplacer la réduction d'image. */
export const definirRenduImage = (fn) => {
  renduImage = fn;
};

const fichierDejaLa = (source, id, mime, taille) => {
  if (source === 'annonce') return copieAnnonce(id, taille, mime);
  return dejaLa(source, id, mime, taille);
};

const telechargerSource = (source, id, mime, taille) => {
  if (source === 'annonce') return telechargerAnnonce(id, taille, mime).promesse;
  return lancerLien(source, id, mime, taille).promesse;
};

const reduireImage = async (fichier) => {
  if (renduImage) return renduImage(fichier);
  const contexte = ImageManipulator.manipulate(fichier.uri);
  contexte.resize({ width: LARGEUR });
  const image = await contexte.renderAsync();
  const resultat = await image.saveAsync({ compress: 0.72, format: SaveFormat.JPEG });
  return new File(resultat.uri).bytes();
};

const rendre = async (fichier, mime) => {
  if (modeDuType(mime) === 'image') return reduireImage(fichier);
  const image = await renduPdf(fichier);
  return typeof image === 'string' ? octetsDepuisBase64(image) : image;
};

/**
 * Vignette du fichier : cache d'abord, sinon téléchargement puis rendu, un à la fois.
 * Mode autre que `auto` : refus `appui`, aucune lecture.
 */
export const obtenirVignette = async ({ mode, source, id, mime, taille }) => {
  if (mode !== 'auto') throw new Error('appui');
  if (!peutAvoirVignette(mime)) throw new Error('type');
  const cle = cleVignette(source, id, taille);
  const cachee = lireVignette(cle);
  if (cachee) return cachee;
  return enfilerRendu(async () => {
    const encore = lireVignette(cle);
    if (encore) return encore;
    const locale = fichierDejaLa(source, id, mime, taille);
    const fichier = locale || (await telechargerSource(source, id, mime, taille));
    const octets = await rendre(fichier, mime);
    return ecrireVignette(cle, octets);
  });
};
