/**
 * Consultation seule à 600 px ou moins (Q17).
 * Seuil fixé par le chef le 4 décembre. Au-dessus : modification.
 */
export const SEUIL_CONSULTATION_PX = 600;

export function estConsultationSeule(largeurPx) {
  return largeurPx <= SEUIL_CONSULTATION_PX;
}

/** Aide affichée. En consultation : ni glisser, ni survol. */
export function phraseAide(consultationSeule) {
  if (consultationSeule) {
    return 'Consultation seule : les séances se lisent, elles ne se déplacent pas. Les temps affichés sont fictifs.';
  }
  return [
    'Glisser une séance non épinglée, ou cliquer la carte puis la case',
    '(même aperçu, même phrase). Au clavier : « Déplacer vers… », ou Entrée sur la case.',
    'Pendant le glissement, chaque case porte un mot : Bon, Avec réserve ou Impossible',
    '(fond bleu pâle, contour pointillé, gris hachuré et icône — jamais la teinte seule).',
    'Les temps affichés sont fictifs.',
  ].join(' ');
}

export function phraseAuRepos(consultationSeule) {
  if (consultationSeule) return 'Lecture seule : aucune séance ne se déplace.';
  return 'Survolez une case pendant le glissement pour lire la règle.';
}
