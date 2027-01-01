import { couleurs } from '../../../../../shared/charte/index.js';
import { COULEUR_JEU, couleurJeu, melanger, texteSur } from '../../../../../shared/couleurs.js';
import { ds } from '../../../design-system/tokens.js';

/**
 * Couleurs du tableau d'une partie, en variables CSS (tableau.css). Le panneau d'accès garde la couleur
 * de l'école dans les deux thèmes ; la couleur du jeu (question, lettres, barres, bouton) suit le thème.
 */

const NUIT = couleurs['bleu-nuit'];
// Sans couleur choisie, le serveur donne ce bleu (services/etablissement/identite.js) et le site garde celui de la charte
const SANS_CHOIX = ['#1D4ED8', NUIT.toUpperCase()];

const THEMES = {
  light: { '--fond': '#F2F5F9', '--encre': '#1D1D1F', '--second': '#5A6472', '--filet': '#D9E0E8', '--bord': '#7D8A9C', '--juste': '#137D3F', '--sur-juste': '#FFFFFF' },
  dark: { '--fond': '#0F1A2B', '--encre': '#EDF1F7', '--second': '#A9B6C8', '--filet': '#2C384B', '--bord': '#7D8A9C', '--juste': '#3FCB74', '--sur-juste': '#0F1A2B' },
};

/**
 * @param {'light'|'dark'} mode thème du site
 * @param {string} principale couleur principale de l'école
 */
export const variablesDirect = (mode, principale = ds.brand.navy) => {
  const theme = mode === 'dark' ? 'dark' : 'light';
  const neutre = SANS_CHOIX.includes(String(principale).toUpperCase());
  const jeu = (neutre ? COULEUR_JEU : couleurJeu(principale))[theme === 'dark' ? 'sombre' : 'clair'];
  const panneau = neutre ? NUIT : melanger(principale, '#000000', 0.15);
  return {
    ...THEMES[theme],
    '--jeu': jeu,
    '--sur-jeu': texteSur(jeu) === '#FFFFFF' ? '#FFFFFF' : '#0F1A2B',
    '--panneau': panneau,
    '--panneau-second': melanger(panneau, '#FFFFFF', 0.8),
  };
};
