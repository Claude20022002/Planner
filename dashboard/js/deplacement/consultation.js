/**
 * Consultation seule à 390 px (Q17), largeur de capture téléphone.
 * DESIGN.md ne donne pas un seul seuil entre téléphone et tablette.
 */
export const LARGEUR_CAPTURE_TELEPHONE = 390;

export function estConsultationSeule(largeurPx) {
  return largeurPx <= LARGEUR_CAPTURE_TELEPHONE;
}
