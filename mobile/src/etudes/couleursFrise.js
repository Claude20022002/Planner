/**
 * Nature et couleur de la frise. Les teintes viennent du thème (accent, statuts)
 * et de la charte (bleu nuit). Aucune valeur hex ici : la nature est toujours
 * écrite à côté de la couleur.
 */
import { couleurs as charte } from '../../../shared/charte/index.js';

export const NATURES = ['semestre', 'vacances', 'ferie', 'examen', 'autre'];

/** semestre, vacances, ferie, examen, autre, ou aujourdhui pour le repère. */
export const natureDe = (element) => {
  if (!element || element.genre === 'repere') return 'aujourdhui';
  if (element.genre === 'semestre') return 'semestre';
  if (element.type === 'vacances') return 'vacances';
  if (element.type === 'ferie') return 'ferie';
  if (element.type === 'examen') return 'examen';
  return 'autre';
};

/**
 * Couleur de la nature dans le thème courant.
 * Le semestre reste le bleu nuit de la charte, en clair comme en sombre.
 * Vacances, férié et examens prennent le vert, l'orange et le rouge du thème.
 */
export const couleurNature = (nature, theme) => {
  const statuts = theme?.statuts ?? {};
  if (nature === 'semestre') return charte['bleu-nuit'];
  if (nature === 'vacances') return statuts.confirme;
  if (nature === 'ferie') return statuts.reporte;
  if (nature === 'examen') return statuts.annule;
  return theme?.couleurs?.accent;
};
