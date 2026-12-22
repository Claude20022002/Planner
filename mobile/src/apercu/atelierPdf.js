// Rôle : un seul rendu pdf.js de vignette à la fois ; le composant monté reçoit le fichier et rend l'image.

/** Délai au-delà duquel un rendu PDF sans réponse est rejeté, pour que la file avance. */
export const DELAI_RENDU_PDF_MS = 15000;

let travail = null;
let minuteur = null;
const ecouteurs = new Set();

const prevenir = () => {
  for (const ecouter of ecouteurs) ecouter(travail);
};

const arreterMinuteur = () => {
  if (!minuteur) return;
  clearTimeout(minuteur);
  minuteur = null;
};

const regler = (image, erreur) => {
  const courant = travail;
  travail = null;
  arreterMinuteur();
  prevenir();
  if (!courant) return;
  if (erreur) courant.reject(erreur instanceof Error ? erreur : new Error(String(erreur)));
  else courant.resolve(image);
};

/** Demande le rendu de la première page ; un seul travail à la fois, la file l'assure. */
export const demanderRenduPdf = (fichier) =>
  new Promise((resolve, reject) => {
    travail = { fichier, resolve, reject };
    minuteur = setTimeout(() => regler(null, new Error('delai')), DELAI_RENDU_PDF_MS);
    prevenir();
  });

/** Le moteur a fini : l'appelant reçoit l'image, ou l'échec. */
export const finirRenduPdf = (image, erreur) => {
  regler(image, erreur);
};

/** L'hôte a disparu pendant un rendu : le travail en cours est rejeté. */
export const abandonnerRenduPdf = () => {
  if (!travail) return;
  regler(null, new Error('hote'));
};

export const travailPdfCourant = () => travail;

export const souscrirePdf = (ecouter) => {
  ecouteurs.add(ecouter);
  ecouter(travail);
  return () => ecouteurs.delete(ecouter);
};
