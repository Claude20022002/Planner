// Rôle : vignettes JPEG dans le dossier isolé de l'aperçu (école, compte) ; viderApercu les efface à la déconnexion.
import { File } from 'expo-file-system';
import { dossierApercu } from './dossier';

/** Clé stable : source, identifiant et poids. Un fichier remplacé change de taille, donc de vignette. */
export const cleVignette = (source, id, taille) =>
  `${String(source ?? '').replace(/[^\w-]/g, '')}-${String(id ?? '').replace(/[^\w-]/g, '')}-${Number(taille) || 0}`;

const fichierDe = (cle) => new File(dossierApercu(), `vignette-${cle}.jpg`);

/** La vignette déjà rendue, ou null. Hors session, rien n'est lu. */
export const lireVignette = (cle) => {
  try {
    const fichier = fichierDe(cle);
    return fichier.exists && (fichier.size ?? 0) > 0 ? fichier : null;
  } catch {
    return null;
  }
};

/** Écrit la vignette dans le dossier du compte. */
export const ecrireVignette = async (cle, octets) => {
  const fichier = fichierDe(cle);
  await fichier.write(octets);
  return fichier;
};
