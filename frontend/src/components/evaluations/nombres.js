// Formate les décimaux du contrat selon la langue et conserve deux chiffres pour les moyennes.
export function formaterNombreEvaluation(valeur, langue, { moyenne = false, saisie = false } = {}) {
  if (valeur == null || valeur === '') return '';
  return new Intl.NumberFormat(langue, {
    minimumFractionDigits: moyenne ? 2 : 0,
    maximumFractionDigits: moyenne ? 2 : 6,
    ...(saisie && { useGrouping: false, numberingSystem: 'latn' }),
  }).format(valeur);
}

// Le serveur reçoit les décimaux saisis avec un point, y compris depuis un clavier français.
export const decimalMaquette = (valeur) => String(valeur).trim().replace(/[,٫]/, '.');
