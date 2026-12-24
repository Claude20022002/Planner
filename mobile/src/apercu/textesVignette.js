// Rôle : textes de la vignette d'aperçu, français et anglais, comme cours/textes.js (MOB-21 A4).

/** Le paquet de la langue de l'écran */
export const textesVignette = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  ouvrir: 'Ouvrir',
  chargement: 'Chargement de l’aperçu…',
  aide: 'Ouvre le fichier dans l’application.',
};

const en = {
  ouvrir: 'Open',
  chargement: 'Loading the preview…',
  aide: 'Opens the file in the app.',
};
