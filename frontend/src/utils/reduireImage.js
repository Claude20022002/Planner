/**
 * Réduction d'une photo dans le navigateur avant l'envoi d'un justificatif (VSC-03a, lot 3, question 5) :
 * une photo d'appareil de 8 à 12 Mo devient un JPEG de 1600 px de large au plus, sous 2 Mo, pour passer
 * sous la limite de 5 Mo du serveur et d'un réseau lent. Sans dépendance : un canvas suffit. Un PDF n'est
 * jamais touché. Le nom du fichier n'est ni lu ni gardé.
 */

export const LARGEUR_MAX = 1600;
export const POIDS_CIBLE = 2 * 1024 * 1024;
export const QUALITES = [0.72, 0.55, 0.4];

/** Dimensions après réduction : la largeur plafonnée, la hauteur au même rapport. */
export const dimensionsCibles = (largeur, hauteur, max = LARGEUR_MAX) =>
  largeur <= max ? { largeur, hauteur } : { largeur: max, hauteur: Math.max(1, Math.round((hauteur * max) / largeur)) };

/** Vrai pour une image plus lourde que la cible ; un PDF ou une petite image part tel quel. */
export const doitReduire = (fichier) => Boolean(fichier) && String(fichier.type).startsWith('image/') && fichier.size > POIDS_CIBLE;

/** Refus de réduction : l'image reste trop lourde ou illisible. L'écran dit « tropLourd ». */
export class ImageTropLourde extends Error {}

const versBlob = (canvas, qualite) => new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', qualite));

/** Rend le fichier d'origine, ou un Blob JPEG réduit. */
export const reduireImage = async (fichier) => {
  if (!doitReduire(fichier)) return fichier;
  let image;
  try {
    image = await createImageBitmap(fichier);
  } catch {
    throw new ImageTropLourde();
  }
  const { largeur, hauteur } = dimensionsCibles(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = largeur;
  canvas.height = hauteur;
  canvas.getContext('2d').drawImage(image, 0, 0, largeur, hauteur);
  image.close?.();
  for (const qualite of QUALITES) {
    const blob = await versBlob(canvas, qualite);
    if (blob && blob.size <= POIDS_CIBLE) return blob;
  }
  throw new ImageTropLourde();
};
