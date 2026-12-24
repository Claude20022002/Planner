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

const lancerTelechargement = (source, id, mime, taille) => {
  if (source === 'annonce') return telechargerAnnonce(id, taille, mime);
  return lancerLien(source, id, mime, taille);
};

const abandonne = (signal) => Boolean(signal?.aborted);

/** Télécharge si besoin ; un signal déjà levé n'ouvre aucune lecture, un signal levé pendant coupe le moteur. */
const telechargerSiBesoin = async (source, id, mime, taille, signal) => {
  const locale = fichierDejaLa(source, id, mime, taille);
  if (locale) return locale;
  if (abandonne(signal)) throw new Error('abandon');
  const tache = lancerTelechargement(source, id, mime, taille);
  const couper = () => tache.interrompre();
  if (signal) signal.addEventListener('abort', couper);
  try {
    return await tache.promesse;
  } catch (erreur) {
    if (abandonne(signal)) throw new Error('abandon');
    throw erreur;
  } finally {
    if (signal) signal.removeEventListener('abort', couper);
  }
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
 * `signal` : au démontage, un travail pas commencé ne télécharge rien.
 */
export const obtenirVignette = async ({ mode, source, id, mime, taille, signal }) => {
  if (mode !== 'auto') throw new Error('appui');
  if (!peutAvoirVignette(mime)) throw new Error('type');
  const cle = cleVignette(source, id, taille);
  const cachee = lireVignette(cle);
  if (cachee) return cachee;
  return enfilerRendu(async () => {
    if (abandonne(signal)) throw new Error('abandon');
    const encore = lireVignette(cle);
    if (encore) return encore;
    const fichier = await telechargerSiBesoin(source, id, mime, taille, signal);
    if (abandonne(signal)) throw new Error('abandon');
    const octets = await rendre(fichier, mime);
    return ecrireVignette(cle, octets);
  });
};
