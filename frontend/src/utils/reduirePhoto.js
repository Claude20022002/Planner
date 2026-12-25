/**
 * Réduction de la photo de profil avant l'enregistrement (MOB-22) : le côté le plus long
 * passe à 256 px, le JPEG baisse de qualité jusqu'à 40 Ko décodés au plus. Sans dépendance.
 */

export const COTE_MAX = 256;
export const POIDS_MAX = 40 * 1024;
export const QUALITES = [0.85, 0.72, 0.6, 0.48, 0.36, 0.28];

/** Côté le plus long plafonné, l'autre au même rapport. */
export const dimensionsPhoto = (largeur, hauteur, max = COTE_MAX) => {
  const cote = Math.max(largeur, hauteur);
  if (cote <= max) return { largeur, hauteur };
  const facteur = max / cote;
  return {
    largeur: Math.max(1, Math.round(largeur * facteur)),
    hauteur: Math.max(1, Math.round(hauteur * facteur)),
  };
};

/** Taille décodée d'une data URL JPEG, en octets. */
export const poidsDecode = (dataUrl) => {
  const base64 = String(dataUrl ?? '').split(',')[1] ?? '';
  if (!base64) return 0;
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
};

/** Une photo enregistrée ne s'affiche que si elle tient dans 40 Ko. */
export const photoAffichable = (dataUrl) => {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return false;
  return poidsDecode(dataUrl) <= POIDS_MAX;
};

/** Refus : fichier illisible, type refusé, ou JPEG encore trop lourd après les paliers. */
export class PhotoRefusee extends Error {
  constructor(raison) {
    super(raison);
    this.raison = raison;
  }
}

const chargerNavigateur = (fichier) =>
  new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onerror = () => reject(new PhotoRefusee('illisible'));
    lecteur.onload = () => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new PhotoRefusee('illisible'));
      image.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });

const canvasNavigateur = (largeur, hauteur) => {
  const canvas = document.createElement('canvas');
  canvas.width = largeur;
  canvas.height = hauteur;
  const ctx = canvas.getContext('2d');
  return {
    largeur,
    hauteur,
    dessiner: (image) => ctx.drawImage(image, 0, 0, largeur, hauteur),
    jpeg: async (qualite) => {
      const dataUrl = canvas.toDataURL('image/jpeg', qualite);
      return { dataUrl, taille: poidsDecode(dataUrl), largeur, hauteur };
    },
  };
};

export const outilsNavigateur = { charger: chargerNavigateur, creerCanvas: canvasNavigateur };

/**
 * Rend `{ dataUrl, largeur, hauteur, taille }` : JPEG, côté le plus long à 256 px, 40 Ko au plus.
 * `outils` sert aux tests ; le navigateur fournit FileReader, Image et canvas.
 */
export const reduirePhoto = async (fichier, outils = outilsNavigateur) => {
  if (!fichier || !String(fichier.type ?? '').startsWith('image/')) throw new PhotoRefusee('type');
  let image;
  try {
    image = await outils.charger(fichier);
  } catch (erreur) {
    if (erreur instanceof PhotoRefusee) throw erreur;
    throw new PhotoRefusee('illisible');
  }
  const { largeur, hauteur } = dimensionsPhoto(image.width, image.height);
  const canvas = outils.creerCanvas(largeur, hauteur);
  canvas.dessiner(image);
  for (const qualite of QUALITES) {
    const jpeg = await canvas.jpeg(qualite);
    if (jpeg?.dataUrl && jpeg.taille <= POIDS_MAX) return jpeg;
  }
  throw new PhotoRefusee('tropLourde');
};
