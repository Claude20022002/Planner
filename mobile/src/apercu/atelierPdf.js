// Rôle : un seul rendu pdf.js de vignette à la fois ; le composant monté reçoit le fichier et rend l'image.

let travail = null;
const ecouteurs = new Set();

const prevenir = () => {
  for (const ecouter of ecouteurs) ecouter(travail);
};

/** Demande le rendu de la première page ; un seul travail à la fois, la file l'assure. */
export const demanderRenduPdf = (fichier) =>
  new Promise((resolve, reject) => {
    travail = { fichier, resolve, reject };
    prevenir();
  });

/** Le moteur a fini : l'appelant reçoit l'image, ou l'échec. */
export const finirRenduPdf = (image, erreur) => {
  const courant = travail;
  travail = null;
  prevenir();
  if (!courant) return;
  if (erreur) courant.reject(erreur instanceof Error ? erreur : new Error(String(erreur)));
  else courant.resolve(image);
};

export const travailPdfCourant = () => travail;

export const souscrirePdf = (ecouter) => {
  ecouteurs.add(ecouter);
  ecouter(travail);
  return () => ecouteurs.delete(ecouter);
};
